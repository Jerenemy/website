import re
import unittest
from pathlib import Path

from app import create_app

STATIC = Path(__file__).resolve().parents[1] / "app" / "static"


class FeintPagesTests(unittest.TestCase):
    """App Store Connect links to /feint/privacy and /feint/support, so they must keep answering. /feint/ itself
    (with the slash) belongs to the game server behind nginx, so the page is /feint without one."""

    def setUp(self):
        self.app = create_app()
        self.app.config.update(TESTING=True, SECRET_KEY="test-only")
        self.client = self.app.test_client()

    def test_pages_render(self):
        for path, heading in [
            ("/feint", ">Feint</h1>"),
            ("/feint/support", ">Support</h1>"),
            ("/feint/privacy", ">Privacy policy</h1>"),
        ]:
            response = self.client.get(path)
            self.assertEqual(response.status_code, 200, path)
            html = response.get_data(as_text=True)
            self.assertIn(heading, html, path)
            self.assertIn('href="/feint/privacy"', html, path)
            self.assertIn('href="/feint/support"', html, path)
            self.assertIn('property="og:image"', html, path)

    def test_text_pages_take_a_trailing_slash(self):
        for path in ("/feint/support/", "/feint/privacy/"):
            self.assertEqual(self.client.get(path).status_code, 200, path)

    def test_support_answers_open_without_a_script(self):
        html = self.client.get("/feint/support").get_data(as_text=True)
        self.assertEqual(html.count("<details"), html.count("<summary><h3>"))
        self.assertIn("<summary><h3>How do I delete my account?</h3></summary>", html)
        self.assertIn('href="/contact"', html)

    def test_the_game_servers_paths_are_not_flasks(self):
        # nginx proxies these to the game server; Flask must not claim them by accident.
        for path in ("/feint/", "/feint/play", "/feint/healthz", "/feint/f/ABCDEFGH"):
            self.assertEqual(self.client.get(path).status_code, 404, path)

    def test_every_local_asset_exists_and_nothing_loads_from_elsewhere(self):
        for path in ("/feint", "/feint/support", "/feint/privacy"):
            html = self.client.get(path).get_data(as_text=True)
            for src in re.findall(r'(?:src|href|srcset|poster|data-poster)="(/static/[^"]+)"', html):
                self.assertTrue((STATIC / src[len("/static/"):]).is_file(), f"{path}: missing {src}")
            # No third-party scripts, fonts or trackers: the only absolute URLs are our own and Apple's.
            for url in re.findall(r'(?:src|href)="(https?://[^"]+)"', html):
                self.assertTrue(url.startswith(("https://jeremyzay.com", "https://apps.apple.com", "https://reportaproblem.apple.com")), url)
            # The scripts are ours: the clip player on /feint, and the few lines that hold the window's height
            # still on a phone (partials/_steady.html), which ask for nothing.
            self.assertEqual(html.count("steadyHeight"), 1, path)
            self.assertEqual(re.findall(r"<script[^>]*>", html),
                             (['<script src="/static/feint/duels.js" defer>'] if path == "/feint" else []) + ["<script>"], path)

    def test_every_fight_has_its_clip_and_a_link_to_it(self):
        html = self.client.get("/feint").get_data(as_text=True)
        clips = re.findall(r'<li class="fight"><a href="(/static/feint/video/duel/[^"]+\.mp4)"', html)
        self.assertEqual(len(clips), 7)
        self.assertEqual(len(set(clips)), 7)


if __name__ == "__main__":
    unittest.main()
