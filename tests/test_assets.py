"""How the site's files travel (app/assets.py), and that the built homepage is of the sources beside it."""
import gzip
import hashlib
import json
import re
import shutil
import tempfile
import unittest
from pathlib import Path

from flask import g

from app import assets, create_app

STATIC = Path(__file__).resolve().parents[1] / "app" / "static"
BUILT = STATIC / "home" / "built"
AGAIN = "run it again: node design/homepage-demo/tools/build.mjs"


def digest(file: Path) -> str:
    return hashlib.sha256(file.read_bytes()).hexdigest()[:10]


class BuiltHomeTests(unittest.TestCase):
    """The browser gets the scene's modules built (design/homepage-demo/tools/build.mjs). A build of older sources is
    never served, only slower to do without: so what is deployed must be built, and this is what says so."""

    @classmethod
    def setUpClass(cls):
        cls.manifest = json.loads((BUILT / "manifest.json").read_text())

    def test_it_is_built_of_the_sources_that_are_here(self):
        changed = [name for name, was in self.manifest["from"].items() if not (STATIC / name).is_file() or digest(STATIC / name) != was]
        self.assertEqual(changed, [], f"changed since the homepage was built; {AGAIN}")
        with create_app().test_request_context():
            self.assertIsNotNone(assets.built())

    def test_every_source_is_in_it(self):
        """Whatever main.js and view.js reach by an import is among the sources whose change asks for a new build, and
        every theme's scene."""
        reached, ask = set(), ["home/src/main.js", "home/src/view.js"]
        while ask:
            name = ask.pop()
            if name in reached:
                continue
            reached.add(name)
            text = (STATIC / name).read_text()
            for other in re.findall(r"""(?m)(?:^import\b[^'"\n]*|^export\b[^'"\n]*\bfrom\s*|\bimport\()\s*['"](\.[^'"]+\.js)['"]""", text):
                file = ((STATIC / name).parent / other).resolve()
                if file.is_file():    # (not the standalone demo's data.js)
                    ask.append(str(file.relative_to(STATIC.resolve())))
        self.assertGreater(len(reached), 35)
        self.assertEqual(sorted(reached - set(self.manifest["from"])), [], AGAIN)
        scenes = {str(f.relative_to(STATIC)) for f in (STATIC / "site" / "themes").glob("*/scene.js")}
        self.assertEqual(sorted(scenes - set(self.manifest["files"])), [], AGAIN)

    def test_its_files_are_there_and_unedited(self):
        named = {*self.manifest["files"].values(), *self.manifest["preload"]["scene"], *self.manifest["preload"]["list"]}
        held = {f.name for f in BUILT.glob("*.js")}
        self.assertEqual(named - held, set())
        self.assertEqual({f.name for f in BUILT.iterdir()} - held - {f"{name}.br" for name in held}, {"manifest.json"})
        for name in held:
            for other in re.findall(r"""['"]\./([\w-]+\.js)['"]""", (BUILT / name).read_text()):
                self.assertIn(other, held, name)

    def test_three_has_all_that_is_asked_of_it(self):
        """The built three.js holds only what the scene names, and none of the shaders of three's own lit materials."""
        texts = [(STATIC / name).read_text() for name in self.manifest["from"] if "vendor" not in name]
        used = {name for text in texts for name in re.findall(r"\bTHREE\.([A-Za-z]\w*)", text)}
        three = (BUILT / self.manifest["files"]["home/vendor/three-r186/three.module.min.js"]).read_text()
        given = set(re.findall(r"\bas (\w+)", three[three.rindex("export{"):]))
        self.assertEqual(used - given, set(), AGAIN)
        self.assertFalse([name for name in used if re.match(r"Mesh\w+Material|\w*Light$|PMREM", name)], "three's own materials: build.mjs leaves their shaders out")
        self.assertFalse([1 for text in texts if re.search(r"#include\s*<", text)], "three's shader chunks: build.mjs leaves them out")


class AssetTests(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config.update(TESTING=True)
        self.client = self.app.test_client()

    def url(self, name):
        with self.app.test_request_context():
            return assets.address(name)

    def test_a_file_named_by_its_contents_is_kept_for_good(self):
        for name in ("site/tokens.css", "site/site.js", "site/apps/sonar-cube.webp", "site/research/polydiff.bin", "home/src/main.js"):
            with self.subTest(name), self.client.get(self.url(name)) as response:
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.headers["Cache-Control"], "public, max-age=31536000, immutable")
        # Without the version, or with another deploy's, it may be another file tomorrow.
        for url in ("/assets/site/tokens.css", "/assets/site/site.js?v=0123456789", "/assets/site/apps/sonar-cube.webp"):
            with self.subTest(url), self.client.get(url) as response:
                self.assertEqual(response.headers["Cache-Control"], "no-cache")
                tag = response.headers["ETag"]
            self.assertEqual(self.client.get(url, headers={"If-None-Match": tag}).status_code, 304)

    def test_only_static_files_are_given(self):
        for path in ("/assets/../config.py", "/assets/%2e%2e/config.py", "/assets/site", "/assets/none.css"):
            self.assertEqual(self.client.get(path).status_code, 404, path)

    def test_text_is_packed_as_the_browser_can_read_it(self):
        url = self.url("site/site.js")
        whole = (STATIC / "site" / "site.js").read_bytes()
        packed = self.client.get(url, headers={"Accept-Encoding": "gzip, br"})
        self.assertEqual((packed.headers["Content-Encoding"], gzip.decompress(packed.data)), ("gzip", whole))
        plain = self.client.get(url)
        self.assertEqual((plain.headers.get("Content-Encoding"), plain.data), (None, whole))
        self.assertIn("Accept-Encoding", plain.headers["Vary"])
        built = self.url("home/src/view.js")
        self.assertIn("/assets/home/built/view-", built)
        for ask, got in (("gzip, br", "br"), ("gzip", "gzip"), ("identity", None)):
            self.assertEqual(self.client.get(built, headers={"Accept-Encoding": ask}).headers.get("Content-Encoding"), got)

    def test_a_stylesheet_says_the_same_without_its_comments(self):
        self.assertEqual(assets.lean_css('/* a; b */ a > b ,\n i { color : red ;\n  width: calc(1px + 2px); }\n b::after { content: " /* x */  ;"; }'),
                         'a > b,i{color : red;width: calc(1px + 2px)}b::after{content: " /* x */  ;"}')
        for file in STATIC.glob("site/**/*.css"):
            css, lean = file.read_text(), assets.lean_css(file.read_text())
            bare = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
            with self.subTest(file.name):
                self.assertNotIn("/*", lean)
                self.assertEqual(lean.count("{"), bare.count("{"))
                self.assertEqual(re.sub(r"\s|;(?=\s*})", "", lean), re.sub(r"\s|;(?=\s*})", "", bare))

    def test_a_stylesheets_fonts_have_versions_and_make_its_own(self):
        css = self.client.get(self.url("site/themes/wood/theme.css") if "url(" in (STATIC / "site/themes/wood/theme.css").read_text() else self.url("site/themes/glass/theme.css")).text
        fonts = re.findall(r'url\("(/assets/[^"]+)"\)', css)
        self.assertTrue(fonts)
        for font in fonts:
            with self.client.get(font) as response:
                self.assertEqual((response.status_code, response.headers["Cache-Control"][:6]), (200, "public"), font)
        with tempfile.TemporaryDirectory() as folder, self.app.test_request_context():
            self.app.static_folder = folder
            (Path(folder) / "a.css").write_text('@font-face { src: url("a.woff2"); }')
            (Path(folder) / "a.woff2").write_bytes(b"1")
            before = assets.address("a.css")
            (Path(folder) / "a.woff2").write_bytes(b"22")
            self.assertNotEqual(assets.address("a.css"), before)

    def test_a_source_newer_than_the_build_is_served_itself(self):
        with tempfile.TemporaryDirectory() as folder, self.app.test_request_context():
            for name in ("home/src", "home/vendor", "home/built", "site/themes", "site/works"):
                shutil.copytree(STATIC / name, Path(folder) / name)
            self.app.static_folder = folder
            self.assertIn("/home/built/main-", assets.address("home/src/main.js"))
            with (Path(folder) / "home/src/state.js").open("a") as file:
                file.write("\n// changed\n")
            g.pop("assets_built")            # another request
            self.assertRegex(assets.address("home/src/main.js"), r"/assets/home/src/main\.js\?v=")
            self.assertRegex(assets.address("site/themes/wood/scene.js"), r"/assets/site/themes/wood/scene\.js\?v=")


class FirstMomentTests(unittest.TestCase):
    """What is on the page before the scene is."""

    def setUp(self):
        self.client = create_app().test_client()

    def test_every_theme_opens_on_its_air(self):
        for theme in ["void", *(f.name for f in (STATIC / "site/themes").iterdir() if f.is_dir())]:
            with self.subTest(theme=theme):
                html = self.client.get(f"/?theme={theme}").text
                still = re.search(r'<picture class="still".*?</picture>', html, re.S)
                self.assertEqual(bool(still), theme != "minecraft")   # its sky is the hour's: no one picture is right
                if still:
                    files = re.findall(r'(?:src|srcset)="(/assets/site/stills/[^"]+)"', still.group(0))
                    self.assertEqual(len(files), 6)
                    for file in files:   # it goes ahead of the scene, so it may not hold that up
                        with self.client.get(file) as response:
                            self.assertEqual(response.status_code, 200, file)
                            self.assertLess(len(response.data), 32 * 1024, file)
        self.assertNotIn('class="still"', self.client.get("/?view=list").text)

    def test_a_theme_says_what_it_needs_before_it_is_chosen(self):
        for page in ("/", "/me"):
            html = self.client.get(page + "?theme=chalk").text
            ahead = re.findall(r'<a href="\?theme=(\w+)" data-ahead="([^"]+)"', html)
            self.assertTrue(ahead)
            self.assertNotIn("chalk", dict(ahead))      # it is the one that is worn
            for theme, files in ahead:
                worn = self.client.get(f"/?theme={theme}").text
                for file in files.split():
                    self.assertIn(f'"{file}"', worn, theme)   # the very address its own page asks for

    def test_a_theme_only_pointed_at_is_not_chosen(self):
        ahead = self.client.get("/?theme=wood", headers={"Sec-Purpose": "prefetch"})
        self.assertNotIn("Set-Cookie", ahead.headers)
        self.assertIn('data-theme="wood"', ahead.text)
        self.assertIn("keepalive: true", ahead.text)       # shown, it asks again, which keeps it
        self.assertIn("theme=worlds", self.client.head("/?theme=worlds").headers["Set-Cookie"])
        self.assertNotIn("keepalive: true", self.client.get("/?theme=worlds").text)

    def test_a_theme_with_a_face_of_its_own_asks_for_it_at_once(self):
        for theme in ("worlds", "chalk"):
            html = self.client.get(f"/me?theme={theme}").text
            font = re.search(r'<link rel="preload" href="([^"]+)" as="font"', html)
            self.assertEqual(bool(font), theme == "worlds")
            if font:
                sheet = re.search(r'href="(/assets/site/themes/worlds/theme\.css[^"]*)"', html).group(1)
                self.assertIn(f'url("{font.group(1)}")', self.client.get(sheet).text)


if __name__ == "__main__":
    unittest.main()
