"""/feint: Feint, my 1v1 strategy game for iPhone, with its support page and privacy policy.

nginx sends /feint/ (with the slash) and everything under it to the game server (wss://jeremyzay.com/feint/play,
/feint/healthz, friend links at /feint/f/<code>), so this page is /feint without the slash. The privacy policy and
support page are exact-match locations in the game's nginx snippet (/feint/privacy, /feint/support) that point back
here; App Store Connect links to both, so tests keep them answering. Images live in static/feint/. The game's code is
in the private Jerenemy/kiln repo."""
from flask import Blueprint, render_template, url_for

bp = Blueprint('feint', __name__)

# The store link. None until the App Store listing (or a public TestFlight link) exists: the page then says the game
# is coming to iPhone instead of linking. Set it to https://apps.apple.com/app/id<APPLE_ID> once the app is live.
STORE_URL = None
UPDATED = 'December 2, 2026'

# The screenshot strip on the page, in App Store order: (file stem in static/feint/img/shots/, alt text).
SHOTS = [
    ('01', 'The Ghost takes the Overlord: a duel on the board, the Ghost cutting down the Overlord under a painted skyline.'),
    ('02', "You can't see their army: a row of identical sealed enemy pods facing your units, each marked with its rank."),
    ('03', 'Every fight is a reveal: a Juggernaut beside the enemy unit it just revealed, ranks 7 and 5.'),
    ('04', 'She reads as a Commander: Cass "Ninth" Moreau on a lit turntable, her ability written below.'),
    ('05', 'Make them guess wrong: a Ghost and an Overlord facing off, their ranks stamped above them.'),
    ('06', 'Pick your crew: specialists standing on a rooftop table at night.'),
    ('07', 'Open a cache every match: a sealed cache glowing violet between rows of figures.'),
    ('08', 'New faces join the fight: a new specialist, Mother Sorrel, out of a cache in gold light.'),
]


def pages(current):
    return [(url_for(endpoint), name, endpoint == current)
            for endpoint, name in (('feint.about', 'Feint'), ('feint.support', 'Support'), ('feint.privacy', 'Privacy'))]


@bp.get('/feint')
def about():
    return render_template('feint/about.html', pages=pages('feint.about'), store_url=STORE_URL, shots=SHOTS)


@bp.get('/feint/support', strict_slashes=False)
def support():
    return render_template('feint/support.html', pages=pages('feint.support'), store_url=STORE_URL)


@bp.get('/feint/privacy', strict_slashes=False)
def privacy():
    return render_template('feint/privacy.html', pages=pages('feint.privacy'), store_url=STORE_URL, updated=UPDATED)
