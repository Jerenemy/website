"""How the site's files travel: /assets/<path>, the files of /static/ as a page asks for them.

nginx serves /static/ and Cloudflare tells browsers to keep it for four hours, then to ask again: a returning visitor
waited a round trip for the stylesheets and another for the modules, to be told that nothing had changed. A file
under /assets/ is named by its contents (?v=<hash>; the templates ask app/design.py asset_url), so it is kept for a year and never asked for again; a
change makes a new address. Nothing in nginx or Cloudflare has to be set for it. On the way out:

* a stylesheet loses its comments and its spare white space, and what it names with url() gets its own version, so a
  font is kept as long as the rest (and a changed font changes the stylesheet's version);
* text goes out compressed once, at the highest setting, and is remembered;
* the homepage's modules are sent as they were built (static/home/built/, by design/homepage-demo/tools/build.mjs: a
  few small files in place of forty, and Brotli), but only while the built files are of the sources that are here. A
  source edited since is sent itself, as it is: a page never runs an old build, and working on the scene needs no build
  step. tests/test_assets.py fails until the build is made again, so what is deployed is always the built one.
"""
from __future__ import annotations

import gzip
import hashlib
import json
import mimetypes
import posixpath
import re
from functools import lru_cache
from pathlib import Path

from flask import Blueprint, Response, abort, current_app, g, request, send_file, url_for
from werkzeug.utils import safe_join

bp = Blueprint("assets", __name__)

BUILT = "home/built"          # the built modules, and what they were built from (manifest.json)
YEAR = "public, max-age=31536000, immutable"
TEXT = {".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml"}


def _stat(file: Path) -> tuple[str, int, int]:
    stat = file.stat()
    return str(file), stat.st_mtime_ns, stat.st_size


@lru_cache(maxsize=1024)
def _digest(path: str, mtime_ns: int, size: int) -> str:
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()[:10]


# ---------------------------------------------------------------- stylesheets
_CSS_PARTS = re.compile(r"""/\*.*?\*/|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\s+)""", re.S)
_CSS_URL = re.compile(r"""url\(\s*(["']?)([^"')]+)\1\s*\)""")


def lean_css(css: str) -> str:
    """The same rules without comments, line breaks and indentation (what is in quotes is left alone)."""
    css = _CSS_PARTS.sub(lambda m: m.group(1) or (" " if m.group(2) else ""), css)
    parts = re.split(r"""("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')""", css)
    for i in range(0, len(parts), 2):   # outside quotes; a space before ( or : or around + means something in CSS
        parts[i] = re.sub(r" ?([{};,]) ?", r"\1", re.sub(r" +", " ", parts[i])).replace(";}", "}")
    return "".join(parts).strip()


def _css(filename: str, file: Path) -> str:
    folder = posixpath.dirname(filename)

    def versioned(m: re.Match) -> str:
        target = m.group(2)
        if re.match(r"[a-z]+:|/|#", target):
            return m.group(0)
        return f'url("{address(posixpath.normpath(posixpath.join(folder, target)))}")'

    return _CSS_URL.sub(versioned, _lean(*_stat(file)))


@lru_cache(maxsize=128)
def _lean(path: str, mtime_ns: int, size: int) -> str:
    return lean_css(Path(path).read_text(encoding="utf-8"))


# ---------------------------------------------------------------- the built homepage
@lru_cache(maxsize=4)
def _manifest(path: str, mtime_ns: int, size: int) -> dict:
    return json.loads(Path(path).read_text(encoding="utf-8"))


def built() -> dict | None:
    """What was built (static/home/built/manifest.json), while it is of the sources that are here; else None. Looked at
    once a request."""
    if "assets_built" not in g:
        g.assets_built = _built()
    return g.assets_built


def _built() -> dict | None:
    static = Path(current_app.static_folder)
    try:
        manifest = _manifest(*_stat(static / BUILT / "manifest.json"))
        if all(_digest(*_stat(static / name)) == digest for name, digest in manifest["from"].items()):
            return manifest
    except (OSError, ValueError, KeyError):
        pass
    return None


# ---------------------------------------------------------------- addresses
def address(filename: str) -> str:
    """A file's address with its contents in it, so a page never runs a file from another deploy and a browser may keep
    it for good; a module that has been built, its built file's. A file that is not there keeps its plain /static/ address."""
    file = Path(current_app.static_folder) / filename
    try:
        if filename.endswith(".js") and (manifest := built()) and filename in manifest["files"]:
            return url_for("assets.asset", filename=f"{BUILT}/{manifest['files'][filename]}")
        if filename.startswith(f"{BUILT}/"):
            return url_for("assets.asset", filename=filename)      # its contents are in its name
        version = hashlib.sha256(_css(filename, file).encode()).hexdigest()[:10] if filename.endswith(".css") else _digest(*_stat(file))
        return url_for("assets.asset", filename=filename, v=version)
    except OSError:
        return url_for("static", filename=filename)


@lru_cache(maxsize=256)
def _packed(text: bytes) -> bytes:
    return gzip.compress(text, 9, mtime=0)


@bp.get("/assets/<path:filename>")
def asset(filename: str):
    name = safe_join(current_app.static_folder, filename)
    file = Path(name) if name else None
    if file is None or not file.is_file():
        abort(404)
    kind = file.suffix.lower()
    named = filename.startswith(f"{BUILT}/") and kind == ".js"      # its contents are in its name
    if kind not in TEXT:
        response = send_file(file, mimetype=mimetypes.guess_type(file.name)[0] or "application/octet-stream", conditional=True, etag=_digest(*_stat(file)))
        version = _digest(*_stat(file))
    else:
        accepts = request.accept_encodings
        body = _css(filename, file).encode() if kind == ".css" else file.read_bytes()
        version = hashlib.sha256(body).hexdigest()[:10]
        small = Path(f"{file}.br")
        encoding = "br" if named and accepts["br"] and small.is_file() else "gzip" if accepts["gzip"] and len(body) > 512 else None
        response = Response(small.read_bytes() if encoding == "br" else _packed(body) if encoding else body, mimetype=TEXT[kind])
        if encoding:
            response.headers["Content-Encoding"] = encoding
        response.vary.add("Accept-Encoding")
        response.set_etag(f"{version}-{encoding or 'plain'}")
        response.make_conditional(request)
    # An address without the version in it (or with another deploy's) may mean another file tomorrow.
    response.headers["Cache-Control"] = YEAR if named or request.args.get("v") == version else "no-cache"
    return response
