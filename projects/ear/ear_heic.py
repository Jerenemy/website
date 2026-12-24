"""HEIC, the photograph an iPhone takes, to JPEG, for browsers that cannot open one themselves.

Uses the system's libheif by ctypes (Ubuntu: libheif1 with libheif-plugin-libde265, which ffmpeg brings), so there
is nothing to install beside it. Without the library `to_jpeg` raises Unreadable, like for a broken file."""
import ctypes
import ctypes.util
import io
import threading

MAX_PIXELS = 50_000_000   # an iPhone's largest is 48 MP; decoded, that is ~150 MB
_one = threading.Lock()   # at a time: the service may hold 512 MB (gunicorn.conf.py)
_lib = None


class Unreadable(Exception):
    pass


class _Error(ctypes.Structure):
    _fields_ = [("code", ctypes.c_int), ("subcode", ctypes.c_int), ("message", ctypes.c_char_p)]


def _load():
    global _lib
    if _lib is None:
        name = ctypes.util.find_library("heif")
        if not name:
            raise Unreadable("no libheif on this machine")
        lib = ctypes.CDLL(name)
        p, i = ctypes.c_void_p, ctypes.c_int
        for fn, result, args in [
            ("heif_init", _Error, [p]),
            ("heif_have_decoder_for_format", i, [i]),
            ("heif_context_alloc", p, []), ("heif_context_free", None, [p]),
            ("heif_context_read_from_memory_without_copy", _Error, [p, ctypes.c_char_p, ctypes.c_size_t, p]),
            ("heif_context_get_primary_image_handle", _Error, [p, ctypes.POINTER(p)]),
            ("heif_image_handle_get_width", i, [p]), ("heif_image_handle_get_height", i, [p]), ("heif_image_handle_release", None, [p]),
            ("heif_decode_image", _Error, [p, ctypes.POINTER(p), i, i, p]),
            ("heif_image_get_width", i, [p, i]), ("heif_image_get_height", i, [p, i]),
            ("heif_image_get_plane_readonly", p, [p, i, ctypes.POINTER(i)]), ("heif_image_release", None, [p]),
        ]:
            f = getattr(lib, fn)
            f.restype, f.argtypes = result, args
        lib.heif_init(None)   # finds the decoders
        _lib = lib
    return _lib


def _check(error):
    if error.code:
        raise Unreadable((error.message or b"").decode("utf-8", "replace"))


def ready():
    """Whether this machine can: libheif is here, and the part of it that reads HEVC."""
    try:
        return bool(_load().heif_have_decoder_for_format(1))
    except (Unreadable, OSError, AttributeError):
        return False


def to_jpeg(data, side=1600):
    """The main picture of a HEIC file, turned upright, at most `side` pixels long, as JPEG bytes."""
    from PIL import Image
    RGB, INTERLEAVED = 1, 10   # heif_colorspace_RGB; heif_chroma_interleaved_RGB and heif_channel_interleaved
    with _one:
        lib = _load()
        context, handle, image = lib.heif_context_alloc(), ctypes.c_void_p(), ctypes.c_void_p()
        try:
            _check(lib.heif_context_read_from_memory_without_copy(context, data, len(data), None))
            _check(lib.heif_context_get_primary_image_handle(context, ctypes.byref(handle)))
            if lib.heif_image_handle_get_width(handle) * lib.heif_image_handle_get_height(handle) > MAX_PIXELS:
                raise Unreadable("too many pixels")
            _check(lib.heif_decode_image(handle, ctypes.byref(image), RGB, INTERLEAVED, None))
            stride = ctypes.c_int()
            plane = lib.heif_image_get_plane_readonly(image, INTERLEAVED, ctypes.byref(stride))
            size = lib.heif_image_get_width(image, INTERLEAVED), lib.heif_image_get_height(image, INTERLEAVED)
            if not plane or min(size) < 1:
                raise Unreadable("no picture in it")
            view = (ctypes.c_ubyte * (stride.value * size[1])).from_address(plane)
            small = Image.frombuffer("RGB", size, view, "raw", "RGB", stride.value, 1)
            small = small.resize([max(1, round(v * min(1, side / max(size)))) for v in size], Image.LANCZOS, reducing_gap=2.0)
        finally:
            if image:
                lib.heif_image_release(image)
            if handle:
                lib.heif_image_handle_release(handle)
            lib.heif_context_free(context)
        out = io.BytesIO()
        small.save(out, "JPEG", quality=90)
        return out.getvalue()
