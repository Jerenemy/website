"""EAR's standalone service renders the site's templates without the site's app, so a variable
added to layout.html can break it alone. These render its pages as the server does."""
import importlib.util
import io
import json
import os
import re
import shutil
import sys
import tempfile
import unittest
import wave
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


SOUND = {"type": "audio", "url": "/ear/data/audio/violin/PZoaEmxrsZQ.wav", "label": "violin", "score": 0.4}
FRAME = {"type": "image", "url": "/ear/data/frames/violin/PZoaEmxrsZQ/00001.jpg", "label": "violin", "score": 0.6}


def jpeg(size=(1200, 630), exif=None):
    from PIL import Image
    out = io.BytesIO()
    Image.new("RGB", size, "#c4533a").save(out, "JPEG", **({"exif": exif} if exif else {}))
    return out.getvalue()


class EarShareTests(unittest.TestCase):
    def setUp(self):
        self.service = load_service("https://model.invalid")
        folder = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, folder, True)
        self.service.SHARES = self.service.ear_shares.Shares(folder)
        self.client = self.service.app.test_client()

    def make(self, media=None, card=None, **told):
        told = {"query_type": "image", "cross": [SOUND], "same": [FRAME], "pick": 0, **told}
        return self.client.post("/share", data={"file": (io.BytesIO(media or jpeg((800, 600))), "a.jpg"), "card": (io.BytesIO(card or jpeg()), "card.jpg"), "result": json.dumps(told)})

    def test_a_link_shows_the_result_until_it_is_deleted(self):
        made = self.make().get_json()
        page = self.client.get(f"/s/{made['id']}")
        text = page.get_data(as_text=True)
        self.assertEqual(page.status_code, 200)
        self.assertEqual(page.headers["X-Robots-Tag"], "noindex")
        self.assertIn(f"/ear/s/{made['id']}/card.jpg", text)
        self.assertIn("PZoaEmxrsZQ.wav", text)
        self.assertNotIn(made["key"], text)
        for file in ("media", "card.jpg"):
            with self.client.get(f"/s/{made['id']}/{file}") as r:
                self.assertEqual((r.status_code, r.mimetype, r.headers["X-Content-Type-Options"]), (200, "image/jpeg", "nosniff"))
        self.assertEqual(self.client.get(f"/s/{made['id']}/result.json").status_code, 404)
        self.assertEqual(self.client.post(f"/s/{made['id']}/delete", data={"key": "no"}).status_code, 404)
        self.assertEqual(self.client.post(f"/s/{made['id']}/delete", data={"key": made["key"]}).status_code, 200)
        gone = self.client.get(f"/s/{made['id']}")
        self.assertEqual(gone.status_code, 404)
        self.assertIn("expired or was deleted", gone.get_data(as_text=True))

    def test_a_photograph_loses_what_it_says_of_its_place(self):
        from PIL import Image
        exif = Image.Exif()
        exif[0x010F] = "SecretCamera"
        name = self.make(jpeg((800, 600), exif)).get_json()["id"]
        with self.client.get(f"/s/{name}/media") as r:
            self.assertNotIn(b"SecretCamera", r.data)

    def test_only_results_of_the_index_are_kept(self):
        bad = {**SOUND, "url": "https://elsewhere.invalid/x.wav"}
        self.assertEqual(self.make(cross=[bad]).status_code, 400)
        self.assertEqual(self.make(cross=[{**SOUND, "label": "<script>"}]).status_code, 400)
        self.assertEqual(self.make(media=b"<html>not a picture").status_code, 400)
        self.assertEqual(self.make(card=jpeg((50, 50))).status_code, 400)
        self.assertEqual(self.client.get("/s/..%2f..%2fservice.py").status_code, 404)

    def test_links_end(self):
        name = self.make().get_json()["id"]
        old = self.service.ear_shares.time.time() - 91 * 86400
        os.utime(self.service.SHARES.folder / name, (old, old))
        self.assertEqual(self.client.get(f"/s/{name}").status_code, 404)
        self.make()
        self.assertFalse((self.service.SHARES.folder / name).exists())

    def test_nobody_makes_links_without_end(self):
        codes = [self.make().status_code for _ in range(self.service.ear_shares.HOURLY + 1)]
        self.assertEqual(codes[-2:], [200, 429])


class EarMediaTests(unittest.TestCase):
    def test_a_sound_has_a_shape(self):
        service, folder = load_service("https://model.invalid"), tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, folder, True)
        os.makedirs(os.path.join(folder, "audio", "drum"))
        with wave.open(os.path.join(folder, "audio", "drum", "a.wav"), "wb") as w:
            w.setnchannels(1), w.setsampwidth(2), w.setframerate(16000)
            w.writeframes(b"\0\0" * 16000 + b"\x00\x40" * 16000)
        client = service.app.test_client()
        with mock.patch.object(service, "DATASET_ROOT", folder):
            told = client.get("/wave/drum/a.wav").get_json()
            self.assertEqual((told["seconds"], told["levels"][0], told["levels"][-1]), (2.0, 0, 100))
            self.assertEqual(client.get("/wave/drum/none.wav").status_code, 404)
            self.assertEqual(client.get("/wave/../../service.py").status_code, 404)

    def test_what_is_not_a_photo_is_refused(self):
        client = load_service("https://model.invalid").app.test_client()
        self.assertEqual(client.post("/picture", data=upload(5000)).status_code, 400)

    def test_heic_comes_out_as_an_upright_jpeg(self):
        from PIL import Image
        service = load_service("https://model.invalid")
        if not service.ear_heic.ready():
            self.skipTest("no HEVC decoder for libheif here")
        client = service.app.test_client()
        with open(Path(__file__).parent / "data" / "tiles.heic", "rb") as f:
            answer = client.post("/picture", data={"file": (f, "a.heic")})
        self.assertEqual(Image.open(io.BytesIO(answer.data)).size, (600, 720))   # 720 x 600, turned


if __name__ == "__main__":
    unittest.main()
