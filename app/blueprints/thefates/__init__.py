"""/thefates: The Fates, my knitting app for iPhone.

The page wears the app's look (docs/DESIGN.md in the private Jerenemy/the-fates repo): Newsreader, plaster and one
blue. Everything on it comes from the app. static/thefates/knit/ is the knit lesson drawn by Tools/StitchPreview, every
second frame; img/knitted-*.webp is Tools/FinishedPiece's old-harbour.txt, whose first rows are ROWS below; the phones
are screenshots of the app on its sample patterns.

App Store Connect points at /thefates/support (support URL) and /thefates/privacy (privacy policy), and the app links to
the policy, so both must keep answering."""
from flask import Blueprint, render_template

bp = Blueprint('thefates', __name__)

# The store link. None until there is one: the page then says the app is on its way instead of linking.
STORE_URL = None

# When the privacy policy last changed.
UPDATED = 'December 27, 2026'

# What the visitor can choose to knit: (image, what the sentence says, pattern, details, alt text).
PATTERNS = [
    ('cardigan', 'a cardigan', 'Fern Cardigan', 'DK yarn, US 4 and US 6 needles', 'A cobalt cardigan with a leaf lace yoke, hanging from a wooden peg.'),
    ('cables', 'a sweater', 'Oatmeal Cable Pullover', 'Aran yarn, US 7 and US 8 needles', 'An oatmeal pullover with thick cables, seen from the back.'),
    ('shawl', 'a shawl', 'Saltmarsh Shawl', 'Fingering yarn, US 5 needles', 'A slate blue lace shawl draped over a stone ledge.'),
    ('hat', 'a hat', 'Harbour Hat', 'Cables that ripple around the crown', 'A sage green hat with rippling cables, on a block of stone.'),
    ('socks', 'socks', 'Saltwater Socks', 'One cable down each side', 'A pair of rust colored socks with a cable down the side.'),
]

# The lesson's words, as the app says them, and the frame (of 135) where each step ends.
STEPS = [
    (0, 'The next stitch is blue. Your yarn waits at the back.'),
    (23, 'Slide the right needle into the front of the stitch and out the back.'),
    (56, 'Dip your left finger so the yarn lies across the needle’s tip, and catch it.'),
    (84, 'Draw the yarn back through the stitch, toward you. That’s your new loop.'),
    (134, 'Slide the old stitch off the left needle. That’s one knit stitch.'),
]

# Old Harbour Pullover, the start of the back's cable pattern, word for word.
ROWS = [
    '[k1, p1] 10 times, k1, p2, C6F, p2, C6F, p2, C4B, C4F, p2, C4B, C4F, C4B, C4F, C4B, C4F, p2, C4B, C4F, p2, C6B, p2, C6B, p2, [k1, p1] 10 times, k1. 122 sts.',
    '[k1, p1] 10 times, k3, p6, k2, p6, k2, p8, k2, p24, k2, p8, k2, p6, k2, p6, k3, [p1, k1] 10 times. 122 sts.',
    '[k1, p1] 10 times, k1, p2, k6, p2, k6, p2, k8, p2, k24, p2, k8, p2, k6, p2, k6, p2, [k1, p1] 10 times, k1. 122 sts.',
    '[k1, p1] 10 times, k3, p6, k2, p6, k2, p8, k2, p24, k2, p8, k2, p6, k2, p6, k3, [p1, k1] 10 times. 122 sts.',
    '[k1, p1] 10 times, k1, p2, k6, p2, k6, p2, C4F, C4B, p2, C4F, C4B, C4F, C4B, C4F, C4B, p2, C4F, C4B, p2, k6, p2, k6, p2, [k1, p1] 10 times, k1. 122 sts.',
    '[k1, p1] 10 times, k3, p6, k2, p6, k2, p8, k2, p24, k2, p8, k2, p6, k2, p6, k3, [p1, k1] 10 times. 122 sts.',
    '[k1, p1] 10 times, k1, p2, k6, p2, k6, p2, k8, p2, k24, p2, k8, p2, k6, p2, k6, p2, [k1, p1] 10 times, k1. 122 sts.',
    '[k1, p1] 10 times, k3, p6, k2, p6, k2, p8, k2, p24, k2, p8, k2, p6, k2, p6, k3, [p1, k1] 10 times. 122 sts.',
]

# The yarns the sweater was drawn in: (image, the app's name for it, its color on the button).
YARNS = [
    ('harbor-blue', 'Harbor blue', '#40587f'),
    ('cream', 'Cream', '#e6dcc4'),
    ('moss', 'Moss', '#5c7038'),
    ('rust', 'Rust', '#b4582b'),
    ('cobalt', 'Cobalt', '#1f4fb8'),
]


@bp.get('/thefates', strict_slashes=False)
def about():
    return render_template('thefates/about.html', store_url=STORE_URL, patterns=PATTERNS, steps=STEPS, rows=ROWS, yarns=YARNS)


@bp.get('/thefates/support', strict_slashes=False)
def support():
    return render_template('thefates/support.html')


@bp.get('/thefates/privacy', strict_slashes=False)
def privacy():
    return render_template('thefates/privacy.html', updated=UPDATED)
