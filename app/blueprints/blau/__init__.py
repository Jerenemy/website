"""/blau: Blau, my app that folds kite-paper window stars, for iPhone, iPad, Mac and Apple TV.

The big star on the page is live: static/blau/folding.js and renderer.js are the app's own engine and
Metal shaders carried over to JavaScript and WebGL 2, and static/blau/stars.json is the app's built-in
stars. The thumbnails, the device pictures and the still star are the app's own renders. The app's code is
in the private Jerenemy/kitepaper repo."""
import json
from functools import lru_cache
from pathlib import Path

from flask import Blueprint, current_app, render_template

bp = Blueprint('blau', __name__)

# The App Store link. None until there is one: the page then names the devices and links nowhere.
STORE_URL = None


@lru_cache(maxsize=1)
def _shelves(static_folder: str) -> list[dict]:
    return json.loads((Path(static_folder) / 'blau' / 'stars.json').read_text(encoding='utf-8'))


@bp.get('/blau', strict_slashes=False)
def about():
    return render_template('blau/about.html', shelves=_shelves(current_app.static_folder), store_url=STORE_URL)
