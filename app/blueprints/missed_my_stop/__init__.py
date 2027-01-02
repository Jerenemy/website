"""/geography: Missed My Stop, a game about crossing New York or San Francisco on real trains and buses.

The game is the private Jerenemy/missed-my-stop repo and none of it is here. Its web/ folder is served from a checkout
beside this one (/home/jzay/missed-my-stop on the server), or from MISSED_MY_STOP_DIR. deploy/missed_my_stop.sh
updates that checkout, and a pull shows at once, without a restart. With no checkout, /geography answers 404."""
import hashlib
import os
import re
from functools import lru_cache
from pathlib import Path

from flask import Blueprint, Response, abort, current_app, request, send_from_directory, url_for

bp = Blueprint('missed_my_stop', __name__)
_NAMED = re.compile(r'(?<= )((?:href|src|data-nyc|data-sf)=")([\w./-]+)(?=")')


def _folder() -> Path:
    return Path(os.environ.get('MISSED_MY_STOP_DIR') or Path(current_app.root_path).parents[1] / 'missed-my-stop' / 'web')


@lru_cache(maxsize=64)
def _digest(path: str, _mtime_ns: int, _size: int) -> str:
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()[:10]


def _version(file: Path) -> str:
    stat = file.stat()
    return _digest(str(file), stat.st_mtime_ns, stat.st_size)


@bp.get('/geography', strict_slashes=False)
def game():
    folder = _folder()
    if not (folder / 'index.html').is_file():
        abort(404)

    def versioned(m: re.Match) -> str:   # each file by its contents, so a browser can keep it until it changes
        file = folder / m[2]
        return m[1] + url_for('.file', name=m[2], v=_version(file)) if file.is_file() else m[0]

    html = _NAMED.sub(versioned, (folder / 'index.html').read_text(encoding='utf-8'))
    return Response(html, mimetype='text/html', headers={'Cache-Control': 'no-cache'})


@bp.get('/geography/<path:name>')
def file(name: str):
    response = send_from_directory(_folder(), name)
    fresh = request.args.get('v') == _version(_folder() / name)
    response.headers['Cache-Control'] = 'public, max-age=31536000, immutable' if fresh else 'no-cache'
    return response
