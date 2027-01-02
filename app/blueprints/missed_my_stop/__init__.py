"""/geography: Missed My Stop, a game about crossing New York or San Francisco on real trains and buses.

The game's source is the private Jerenemy/missed-my-stop repo (web/); tools/to-site.sh there copies it into static/missed_my_stop/.
Change it there, not here. The page (templates/missed_my_stop/game.html) is this repo's own: it is web/index.html with the
site's addresses in it. Runs, money and medals stay in the player's browser; nothing is sent here."""
from flask import Blueprint, render_template

bp = Blueprint('missed_my_stop', __name__)


@bp.get('/geography', strict_slashes=False)
def game():
    return render_template('missed_my_stop/game.html')
