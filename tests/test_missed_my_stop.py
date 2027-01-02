import os
import re
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from app import create_app


class MissedMyStopTests(unittest.TestCase):
    """/geography serves the game from the checkout of its own private repo."""

    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.web = Path(folder.name) / "web"
        env = mock.patch.dict(os.environ, {"MISSED_MY_STOP_DIR": str(self.web)})
        env.start()
        self.addCleanup(env.stop)
        self.app = create_app()
        self.app.config.update(TESTING=True, SECRET_KEY="test-only")
        self.client = self.app.test_client()

    def install(self):
        (self.web / "data").mkdir(parents=True)
        (self.web / "index.html").write_text(
            '<link rel="canonical" href="https://jeremyzay.com/geography"><main data-nyc="data/nyc.bin"></main><script src="app.js"></script>')
        (self.web / "app.js").write_text("1")
        (self.web / "data" / "nyc.bin").write_bytes(b"\x1f\x8b")
        (self.web.parent / "secret.txt").write_text("private")

    def test_without_a_checkout_the_page_is_not_found(self):
        self.assertEqual(self.client.get("/geography").status_code, 404)
        self.assertEqual(self.client.get("/geography/app.js").status_code, 404)

    def test_the_page_names_each_file_by_its_contents_and_a_change_shows_at_once(self):
        self.install()
        for path in ("/geography", "/geography/"):
            html = self.client.get(path).text
            self.assertIn('href="https://jeremyzay.com/geography"', html)
            paths = re.findall(r'"(/geography/[^"]+)"', html)
            self.assertEqual(len(paths), 2)
            for path in paths:
                with self.client.get(path) as response:
                    self.assertEqual(response.status_code, 200)
                    self.assertIn("immutable", response.headers["Cache-Control"])
        with self.client.get("/geography/app.js?v=old") as response:
            self.assertEqual(response.headers["Cache-Control"], "no-cache")
        (self.web / "app.js").write_text("22")
        self.assertNotEqual(self.client.get("/geography").text, html)

    def test_nothing_outside_web_is_served(self):
        self.install()
        for path in ("/geography/../secret.txt", "/geography/%2e%2e/secret.txt", "/geography/data"):
            self.assertEqual(self.client.get(path).status_code, 404, path)


if __name__ == "__main__":
    unittest.main()
