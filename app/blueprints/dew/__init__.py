"""/dew: Dew, my iPhone app that remembers when plants need water.

The page wears the app's look (docs/DESIGN.md in the private Jerenemy/dew repo): photos with water standing at the foot
of them. The water is the app's own Water.metal carried over to WebGL 2 in static/dew/water.js, and PLANTS keep the days
the app's library gives them. The phones are screenshots of the app on its sample plants. The plant pictures were
generated with ElevenLabs, which the page's foot says."""
from datetime import date

from flask import Blueprint, render_template

bp = Blueprint('dew', __name__)

# The App Store link. None until there is one: the page then says the app is on its way.
STORE_URL = None

# Who to write to about the app, and when the privacy policy last changed.
CONTACT = 'jzay@wesleyan.edu'
UPDATED = '27 December 2026'

# The shelf: (picture, name, days between waterings, days since the last one, alt text). The days are the app's own.
PLANTS = [
    ('monstera', 'Monstera', 9, 7, 'A monstera with big split leaves in a pale stone pot.'),
    ('olive', 'Olive', 8, 2, 'A small olive tree in a weathered terracotta pot by a window.'),
    ('boston-fern', 'Fern', 4, 1, 'A Boston fern spilling over a dark glazed pot on a wooden stool.'),
    ('pilea', 'Pilea', 7, 0, 'A pilea with round leaves in a white pot on an oak shelf.'),
    ('snake', 'Snake plant', 18, 6, 'A tall snake plant in a charcoal pot in the corner of a dim room.'),
    ('pothos', 'Pothos', 9, 3, 'A pothos trailing from a pale blue pot beside a rainy window.'),
]


@bp.get('/dew', strict_slashes=False)
def about():
    return render_template('dew/about.html', plants=PLANTS, store_url=STORE_URL, year=date.today().year)


@bp.get('/dew/privacy', strict_slashes=False)
def privacy():
    """App Store Connect links here for the privacy policy and, at #support, for support, so it must keep answering."""
    return render_template('dew/privacy.html', contact=CONTACT, updated=UPDATED)
