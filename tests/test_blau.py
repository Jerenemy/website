import json
import re
import unittest
from pathlib import Path

from app import create_app

ROOT = Path(__file__).resolve().parents[1]
STATIC = ROOT / "app" / "static" / "blau"


class BlauPageTests(unittest.TestCase):
    """/blau, the page of Blau, the folding window stars."""

    def setUp(self):
        self.app = create_app()
        self.app.config.update(TESTING=True, SECRET_KEY="test-only")
        self.client = self.app.test_client()

    def test_the_page_answers_with_and_without_a_slash(self):
        for path in ("/blau", "/blau/"):
            response = self.client.get(path)
            self.assertEqual(response.status_code, 200, path)
            self.assertIn(">Blau</h1>", response.text)

    def test_every_file_the_page_names_is_there(self):
        html = self.client.get("/blau").text
        paths = set(re.findall(r"/(?:static|assets)/blau/[\w./-]+", html))
        self.assertGreater(len(paths), 60)
        for path in paths:
            with self.client.get(path) as response:
                self.assertEqual(response.status_code, 200, path)

    def test_the_gallery_has_the_sixty_stars_the_page_says(self):
        shelves = json.loads((STATIC / "stars.json").read_text(encoding="utf-8"))
        ids = [star["id"] for shelf in shelves for star in shelf["stars"]]
        self.assertEqual((len(ids), len(set(ids))), (60, 60))
        self.assertEqual(self.client.get("/blau").text.count("data-star="), 60)


if __name__ == "__main__":
    unittest.main()
