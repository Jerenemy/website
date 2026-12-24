"""Results that somebody chose to share by link: a folder each under shares/ (untracked), deleted after KEEP days.

Nothing is kept unless "Copy link" is pressed. Everything is written afresh here, never stored as it came: pictures
through Pillow, sounds through ffmpeg (ten seconds, mono), so a photograph's place and date are not passed on, and
the matches only in the shapes the index gives them."""
import hashlib
import hmac
import io
import json
import re
import secrets
import shutil
import subprocess
import time
from pathlib import Path

KEEP = 90                      # days
ROOM = 500 * 1024 * 1024       # for all of them together
HOURLY = 20                    # links one address may make in an hour
ID = re.compile(r"[A-Za-z0-9_-]{16}")
SOUND = re.compile(r"/ear/data/audio/[\w ]{1,40}/[\w-]{1,40}\.wav")
PICTURE = re.compile(r"/ear/data/frames/[\w ]{1,40}/[\w-]{1,40}/\d{1,6}\.jpg")


class Refused(Exception):
    def __init__(self, text, status=400):
        super().__init__(text)
        self.status = status


def _matches(items, kind):
    out = []
    for m in items[:5] if isinstance(items, list) else []:
        if not isinstance(m, dict) or not (SOUND if kind == "audio" else PICTURE).fullmatch(str(m.get("url"))):
            continue
        label, score = str(m.get("label")), m.get("score")
        if re.fullmatch(r"[\w ]{1,40}", label) and isinstance(score, (int, float)) and -1 <= score <= 1:
            out.append({"type": kind, "url": m["url"], "label": label, "score": round(score, 3)})
    return out


def _picture(data, most, exact=None):
    from PIL import Image
    try:
        image = Image.open(io.BytesIO(data), formats=["JPEG", "PNG"])
        if max(image.size) > most or (exact and image.size != exact):
            raise ValueError("size")
        out = io.BytesIO()
        image.convert("RGB").save(out, "JPEG", quality=86)
        return out.getvalue()
    except Exception as e:   # Pillow raises many kinds for a bad file
        raise Refused("That picture could not be shared.") from e


def _sound(data):
    try:
        done = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-t", "10", "-vn", "-map_metadata", "-1", "-ac", "1", "-ar", "44100", "-b:a", "96k", "-f", "mp3", "pipe:1"],
                              input=data, capture_output=True, timeout=25, check=True)
    except (subprocess.SubprocessError, OSError) as e:
        raise Refused("That sound could not be shared.") from e
    if len(done.stdout) < 500:
        raise Refused("That sound could not be shared.")
    return done.stdout


class Shares:
    def __init__(self, folder):
        self.folder, self.made = Path(folder), {}

    def _dir(self, name):
        return self.folder / name if ID.fullmatch(name) else None

    def sweep(self, now):
        """Deletes what has had its time; returns the bytes that are left."""
        left = 0
        for d in self.folder.iterdir() if self.folder.is_dir() else []:
            try:
                if now - d.stat().st_mtime > KEEP * 86400:
                    shutil.rmtree(d, ignore_errors=True)
                else:
                    left += sum(f.stat().st_size for f in d.iterdir())
            except OSError:
                pass   # deleted meanwhile
        return left

    def add(self, media, card, told, who):
        now = time.time()
        self.made = {k: [t for t in v if now - t < 3600] for k, v in self.made.items() if now - v[-1] < 3600}
        if len(self.made.get(who, [])) >= HOURLY:
            raise Refused("That is a lot of links. Try again in an hour.", 429)
        try:
            told = json.loads(told)
            kind = told["query_type"]
            cross, same = _matches(told["cross"], "audio" if kind == "image" else "image"), _matches(told["same"], kind)
            pick = min(max(int(told.get("pick", 0)), 0), len(cross) - 1)
        except (ValueError, KeyError, TypeError) as e:
            raise Refused("That result could not be shared.") from e
        if kind not in ("image", "audio") or not cross:
            raise Refused("That result could not be shared.")
        if self.sweep(now) > ROOM:
            raise Refused("There is no room for more links right now.", 503)
        files = {"media": _picture(media, 1700) if kind == "image" else _sound(media), "card.jpg": _picture(card, 1200, (1200, 630))}
        name, key = secrets.token_urlsafe(12), secrets.token_urlsafe(24)
        files["result.json"] = json.dumps({"query_type": kind, "cross": cross, "same": same, "pick": pick, "key": hashlib.sha256(key.encode()).hexdigest()}).encode()
        making = self.folder / f".{name}"
        making.mkdir(parents=True)
        for file, data in files.items():
            (making / file).write_bytes(data)
        making.rename(self.folder / name)
        self.made.setdefault(who, []).append(now)
        return {"id": name, "key": key, "days": KEEP}

    def get(self, name):
        d = self._dir(name)
        try:
            if d is None or time.time() - d.stat().st_mtime > KEEP * 86400:
                return None
            return json.loads((d / "result.json").read_text())
        except (OSError, ValueError):
            return None

    def delete(self, name, key):
        found = self.get(name)
        if not found or not hmac.compare_digest(found["key"], hashlib.sha256(str(key).encode()).hexdigest()):
            return False
        shutil.rmtree(self._dir(name), ignore_errors=True)
        return True
