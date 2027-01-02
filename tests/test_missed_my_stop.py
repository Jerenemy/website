import gzip
import json
import re
import unittest
from pathlib import Path

from app import create_app

STATIC = Path(__file__).resolve().parents[1] / "app" / "static" / "missed_my_stop"


class MissedMyStopTests(unittest.TestCase):
    """/geography, where Missed My Stop is played."""

    def setUp(self):
        self.app = create_app()
        self.app.config.update(TESTING=True, SECRET_KEY="test-only")
        self.client = self.app.test_client()

    def test_the_page_answers_with_and_without_a_slash(self):
        for path in ("/geography", "/geography/"):
            response = self.client.get(path)
            self.assertEqual(response.status_code, 200, path)
            self.assertIn("<title>Missed My Stop", response.text)

    def test_every_file_the_page_names_is_there_and_its_own(self):
        html = self.client.get("/geography").text
        paths = set(re.findall(r"/(?:static|assets)/missed_my_stop/[\w./-]+(?:\?v=\w+)?", html))
        self.assertGreaterEqual(len(paths), 12)
        for path in paths:
            with self.client.get(path) as response:
                self.assertEqual(response.status_code, 200, path)
        self.assertEqual(re.findall(r'(?:src|href)="https?://(?!jeremyzay\.com)', html), [])

    def test_a_city_is_one_gzipped_file_the_browser_unpacks_itself(self):
        for city in ("nyc", "sf"):
            packed = (STATIC / "data" / f"{city}.bin").read_bytes()
            self.assertEqual(set(json.loads(gzip.decompress(packed))), {"land", "roads", "buildings", "net"})
            with self.client.get(f"/assets/missed_my_stop/data/{city}.bin") as response:   # not unpacked on the way
                self.assertEqual(response.data, packed)
                self.assertNotIn("Content-Encoding", response.headers)


if __name__ == "__main__":
    unittest.main()
