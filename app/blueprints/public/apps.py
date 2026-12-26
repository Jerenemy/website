"""The apps on /apps, in the order they hang there. Each one's cube is static/site/apps/<id>-cube.webp (the icon)
and <id>-relief.webp (its slopes). An app moves from "TestFlight" to "App Store" by itself when its page's blueprint gets a
STORE_URL; one without a page here (Sonar, Blink, Thaw) or already out says so with True."""
from .. import blau, dew, feint, thefates

APPS = (
    # id, name, what it is, what it runs on, where its page is, in the store
    ("sonar", "Sonar", "Podcast ratings and reviews", "iPhone", "https://sonar.show", True),
    ("thaw", "Thaw", "Chalkboard photos into editable ink", "iPad", "https://thaw.ink", True),
    ("feint", "Feint", "A two-player game of hidden units", "iPhone", "/feint", bool(feint.STORE_URL)),
    ("blink", "Blink", "Photos that vanish after one look", "iMessage", "https://iblinked.app", True),
    ("skylight", "Skylight", "Markdown, notebooks, data and code", "Mac", "/skylight", True),
    ("zaychess", "Zaychess", "Chess with a modern-retro feel", "Mac", "/zaychess", True),
    ("dew", "Dew", "Remembers when your plants need water", "iPhone", "/dew", bool(dew.STORE_URL)),
    ("blau", "Blau", "Window stars folded from kite paper", "iPhone, iPad, Mac, Apple TV", "/blau", bool(blau.STORE_URL)),
    ("thefates", "The Fates", "Knitting patterns, open on your row", "iPhone", "/thefates", bool(thefates.STORE_URL)),
)


def _shown(out: bool) -> list[dict]:
    return [{"id": i, "name": name, "line": line, "on": on, "href": href} for i, name, line, on, href, store in APPS if store is out]


def on_store() -> list[dict]:
    return _shown(True)


def in_testing() -> list[dict]:
    return _shown(False)
