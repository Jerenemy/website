import re
import unittest

from app import create_app
from app.blueprints.dew import PLANTS


class DewPageTests(unittest.TestCase):
    """/dew, the page of Dew, the plant watering app."""

    def setUp(self):
        self.app = create_app()
        self.app.config.update(TESTING=True, SECRET_KEY="test-only")
        self.client = self.app.test_client()

    def test_the_page_answers_with_and_without_a_slash(self):
        for path in ("/dew", "/dew/"):
            response = self.client.get(path)
            self.assertEqual(response.status_code, 200, path)
            self.assertIn(">Dew</h1>", response.text)

    def test_every_file_the_page_names_is_there(self):
        paths = set(re.findall(r"/(?:static|assets)/dew/[\w./-]+", self.client.get("/dew").text))
        self.assertGreater(len(paths), 15)
        for path in paths:
            with self.client.get(path) as response:
                self.assertEqual(response.status_code, 200, path)

    def test_privacy_and_support_answer(self):
        """App Store Connect links here, so the address and #support must keep working."""
        for path in ("/dew/privacy", "/dew/privacy/"):
            response = self.client.get(path)
            self.assertEqual(response.status_code, 200, path)
            self.assertIn("<h1>Privacy</h1>", response.text)
            self.assertIn('id="support"', response.text)
            self.assertIn("mailto:", response.text)
        self.assertIn('href="/dew/privacy"', self.client.get("/dew").text)

    def test_the_shelf_opens_with_nobody_thirsty(self):
        """The sentence above it says so before the script has run."""
        self.assertTrue(all(ago < days for _, _, days, ago, _ in PLANTS))
        self.assertIn("Nobody’s thirsty. <b>Monstera</b> is next.", self.client.get("/dew").text)
        self.assertEqual(min(PLANTS, key=lambda p: p[2] - p[3])[1], "Monstera")


if __name__ == "__main__":
    unittest.main()
