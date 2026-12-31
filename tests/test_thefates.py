import re
import unittest
from pathlib import Path

from app import create_app
from app.blueprints.thefates import PATTERNS, ROWS, STEPS, YARNS

STATIC = Path(__file__).resolve().parents[1] / "app" / "static"


class TheFatesPageTests(unittest.TestCase):
    def setUp(self):
        app = create_app()
        app.config.update(TESTING=True, SECRET_KEY="test-only")
        self.client = app.test_client()
        self.html = self.client.get("/thefates").get_data(as_text=True)

    def test_page_renders_with_and_without_a_slash(self):
        for path in ("/thefates", "/thefates/"):
            self.assertEqual(self.client.get(path).status_code, 200, path)
        self.assertIn("<h1>The Fates</h1>", self.html)

    def test_every_local_asset_exists_and_nothing_loads_from_elsewhere(self):
        paths = re.findall(r'(?:src|href|data-src)="(/(?:static|assets)/[^"?]+)', self.html)
        paths += re.findall(r'content="https://jeremyzay\.com(/static/[^"]+)"', self.html)
        self.assertGreater(len(paths), 15)
        for path in paths:
            self.assertTrue((STATIC / path.split("/", 2)[2]).is_file(), path)
        css = (STATIC / "thefates" / "thefates.css").read_text()
        for url in re.findall(r'url\("([^"]+)"\)', css):
            self.assertTrue((STATIC / "thefates" / url).is_file(), url)
        for url in re.findall(r'(?:src|href)="(https?://[^"]+)"', self.html):
            self.assertTrue(url.startswith(("https://jeremyzay.com", "https://apps.apple.com")), url)

    def test_the_lesson_has_every_frame_the_script_asks_for(self):
        script = (STATIC / "thefates" / "thefates.js").read_text()
        count = int(re.search(r"COUNT = (\d+)", script)[1])
        self.assertEqual(sorted(p.name for p in (STATIC / "thefates" / "knit").glob("*.webp")), [f"{i:02d}.webp" for i in range(count)])
        self.assertEqual(STEPS[-1][0], (count - 1) * 2)

    def test_each_thing_to_try_starts_with_one_choice_made(self):
        choices = len(PATTERNS) + len(ROWS) + len(YARNS)
        self.assertEqual(self.html.count('aria-pressed="true"'), 3)
        self.assertEqual(self.html.count('aria-pressed="false"'), choices - 3)

    def test_support_and_privacy_answer(self):
        """App Store Connect and the app link to these, so they must keep answering."""
        for path, heading in (("/thefates/support", "Support"), ("/thefates/privacy", "Privacy policy")):
            for address in (path, path + "/"):
                response = self.client.get(address)
                self.assertEqual(response.status_code, 200, address)
                html = response.get_data(as_text=True)
                self.assertIn(f"<h1>{heading}</h1>", html)
                self.assertIn("mailto:jzay@wesleyan.edu", html)
                self.assertIn(f'rel="canonical" href="https://jeremyzay.com{path}"', html)
            self.assertIn(f'href="{path}"', self.html)


if __name__ == "__main__":
    unittest.main()
