"""/feint: Feint, my 1v1 strategy game for iPhone, with its support page and privacy policy.

nginx sends /feint/ (with the slash) and everything under it to the game server (wss://jeremyzay.com/feint/play,
/feint/healthz, friend links at /feint/f/<code>), so this page is /feint without the slash. The privacy policy and
support page are exact-match locations in the game's nginx snippet (/feint/privacy, /feint/support) that point back
here; App Store Connect links to both, so tests keep them answering. Images live in static/feint/. The game's code is
in the private Jerenemy/kiln repo."""
from flask import Blueprint, render_template, url_for

bp = Blueprint('feint', __name__)

STORE_URL = 'https://apps.apple.com/app/id6841293283'
UPDATED = 'December 2, 2026'

# The pods on the page, left to right: (image in static/feint/img/pods/, its size, what was inside, what happens when
# your Agent, a 6, attacks it). Outcomes follow the game's rules (resolveCombat in kiln's games/feint/rules).
PODS = [
    ('breaker', '', 'Breaker, 3', 'Your 6 is higher. The Breaker leaves the board.'),
    ('bomb', 'low', 'Logic Bomb', 'Your Agent is gone. Only a Breaker can defuse one.'),
    ('operative', '', 'Operative, 5', 'Your 6 is higher, by one.'),
    ('core', 'mid', 'Data Core', 'You took their Data Core. You win the match.'),
    ('enemy-agent', '', 'Agent, 6', 'Equal ranks. Both units fall.'),
]

# The ten ranks, highest first: (rank, name, rule, where the face sits in the painting as object-position).
RANKS = [
    (10, 'Overlord', "Beats every rank. A Ghost's strike kills it.", '55% 35%'),
    (9, 'Director', 'Only an Overlord outranks it.', '35% 20%'),
    (8, 'Commander', 'Beats a 7 and everything under it.', '52% 10%'),
    (7, 'Juggernaut', 'The biggest unit on the board, and still only a 7.', '60% 15%'),
    (6, 'Agent', 'Falls to four ranks and beats the rest.', '62% 30%'),
    (5, 'Operative', 'Sits in the middle of the order.', '62% 10%'),
    (4, 'Enforcer', 'Beats a Breaker, a Runner or a Ghost.', '55% 5%'),
    (3, 'Breaker', 'The only unit that defuses a Logic Bomb.', '68% 20%'),
    (2, 'Runner', 'Dashes any distance along a free line.', '50% 5%'),
    (1, 'Ghost', 'Strikes down the Overlord. Loses to the rest.', '70% 10%'),
]

# (name, squares a side, rows each army fills, note)
BOARDS = [
    ('Skirmish', 6, 2, '12 units a side, about five minutes'),
    ('Standard', 8, 3, '24 units a side'),
    ('Classic', 10, 4, '40 units a side'),
]


def pages(current):
    return [(url_for(endpoint), name, endpoint == current)
            for endpoint, name in (('feint.about', 'Feint'), ('feint.support', 'Support'), ('feint.privacy', 'Privacy'))]


@bp.get('/feint')
def about():
    return render_template('feint/about.html', pages=pages('feint.about'), store_url=STORE_URL,
                           pods=PODS, ranks=RANKS, boards=BOARDS)


@bp.get('/feint/support', strict_slashes=False)
def support():
    return render_template('feint/support.html', pages=pages('feint.support'), store_url=STORE_URL)


@bp.get('/feint/privacy', strict_slashes=False)
def privacy():
    return render_template('feint/privacy.html', pages=pages('feint.privacy'), store_url=STORE_URL, updated=UPDATED)
