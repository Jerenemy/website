"""Nothing on a page may be sized by units that change while a phone scrolls (templates/partials/_steady.html)."""
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parent.parent / "app"
UNIT = re.compile(r"(?<![\w.-])\d*\.?\d+[sdl]?vh\b")
# The homepage's scene sets its own heights and never scrolls; the game fills the screen and never scrolls.
ALONE = {APP / "static/home/styles.css", APP / "static/asteroids/style.css"}


class SteadyHeights(unittest.TestCase):
    def test_stylesheets_ask_for_the_steady_height(self):
        for sheet in (APP / "static").rglob("*.css"):
            if sheet in ALONE or "vendor" in sheet.parts:
                continue
            css = re.sub(r"/\*.*?\*/", "", sheet.read_text(), flags=re.S)
            left = UNIT.sub(lambda m: "" if m[0] == "1vh" else m[0], css)
            self.assertIsNone(UNIT.search(left), f"{sheet.relative_to(APP)} uses {UNIT.findall(left)}")

    def test_every_head_has_it(self):
        for name in ("layout.html", "home.html", "feint/_base.html", "dew/about.html", "thefates/about.html", "blau/about.html"):
            self.assertIn("partials/_steady.html", (APP / "templates" / name).read_text(), name)


if __name__ == "__main__":
    unittest.main()
