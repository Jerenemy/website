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

# The fights on the page: (clip in static/feint/video/, your unit's rank and name, what the pod held, what happened).
# Each clip is the game itself, recorded from its scripted scenarios (kiln: --scenario ghost, win, tie, ...).
DUELS = [
    ('ghost', '1', 'Ghost', 'Overlord, 10', 'The lowest rank kills the highest, as long as the Ghost strikes first.'),
    ('defuse', '3', 'Breaker', 'Logic Bomb', 'Breakers are the only unit that can defuse one.'),
    ('loss', '4', 'Enforcer', 'Commander, 8', 'Eight is higher. You lost the Enforcer, but now you know where their Commander is.'),
    ('core', '5', 'Operative', 'Data Core', 'You took their Data Core, so you win the match.'),
    ('win', '7', 'Juggernaut', 'Operative, 5', 'Seven is higher. The Operative leaves the board.'),
    ('bomb', '8', 'Commander', 'Logic Bomb', 'The Commander is gone and the bomb is still there.'),
    ('tie', '9', 'Director', 'Director, 9', 'Equal ranks. Both leave the board.'),
]

# The ten ranks, highest first.
RANKS = [
    (10, 'Overlord', "Beats every rank. A Ghost's strike kills it."),
    (9, 'Director', 'Only an Overlord outranks it.'),
    (8, 'Commander', 'Beats a 7 and everything under it.'),
    (7, 'Juggernaut', 'The biggest unit on the board, and still only a 7.'),
    (6, 'Agent', 'Falls to four ranks and beats the rest.'),
    (5, 'Operative', 'Sits in the middle of the order.'),
    (4, 'Enforcer', 'Beats a Breaker, a Runner or a Ghost.'),
    (3, 'Breaker', 'The only unit that defuses a Logic Bomb.'),
    (2, 'Runner', 'Dashes any distance along a free line.'),
    (1, 'Ghost', 'Strikes down the Overlord. Loses to the rest.'),
]

# The specialists: (clip in static/feint/video/crew/, name, rank, what they do). Wording from the game's unit info.
CREW = [
    ('moreau', 'Cass "Ninth" Moreau', 'Ghost', 'Enemy scans read her as a Commander.'),
    ('fell', 'Dmitri Fell', 'Juggernaut', 'Strikes from two squares away.'),
    ('voss', 'Aurelia Voss', 'Director', 'Once a match, swaps two of your sealed pods.'),
    ('lark', 'Lark Imani', 'Runner', 'Once a match, leaves a decoy pod behind when she moves.'),
    ('ostrander', 'Ostrander', 'Agent', 'After a won fight, reveals the nearest enemy pod. Once a match.'),
    ('sorrel', 'Mother Sorrel', 'Operative', 'Once a match, reseals the last of your units to be revealed.'),
    ('pryce', 'Halden Pryce', 'Enforcer', "Your pods next to him can't be scanned."),
    ('iko', 'Iko Varan', 'Breaker', "Once a match, checks for a Logic Bomb within two squares."),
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
                           duels=DUELS, ranks=RANKS, crew=CREW, boards=BOARDS)


@bp.get('/feint/support', strict_slashes=False)
def support():
    return render_template('feint/support.html', pages=pages('feint.support'), store_url=STORE_URL)


@bp.get('/feint/privacy', strict_slashes=False)
def privacy():
    return render_template('feint/privacy.html', pages=pages('feint.privacy'), store_url=STORE_URL, updated=UPDATED)
