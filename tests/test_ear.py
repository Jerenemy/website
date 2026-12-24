"""EAR's standalone service renders the site's templates without the site's app, so a variable
added to layout.html can break it alone. These render its pages as the server does."""
import importlib.util
import io
import os
import re
import sys
import unittest
from pathlib import Path
from unittest import mock

SERVICE = Path(__file__).resolve().parents[1] / "projects" / "ear" / "service.py"


def load_service(url=""):
    # Set even when empty: load_dotenv leaves a variable that exists alone, so a developer's
    # projects/ear/.env can't reach these tests.
    env = {"EAR_INFERENCE_URL": url, "EAR_KEY": "k", "EAR_LOCAL_MODEL": ""}
    with mock.patch.dict(os.environ, env):
        spec = importlib.util.spec_from_file_location("ear_service", SERVICE)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
    return module


def upload(size=4):
    return {"file": (io.BytesIO(b"x" * size), "a.png")}


class EarServiceTests(unittest.TestCase):
    def test_pages_render(self):
        client = load_service("https://model.invalid").app.test_client()
        for path in ("/", "/ce-loss"):
            with self.subTest(path=path):
                self.assertEqual(client.get(path).status_code, 200)

    def test_page_wears_the_visitors_theme(self):
        client = load_service("https://model.invalid").app.test_client()
        client.set_cookie("theme", "void")
        self.assertIn('data-theme="void"', client.get("/").get_data(as_text=True))
        client.set_cookie("theme", "../nope")
        page = client.get("/").get_data(as_text=True)
        self.assertNotIn("nope", page)
        self.assertRegex(page, r"/static/site/works/ear\.js\?v=[0-9a-f]+")

    def test_examples_exist(self):
        client = load_service("https://model.invalid").app.test_client()
        sources = re.findall(r'(?:data-src|src)="(/static/ear/[^"?]+)', client.get("/").get_data(as_text=True))
        self.assertEqual(len(sources), 12)
        for src in sources:
            with self.subTest(src=src), client.get(src) as response:
                self.assertEqual(response.status_code, 200)

    def test_a_deploy_is_seen_without_a_restart(self):
        self.assertTrue(load_service("https://model.invalid").app.jinja_env.auto_reload)

    def test_missing_config_never_loads_the_model(self):
        before = "torch" in sys.modules
        client = load_service().app.test_client()
        self.assertEqual("torch" in sys.modules, before)
        self.assertEqual(client.get("/").status_code, 200)
        self.assertEqual(client.post("/query", data=upload()).status_code, 503)

    def test_query_is_forwarded_with_the_key(self):
        service = load_service("https://model.invalid")
        answer = mock.Mock(content=b"{}", status_code=200, headers={"Content-Type": "application/json"})
        with mock.patch.object(service.requests, "post", return_value=answer) as post:
            response = service.app.test_client().post("/query", data=upload())
        self.assertEqual(response.status_code, 200)
        self.assertEqual(post.call_args.args[0], "https://model.invalid/query")
        self.assertEqual(post.call_args.kwargs["headers"], {"X-Ear-Key": "k"})

    def test_oversized_upload_is_refused(self):
        client = load_service("https://model.invalid").app.test_client()
        response = client.post("/query", data=upload(21 * 1024 * 1024))
        self.assertEqual(response.status_code, 413)
        self.assertIn("20 MB", response.get_json()["error"])


if __name__ == "__main__":
    unittest.main()
