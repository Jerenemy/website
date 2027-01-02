import json
import re
import shutil
import subprocess
import tempfile
import unittest
import time
from html.parser import HTMLParser
from pathlib import Path
from unittest import mock

from app import assets, create_app, design
from app.portfolio.store import KINDS, PortfolioStore

ROOT = Path(__file__).resolve().parents[1]
SHIPPED_PORTFOLIO = ROOT / "app" / "data" / "portfolio.seed.json"
HOME_STATIC = ROOT / "app" / "static" / "home"
SITE_STATIC = ROOT / "app" / "static" / "site"
FLINT = ROOT / "app" / "static" / "flint" / "flint.js"   # what draws the scene


class Page(HTMLParser):
    """The bits of a rendered page these tests read: rail anchors, the scene's JSON, forms."""

    def __init__(self):
        super().__init__()
        self.rail, self.links, self.forms, self.fields, self.scripts, self.preloads = [], [], [], [], [], []
        self.metas, self.properties, self.site_data, self.importmap = {}, {}, None, None
        self.head_scripts = []
        self._in_rail = self._in_links = False
        self._script = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "ol" and a.get("id") == "rail":
            self._in_rail = True
        elif tag == "ul" and a.get("id") == "links":
            self._in_links = True
        elif tag == "a" and self._in_rail and "data-index" in a:
            self.rail.append(a)
        elif tag == "a" and self._in_links:
            self.links.append(a)
        elif tag == "form":
            self.forms.append(a)
        elif tag in ("input", "textarea"):
            self.fields.append(a)
        elif tag == "meta" and "name" in a:
            self.metas[a["name"]] = a.get("content")
        elif tag == "meta" and "property" in a:
            self.properties[a["property"]] = a.get("content")
        elif tag == "link" and a.get("rel") == "modulepreload":
            self.preloads.append(a["href"])
        elif tag == "script":
            self.scripts.append(a)
            self._script = a

    def handle_endtag(self, tag):
        if tag == "ol":
            self._in_rail = False
        elif tag == "ul":
            self._in_links = False
        elif tag == "script":
            self._script = None

    def handle_data(self, data):
        if self._script is None:
            return
        if self._script.get("id") == "site-data":
            self.site_data = json.loads(data)
        elif self._script.get("type") == "importmap":
            self.importmap = json.loads(data)
        elif not self._script:
            self.head_scripts.append(data)


APP = create_app()


def plain(url: str) -> str:
    """A versioned asset's URL (app/design.py asset_url) without its version, as the file's place under static/."""
    return re.sub(r"\?v=[0-9a-f]{10}$", "", url).replace("/assets/", "/static/", 1)


def versioned(path: str) -> str:
    """The URL a page must give a file of static/: its path and the hash of what is served there (app/assets.py)."""
    with APP.test_request_context():
        return design.asset_url(path.removeprefix("/static/"))


def parse(html: str) -> Page:
    page = Page()
    page.feed(html)
    return page


class EditForm(HTMLParser):
    """The admin form's fields as a browser would submit them untouched (file inputs empty)."""

    def __init__(self):
        super().__init__()
        self.data, self._textarea, self._select = {}, None, None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "input" and a.get("name") and a.get("type") != "file":
            if a.get("type") != "checkbox":
                self.data[a["name"]] = a.get("value") or ""
            elif "checked" in a:
                self.data[a["name"]] = "on"
        elif tag == "textarea":
            self._textarea = a["name"]
            self.data[self._textarea] = ""
            self.set_cdata_mode("textarea")   # its content is text (the descriptions hold links)
        elif tag == "select":
            self._select = a["name"]
        elif tag == "option" and self._select and "selected" in a:
            self.data[self._select] = a.get("value") or ""

    def handle_endtag(self, tag):
        if tag == "textarea":
            self._textarea = None
            self.clear_cdata_mode()
        elif tag == "select":
            self._select = None

    def handle_data(self, data):
        if self._textarea:
            self.data[self._textarea] += data


class HomeTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.portfolio = Path(self.temp.name) / "portfolio.json"
        shutil.copy(SHIPPED_PORTFOLIO, self.portfolio)
        self.settings = Path(self.temp.name) / "site_settings.json"
        self.app = create_app()
        self.app.config.update(TESTING=True, SECRET_KEY="test-only",
                               PORTFOLIO_DATA_PATH=str(self.portfolio), SITE_SETTINGS_PATH=str(self.settings))
        self.client = self.app.test_client()

    def published(self):
        return PortfolioStore(str(self.portfolio)).list_items()

    def test_minecraft_settles_its_sky_before_first_paint(self):
        page = self.client.get("/?theme=minecraft").get_data(as_text=True)
        self.assertIn("themes/minecraft/head.js", page)
        self.assertLess(page.index("themes/minecraft/theme.css"), page.index("themes/minecraft/head.js"))
        self.assertNotIn("head.js", self.client.get("/?theme=chalk").get_data(as_text=True))

    def test_health_answers_ok_and_is_never_cached(self):
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json, {"status": "ok"})
        self.assertEqual(response.headers["Cache-Control"], "no-store")

    def test_home_renders_every_published_work_in_rail_order(self):
        response = self.client.get("/")
        self.assertEqual(response.status_code, 200)
        page = parse(response.text)
        works = self.published()
        self.assertGreaterEqual(len(works), 9)
        self.assertEqual([a["data-id"] for a in page.rail], [w["id"] for w in works])
        self.assertEqual([a["data-index"] for a in page.rail], [str(i) for i in range(len(works))])
        self.assertEqual([a["href"] for a in page.rail], [w["href"] for w in works])
        self.assertEqual(page.rail[0].get("aria-current"), "true")
        self.assertTrue(all("aria-current" not in a for a in page.rail[1:]))
        # The scene's data is valid JSON and names the same works, in the same order.
        self.assertIsNotNone(page.site_data)
        self.assertEqual([w["id"] for w in page.site_data["works"]], [w["id"] for w in works])
        for sent, item in zip(page.site_data["works"], works):
            self.assertEqual(sent, {k: item.get(k, "") for k in ("id", "title", "kind", "line", "href", "more_label", "more_href")})
            self.assertIn(sent["kind"], KINDS)
            self.assertTrue(sent["line"])
        self.assertEqual(page.site_data["person"]["name"], "Jeremy Zay")
        self.assertEqual([l["href"] for l in page.site_data["person"]["links"]],
                         ["/resume", "/blog", "https://github.com/Jerenemy", "https://www.linkedin.com/in/jeremy-zay/", "/contact"])
        self.assertEqual([a["href"] for a in page.links], [l["href"] for l in page.site_data["person"]["links"]])

    def test_the_links_are_icons_that_say_their_names(self):
        html = self.client.get("/").text
        nav = html.split('id="links-nav"')[1].split("</nav>")[0]
        for name in ("Résumé", "Writing", "GitHub", "LinkedIn", "Contact"):
            self.assertRegex(nav, rf'<a [^>]*aria-label="{name}"><svg [^>]*aria-hidden="true"><path[^<]*/></svg><span class="tip" aria-hidden="true">{name}</span></a>')
        self.assertNotIn("M3 8h10M9 4l4 4-4 4", nav)   # the icon of a link that has none of its own
        # The themes are behind a button here, and stand in the foot of every other page.
        self.assertRegex(html, r'<button [^>]*id="themes-button"[^>]*aria-expanded="false" aria-controls="themes-list"')
        self.assertNotIn("themes-button", self.client.get("/contact").text)

    def test_home_markup_is_the_contract_the_scene_adopts(self):
        html = self.client.get("/").text
        page = parse(html)
        self.assertIn("<title>Jeremy Zay</title>", html)
        self.assertIn('<span class="k">About</span><span class="t">Me</span>', html)
        self.assertIn('<span class="sr">Me, About, </span><span class="line">My bio</span>', html)
        self.assertIn(f'<span class="no">01 / {len(self.published()):02d}</span><span class="title">Me</span>', html)
        self.assertIn('aria-label="Jeremy Zay, home"', html)
        for element_id in ("stage", "masthead", "rail", "caption", "head", "cap-a", "cap-b", "detail", "cap-kind",
                           "cap-line", "cap-open", "announce", "cap-hint", "links", "leader", "dock", "tag", "tag-title"):
            self.assertIn(f'id="{element_id}"', html, element_id)
        self.assertIn({"type": "module", "id": "scene", "src": versioned("/static/home/src/main.js")}, page.scripts)
        # The scene is built (tests/test_assets.py): a few files, all preloaded, the theme's scene module last.
        self.assertIsNone(page.importmap)
        with self.app.test_request_context():
            names = assets.built()["preload"]["scene"]
        self.assertEqual(page.preloads, [f"/assets/home/built/{name}" for name in names] + [versioned("/static/site/themes/chalk/scene.js")])

    def test_home_serves_the_sources_when_they_are_newer_than_the_build(self):
        with mock.patch.object(assets, "built", return_value=None):
            page = parse(self.client.get("/").text)
            flint = versioned("/static/flint/flint.js")
            self.assertEqual(page.importmap["imports"]["flint"], flint)
            self.assertIn({"type": "module", "id": "scene", "src": versioned("/static/home/src/main.js")}, page.scripts)
            # Every module is preloaded (the renderer, then main.js first), except the test hook probe.js and
            # gallery.js, which waits for a visitor who goes for the themes;
            # the theme's scene module, when it has one, last.
            modules = sorted(p.name for p in (HOME_STATIC / "src").glob("*.js") if p.name not in ("probe.js", "gallery.js", "blocks.js"))
            self.assertEqual(page.preloads[:2], [flint, versioned("/static/home/src/main.js")])
            own = [plain(href) for href in page.preloads[1:] if href.startswith("/assets/home/src/")]
            self.assertEqual(sorted(own), [f"/static/home/src/{m}" for m in modules])
            self.assertTrue(all(href.startswith("/assets/site/themes/") for href in page.preloads[1 + len(own):]))
            self.assertFalse(any("probe.js" in href for href in page.preloads))
            # No page may run a module from another deploy: every import, preload and script carries the hash of the
            # file, through the import map for the modules' own imports.
            for module in (HOME_STATIC / "src").glob("*.js"):
                self.assertEqual(page.importmap["imports"][f"/assets/home/src/{module.name}"], versioned(f"/static/home/src/{module.name}"))
            for href in page.preloads:
                self.assertEqual(href, versioned(plain(href)))
                self.assertEqual(self.client.get(href).status_code, 200)

    def test_home_page_is_the_new_one(self):
        html = self.client.get("/").text
        # No HTML comment reaches the visitor (the template's notes are Jinja comments).
        self.assertNotIn("<!--", html)
        self.assertIn(f'href="{versioned("/static/home/styles.css")}"', html)
        # The old homepage is gone from it.
        for old in ("ambient-fluid", "glightbox", "webgl-fluid", "site-header", "project-card"):
            self.assertNotIn(old, html)

    def test_me_page_is_the_first_work_and_links_its_story(self):
        html = self.client.get("/me").text
        self.assertIn("<title>Jeremy Zay · Software engineer and machine learning researcher</title>", html)
        self.assertIn('href="/me/story"', html)

    def test_me_page_is_whole_without_a_script(self):
        """The name, the photo, the print and the lists are in the page itself; the scripts only set the drawings moving."""
        html = self.client.get("/me").text
        self.assertEqual(re.sub(r"<[^>]+>", "", re.search(r"<h1[^>]*>(.*?)</h1>", html, re.S)[1]), "Jeremy Zay")
        self.assertEqual(len(re.findall(r"<h1", html)), 1)
        wide, phone = (re.search(rf'<div class="print__sheet print__{name}"><svg.*?</svg>', html, re.S)[0] for name in ("wide", "phone"))
        self.assertEqual((wide.count("M"), phone.count("M")), (26 * 9, 9 * 10))
        for sheet, size in ((wide, (26, 9)), (phone, (9, 10))):   # two paths, not hundreds of shapes: Safari paints them as it scrolls
            self.assertEqual(sheet.count("<path"), 2)
            self.assertEqual(tuple(int(n) for n in re.findall(r'data-(?:cols|rows)="(\d+)"', sheet)), size)
        for url in re.findall(r'(?:data-model-code|data-weights|src)="(/(?:static|assets)/[^"]+)"', html) + re.findall(r'(/assets/img/me-\d+\.webp\?v=\w+)', html):
            with self.client.get(url) as response:
                self.assertEqual(response.status_code, 200, url)
        still = re.search(r'<div class="run__field">(.*?)</div>', html, re.S)[1]   # silk.js starts from it
        self.assertEqual(still.count("<polygon"), 51)
        for fact in ("Agentic engineering", "Six apps on the App Store", "Triple major", "honors senior thesis", "SCIC tutor", "Program Analysis", "University of Hamburg"):
            self.assertIn(fact, html)

    def test_me_story_shows_its_photos(self):
        html = self.client.get("/me/story").text
        self.assertIn("<title>Background · Jeremy Zay</title>", html)
        for photo in ("me.jpeg", "me-little.jpeg", "me-drawing.jpeg"):
            self.assertIn(f'src="/static/img/{photo}"', html)
            self.assertTrue((ROOT / "app" / "static" / "img" / photo).is_file(), photo)
        self.assertIn("Enjoy this calm, non-technical alcove of my website.", html)

    def test_meta_description_is_home_description_without_html(self):
        self.settings.write_text(json.dumps({"home_description": "I study <a href='/x'>p53</a> &amp; diffusion."}))
        page = parse(self.client.get("/").text)
        self.assertEqual(page.metas["description"], "I study p53 & diffusion.")

    def test_head_script_guards_the_scene_and_old_links(self):
        page = parse(self.client.get("/").text)
        head = "\n".join(page.head_scripts)
        # An old /#contact link goes to the contact page.
        self.assertIn("location.hash === '#contact'", head)
        self.assertIn('location.replace("/contact")', head)
        # The scene's layout is taken only where import maps work. An error of the scene's own files,
        # and no other, loads the page afresh once; only then is the list the page.
        self.assertIn("supports('importmap')", head)
        self.assertIn("addEventListener('error'", head)
        self.assertIn("window.__retry = function", head)
        self.assertIn("if (own) window.__retry()", head)

    def test_the_list_can_be_chosen_and_is_kept(self):
        """The switch between the scene and the list: ?view= asks for one and a cookie keeps it."""
        def pressed(html):
            return dict(re.findall(r'<button type="button" data-view="(3d|list)" aria-pressed="(true|false)"[ >]', html))

        first = self.client.get("/")
        self.assertEqual(pressed(first.text), {"3d": "true", "list": "false"})
        self.assertNotIn("Set-Cookie", first.headers)
        self.assertIn('role="group" aria-label="View"', first.text)
        chosen = self.client.get("/?view=list")
        self.assertIn("view=list", chosen.headers["Set-Cookie"])
        self.assertNotIn("HttpOnly", chosen.headers["Set-Cookie"])   # view.js writes the same cookie
        # Without asking again the list is still the page, and none of the scene is fetched for it.
        later = self.client.get("/?theme=jelly")
        page = parse(later.text)
        self.assertEqual(pressed(later.text), {"3d": "false", "list": "true"})
        self.assertIn("/view-", page.preloads[0])
        self.assertFalse([href for href in page.preloads if "flint" in href or "main" in href])
        self.assertEqual([a["data-id"] for a in page.rail], [w["id"] for w in self.published()])
        # An unknown view is ignored; the scene can be asked for again.
        self.assertNotIn("Set-Cookie", self.client.get("/?view=grid").headers)
        self.assertEqual(pressed(self.client.get("/?view=grid").text)["list"], "true")
        self.client.get("/?view=3d")
        self.assertEqual(pressed(self.client.get("/").text), {"3d": "true", "list": "false"})

    def test_the_switch_shows_only_with_two_views_to_switch_between(self):
        page = parse(self.client.get("/").text)
        self.assertIn("root.classList.add('two-views')", "\n".join(page.head_scripts))
        css = (SITE_STATIC / "home-list.css").read_text()
        self.assertIn(".view { display: none; }", css)
        self.assertIn("html.two-views .view {", css)
        # The scene's modules are imported only when the scene is opened: main.js itself imports nothing.
        self.assertNotRegex((HOME_STATIC / "src" / "main.js").read_text(), r"(?m)^import ")

    def test_every_module_is_served_under_its_contents_version(self):
        for href in parse(self.client.get("/").text).preloads:
            self.assertEqual(self.client.get(href).status_code, 200, href)
        name = "site/field/polydiff.js"   # me.js and silk.js import it
        self.assertEqual(parse(self.client.get("/me").text).importmap["imports"][f"/assets/{name}"], versioned(f"/static/{name}"))

    def test_asset_version_follows_the_content(self):
        with tempfile.TemporaryDirectory() as folder, self.app.test_request_context():
            self.app.static_folder = folder
            file = Path(folder) / "x.js"
            file.write_text("1")
            before = design.asset_url("x.js")
            file.write_text("12")
            self.assertNotEqual(design.asset_url("x.js"), before)
            self.assertEqual(design.asset_url("missing.js"), "/static/missing.js")

    def test_only_this_sites_pages_are_prefetched(self):
        for path in ("/", "/contact"):
            html = self.client.get(path).text
            rules = json.loads(re.search(r'<script type="speculationrules">(.*?)</script>', html).group(1))
            paths = rules["prefetch"][0]["where"]["href_matches"]
            self.assertTrue({"/", "/me", "/blog", "/contact"} <= set(paths))
            self.assertFalse([p for p in paths if not p.startswith("/") or p.startswith(("//", "/static", "/resume", "/admin"))])

    def test_link_previews_show_the_homepage(self):
        for path in ("/", "/contact"):
            with self.subTest(path=path):
                page = parse(self.client.get(path + "?n=3").text)
                self.assertEqual(page.properties["og:image"], "http://localhost/static/img/brand/share.jpg")
                self.assertEqual((page.properties["og:image:width"], page.properties["og:image:height"]), ("1200", "630"))
                self.assertNotIn("fluid", page.properties["og:image:alt"])
                self.assertEqual(page.metas["twitter:card"], "summary_large_image")
                self.assertEqual(page.properties["og:url"], "https://jeremyzay.com" + path)   # no query string
        from PIL import Image
        with Image.open(ROOT / "app" / "static" / "img" / "brand" / "share.jpg") as image:
            self.assertEqual((image.format, image.size), ("JPEG", (1200, 630)))

    def test_the_mark_is_at_its_usual_addresses(self):
        for path, kind in (("/favicon.ico", "image/"), ("/apple-touch-icon.png", "image/png")):
            with self.subTest(path=path), self.client.get(path) as response:
                self.assertEqual(response.status_code, 200)
                self.assertTrue(response.mimetype.startswith(kind))

    def test_unpublished_and_legacy_items(self):
        data = json.loads(self.portfolio.read_text())
        data["items"][1]["is_published"] = False
        # Saved before kind/line/href existed: the image is its destination, as on the old cards.
        for key in ("kind", "line", "href"):
            data["items"][0].pop(key)
        # Nowhere to go at all: left off the loop rather than linked to nothing.
        data["items"][2].update(href="", image_full="")
        self.portfolio.write_text(json.dumps(data))
        page = parse(self.client.get("/").text)
        ids = [a["data-id"] for a in page.rail]
        self.assertNotIn(data["items"][1]["id"], ids)
        self.assertNotIn(data["items"][2]["id"], ids)
        published = [i for i in json.loads(SHIPPED_PORTFOLIO.read_text())["items"] if i["is_published"]]
        self.assertEqual(len(ids), len([i for i in published if i["id"] not in (data["items"][1]["id"], data["items"][2]["id"])]))
        self.assertEqual(page.rail[0]["href"], "/static/" + data["items"][0]["image_full"])
        self.assertEqual(page.site_data["works"][0]["kind"], "")
        self.assertEqual([w["id"] for w in page.site_data["works"]], ids)

    def test_every_local_href_resolves(self):
        adapter = self.app.url_map.bind("localhost")
        slugs = {p.stem for p in Path(self.app.config["BLOG_POSTS_DIR"]).glob("*.md")}
        hrefs = [w["href"] for w in self.published()] + [w["more_href"] for w in self.published() if w.get("more_href")] + ["/resume", "/blog", "/contact"]
        for href in hrefs:
            if href.startswith("https://") or href == "/cue":   # /cue: Cue, proxied by nginx to its own server
                continue
            with self.subTest(href=href):
                endpoint, args = adapter.match(href)
                if endpoint == "public.blog_post":
                    self.assertIn(args["slug"], slugs)
                if not href.startswith("/ear/"):   # /ear/ is its own service behind nginx
                    response = self.client.get(href)
                    response.close()
                    self.assertEqual(response.status_code, 200)

    def test_the_pages_research_replaced_lead_to_their_parts_of_it(self):
        html = self.client.get("/research").text
        for path, part in (("/posters", "posters"), ("/posters/", "posters"), ("/blog/polydiff", "polydiff")):
            response = self.client.get(path)
            self.assertEqual((response.status_code, response.location), (301, f"/research#{part}"), path)
            self.assertIn(f'id="{part}"', html)

    def test_research_page_reads_whole_without_scripts(self):
        """The two moving drawings replace stills and a film strip that are in the page itself."""
        html = self.client.get("/research").text
        for state in ("healthy", "mutant", "molecule"):
            self.assertIn(f'src="{versioned(f"/static/site/research/pocket-{state}.webp")}"', html)
        self.assertRegex(html, r'class="tile__film"[^>]*>\s*<g><polygon')

    def test_the_apps_page_shows_every_app_with_its_pictures(self):
        from app.blueprints.public.apps import APPS, in_testing, on_store
        html = self.client.get("/apps").text
        for name in ("Sonar", "Blink", "Thaw", "Dew"):
            self.assertIn(f'app__name">{name}<', html)
        self.assertLess(html.index('id="store"'), html.index('id="testing"'))
        self.assertGreater(html.index('data-id="dew"'), html.index('id="testing"'))   # Dew is on TestFlight
        self.assertEqual(len(on_store()) + len(in_testing()), len(APPS))
        words = {6: "Six", 7: "Seven", 8: "Eight", 9: "Nine"}[len(on_store())]
        self.assertIn(f"{words} apps on the App Store", self.client.get("/me").text)
        for app in on_store() + in_testing():
            self.assertIn(f'href="{app["href"]}"', html)
            if app["href"].startswith("/"):
                self.assertEqual(self.client.get(app["href"]).status_code, 200, app["href"])
        for src in re.findall(r'(?:src|data-icon|data-relief|data-three)="(/(?:static|assets)/[^"]+)"', html):
            with self.client.get(src) as response:
                self.assertEqual(response.status_code, 200, src)

    def test_side_projects_gathers_them_and_each_leads_back(self):
        html = self.client.get("/side-projects").text
        for href in ("https://karchive.dad", "/eqoscan", "/ear/", "/game", "/game/play"):
            self.assertIn(f'href="{href}"', html)
        self.assertNotIn('href="/ear/"', self.client.get("/research").text)
        for path, holder in (("/eqoscan", "/side-projects"), ("/zaychess", "/apps"), ("/skylight", "/apps")):
            self.assertIn(f'class="pager__prev" href="{holder}"', self.client.get(path).text, path)

    def test_a_post_shows_its_picture_in_the_list_and_leads_on_at_its_end(self):
        """The front matter's `image` and `about`: real files and pages, as are the pictures in the text."""
        listed = self.client.get("/blog").text
        self.assertIn('alt="A pawn being dragged on the Zaychess board', listed)
        post = self.client.get("/blog/zaychess").text
        self.assertRegex(post, r'post__end">\s*<a class="open" href="/zaychess"')
        pictures = re.findall(r'<img[^>]* src="([^"]+)"', listed + post)
        self.assertGreaterEqual(len(pictures), 4)
        for src in pictures:
            with self.client.get(src) as response:
                self.assertEqual(response.status_code, 200, src)

    def test_research_page_shows_every_poster(self):
        """Both posters are on the one page, newest first, each with its PDF."""
        for path in ("/research", "/research/"):
            self.assertEqual(self.client.get(path).status_code, 200, path)
        html = self.client.get("/research").text
        self.assertLess(html.index('id="diffusion"'), html.index('id="reinforcement-learning"'))
        for pdf in ("/poster-diffusion-2025", "/poster-rl-2024"):
            self.assertIn(f'href="{pdf}"', html)
            self.assertEqual(self.client.get(pdf).status_code, 200, pdf)
        for poster in ("diffusion", "reinforcement-learning"):
            self.assertIn(f'src="{versioned(f"/static/site/research/poster-{poster}.webp")}"', html)
            self.assertIn(versioned(f"/static/site/research/poster-{poster}-800.webp") + " 800w", html)   # a phone's

    def test_contact_page_renders_the_form(self):
        for path in ("/contact", "/contact/"):
            response = self.client.get(path)
            self.assertEqual(response.status_code, 200, path)
        page = parse(response.text)
        self.assertEqual([{k: f.get(k) for k in ("id", "method", "action")} for f in page.forms],
                         [{"id": "contact-form", "method": "post", "action": "/api/contact"}])
        self.assertEqual([(f.get("name"), "required" in f) for f in page.fields],
                         [("message", True), ("name", True), ("email", True), ("website", False), ("t", False)])
        # A phone's own keyboard moves from the name to the email, and sends from there.
        self.assertEqual({f["name"]: f["enterkeyhint"] for f in page.fields if f.get("enterkeyhint")}, {"name": "next", "email": "send"})
        self.assertIn({"src": versioned("/static/js/contact.js"), "defer": None}, page.scripts)
        self.assertIn('id="contact-status"', response.text)
        # The contact page is built on the design system (templates/layout.html), like every page.
        self.assertIn(f'href="{versioned("/static/site/tokens.css")}"', response.text)
        self.assertIn(f'href="{versioned("/static/site/site.css")}"', response.text)
        self.assertNotIn("<canvas", response.text)
        self.assertIn('href="/contact" rel="noopener" aria-label="Contact" aria-current="page"', response.text)
        self.assertNotIn("<!--", response.text)

    def test_contact_form_works_without_javascript(self):
        from unittest import mock
        self.app.config.update(MAIL_SERVER="127.0.0.1", MAIL_USERNAME="qa@localhost", MAIL_DEFAULT_SENDER="qa@localhost")
        from app.blueprints.api import routes
        def token(age):
            with self.app.test_request_context(), mock.patch.object(routes.time, "time", return_value=time.time() - age):
                return routes.contact_token()
        fields = {"name": "Ada", "email": "ada@example.com", "message": "Hello", "t": token(10)}
        with mock.patch("app.blueprints.api.routes.mail.send") as send:
            # The browser posts the form itself: the answer is the contact page, with the outcome.
            response = self.client.post("/api/contact", data=fields)
            self.assertEqual((response.status_code, response.headers["Location"]), (303, "/contact?status=sent"))
            self.assertEqual(send.call_count, 1)
            self.assertIn("From: Ada <ada@example.com>", send.call_args[0][0].body)
            page = self.client.get("/contact?status=sent").text
            self.assertIn('aria-live="polite">Message sent. Thanks!</p>', page)
            response = self.client.post("/api/contact", data={**fields, "message": ""})
            self.assertEqual((response.status_code, response.headers["Location"]), (303, "/contact?status=missing"))
            # A bot fills the hidden field: told it went, nothing is sent.
            response = self.client.post("/api/contact", data={**fields, "website": "http://spam.example"})
            self.assertEqual((response.status_code, response.headers["Location"]), (303, "/contact?status=sent"))
            self.assertEqual(send.call_count, 1)
            # So is a script that never loaded the page, a bot that fills it in at once, a replayed
            # token, and a name of random letters.
            for spam in ({**fields, "t": ""}, {**fields, "t": token(10) + "x"}, {**fields, "t": token(1)},
                         {**fields, "t": token(2 * 24 * 60 * 60)}, {**fields, "name": "RXfFZcgFTYqq"},
                         {**fields, "message": "vKpQmZtRwLyB"}):
                with self.subTest(spam=spam), self.assertLogs(self.app.logger, "INFO"):
                    response = self.client.post("/api/contact", data=spam)
                self.assertEqual(response.headers["Location"], "/contact?status=sent")
            self.assertEqual(send.call_count, 1)
            for name in ("McDonald", "DeAndre", "Jean-Luc O'Neil", "ALEXANDRA", "maximilian"):
                self.assertFalse(routes._is_random_letters(name), name)
            # The JSON API (static/js/contact.js and the other pages) answers as before.
            response = self.client.post("/api/contact", json={**fields, "website": ""})
            self.assertEqual((response.status_code, response.get_json()), (200, {"ok": True}))
            response = self.client.post("/api/contact", json={"name": "Ada"})
            self.assertEqual((response.status_code, response.get_json()), (400, {"error": "Missing fields"}))
            self.assertEqual(send.call_count, 2)
            send.side_effect = RuntimeError("smtp down")
            with self.assertLogs(self.app.logger, "ERROR"):
                response = self.client.post("/api/contact", data=fields)
            self.assertEqual(response.headers["Location"], "/contact?status=failed")
            self.assertIn("Failed to send message", self.client.get(response.headers["Location"]).text)
        self.assertEqual(self.client.get("/contact?status=<b>").text.count("<b>"), 0)


class GlyphTests(unittest.TestCase):
    """Each work's mark (static/home/src/glyphs.js) hangs on its id, never on its place."""

    def test_every_shipped_work_has_a_drawn_glyph(self):
        source = (HOME_STATIC / "src" / "glyphs.js").read_text()
        table = source[source.index("export const GLYPHS = {"):source.index("\n};")]
        drawn = set(re.findall(r"^  '?([\w-]+)'?: \{ strokes:", table, re.M))
        ids = {item["id"] for item in json.loads(SHIPPED_PORTFOLIO.read_text())["items"]}
        self.assertEqual(ids - drawn, set())

    @unittest.skipUnless(shutil.which("node"), "node checks the drawings")
    def test_the_glyphs_keep_their_rules(self):
        run = subprocess.run(["node", str(ROOT / "design/homepage-demo/tools/check-glyphs.mjs")], capture_output=True, text=True)
        self.assertEqual(run.returncode, 0, run.stderr)


class StoreTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.path = Path(self.temp.name) / "portfolio.json"

    def test_legacy_item_without_new_fields_loads(self):
        self.path.write_text(json.dumps({"items": [{
            "id": "old", "title": "Old", "short_desc": "s", "long_desc": "l", "image_full": "img/a.png",
            "image_thumb": "img/a.png", "image_alt": "a", "sort_order": 0, "is_published": True,
        }, {"id": "odd", "title": "Odd", "kind": "Sculpture", "sort_order": 1}]}))
        store = PortfolioStore(str(self.path))
        old, odd = store.list_items()
        self.assertEqual((old["kind"], old["line"], old["href"]), ("", "", ""))
        self.assertEqual(old["short_desc"], "s")
        self.assertEqual(odd["kind"], "")   # unknown kinds are not passed on
        updated = store.update_item("old", {"title": "Old"})
        self.assertEqual((updated["kind"], updated["line"], updated["href"]), ("", "", ""))

    def test_create_gives_a_readable_unique_id(self):
        store = PortfolioStore(str(self.path))
        first = store.create_item({"title": "Curve Explorer", "kind": "engineering", "line": "l", "href": "/x"})
        second = store.create_item({"title": "Curve Explorer!", "kind": "nonsense"})
        third = store.create_item({"title": "???"})
        self.assertEqual(first["id"], "curve-explorer")
        self.assertEqual(second["id"], "curve-explorer-2")
        self.assertEqual(second["kind"], "")
        self.assertRegex(third["id"], r"^[0-9a-f]{32}$")
        self.assertEqual((first["kind"], first["line"], first["href"]), ("engineering", "l", "/x"))


    def test_ranks_stay_unique_when_reordered(self):
        store = PortfolioStore(str(self.path))
        for title in ("A", "B", "C", "D"):
            store.create_item({"title": title})
        ranks = lambda: [(item["id"], item["sort_order"]) for item in store.list_items(include_unpublished=True)]
        self.assertEqual(ranks(), [("a", 0), ("b", 1), ("c", 2), ("d", 3)])
        store.update_item("d", {"sort_order": 1})        # moving up shifts the ones it passes down
        self.assertEqual(ranks(), [("a", 0), ("d", 1), ("b", 2), ("c", 3)])
        store.update_item("a", {"sort_order": 2})        # moving down shifts them up
        self.assertEqual(ranks(), [("d", 0), ("b", 1), ("a", 2), ("c", 3)])
        store.update_item("c", {"sort_order": 99})       # past the end clamps to last
        self.assertEqual(ranks(), [("d", 0), ("b", 1), ("a", 2), ("c", 3)])
        store.create_item({"title": "E", "sort_order": 0})
        self.assertEqual(ranks(), [("e", 0), ("d", 1), ("b", 2), ("a", 3), ("c", 4)])
        store.delete_item("b")
        self.assertEqual(ranks(), [("e", 0), ("d", 1), ("a", 2), ("c", 3)])
        store.update_item("a", {"title": "A2"})           # no rank given: order untouched
        self.assertEqual(ranks(), [("e", 0), ("d", 1), ("a", 2), ("c", 3)])


    def test_a_missing_live_file_starts_as_the_seed(self):
        seed = Path(self.temp.name) / "seed.json"
        seed.write_text(json.dumps({"items": [{"id": "a", "title": "A", "sort_order": 0, "is_published": True}]}))
        store = PortfolioStore(str(self.path), str(seed))
        self.assertEqual([item["id"] for item in store.list_items()], ["a"])
        store.update_item("a", {"title": "Edited"})                 # the live file is now its own
        self.assertEqual(json.loads(seed.read_text())["items"][0]["title"], "A")

    def test_portfolio_copy_brings_words_and_nothing_else(self):
        seed = Path(self.temp.name) / "seed.json"
        live_items = [{"id": "a", "title": "A", "line": "old", "short_desc": "old", "sort_order": 1, "is_published": False},
                      {"id": "b", "title": "B", "line": "keep", "sort_order": 0, "is_published": True}]
        self.path.write_text(json.dumps({"items": live_items}))
        seed.write_text(json.dumps({"items": [
            {"id": "a", "title": "A", "line": "new", "short_desc": "new", "sort_order": 0, "is_published": True},
            {"id": "z", "title": "Only in the seed", "sort_order": 2},
        ]}))
        store = PortfolioStore(str(self.path), str(seed))
        self.assertEqual(store.import_copy(str(seed), dry_run=True), [("a", "line"), ("a", "short_desc")])
        self.assertEqual(json.loads(self.path.read_text())["items"], live_items)   # a dry run writes nothing
        app = create_app()
        app.config.update(PORTFOLIO_DATA_PATH=str(self.path), PORTFOLIO_SEED_PATH=str(seed))
        result = app.test_cli_runner().invoke(args=["portfolio-copy"])
        self.assertIn("2 field(s) updated.", result.output)
        a, b = json.loads(self.path.read_text())["items"]
        self.assertEqual((a["line"], a["short_desc"]), ("new", "new"))
        self.assertEqual((a["sort_order"], a["is_published"]), (1, False))       # the admin's order and publishing stay
        self.assertEqual(b["line"], "keep")
        self.assertEqual(len(json.loads(self.path.read_text())["items"]), 2)     # seed-only items are not added

    def test_shipped_data_is_the_seed_alone(self):
        tracked = subprocess.run(["git", "ls-files", "app/data", "app/static/css"], cwd=ROOT,
                                 capture_output=True, text=True, check=True).stdout.split()
        self.assertIn("app/data/portfolio.seed.json", tracked)
        self.assertNotIn("app/data/portfolio.json", tracked)                     # the server's own, never pulled over
        self.assertNotIn("app/static/css/theme.css", tracked)


class AdminTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.portfolio = Path(self.temp.name) / "portfolio.json"
        shutil.copy(SHIPPED_PORTFOLIO, self.portfolio)
        self.app = create_app()
        self.app.config.update(TESTING=True, SECRET_KEY="test-only", PORTFOLIO_DATA_PATH=str(self.portfolio),
                               SITE_SETTINGS_PATH=str(Path(self.temp.name) / "site_settings.json"),
                               UPLOADS_DIR=str(Path(self.temp.name) / "uploads"),
                               UPLOADS_THUMBS_DIR=str(Path(self.temp.name) / "uploads" / "thumbs"))
        self.client = self.app.test_client()
        with self.client.session_transaction() as session:
            session["admin_authenticated"] = True
            session["csrf_token"] = "token"
        self.store = PortfolioStore(str(self.portfolio))

    def post(self, path, **fields):
        form = {"csrf_token": "token", "title": "Tribar", "kind": "engineering",
                "line": "  A Penrose tribar  you can walk ", "href": "/blog/tribar", "sort_order": "",
                "is_published": "on", "auto_thumbnail": "on"}
        form.update(fields)
        return self.client.post(path, data=form)

    def test_settings_choose_the_default_theme_and_the_order(self):
        html = self.client.get("/admin/settings").text
        self.assertIn('name="theme_default" value="chalk" checked', html)
        form = {"csrf_token": "token", "home_description": "Hello.", "theme_default": "wood",
                "theme_order_void": "3", "theme_order_chalk": "2", "theme_order_wood": "1", "theme_order_minecraft": "x"}
        self.assertEqual(self.client.post("/admin/settings", data=form).status_code, 302)
        saved = json.loads(Path(self.app.config["SITE_SETTINGS_PATH"]).read_text())
        self.assertEqual(saved["theme_default"], "wood")
        # (Only the themes the form named: one it did not name keeps its place, which may be between them.)
        self.assertEqual([name for name in saved["theme_order"] if name in ("wood", "chalk", "void")], ["wood", "chalk", "void"])
        self.assertEqual(saved["theme_shelf"], [])            # none ticked: the site's own few
        form["theme_shelf"] = ["void", "chalk", "../tokens"]
        self.client.post("/admin/settings", data=form)
        self.assertEqual(json.loads(Path(self.app.config["SITE_SETTINGS_PATH"]).read_text())["theme_shelf"], ["chalk", "void"])
        html = self.client.get("/admin/settings").text
        self.assertIn('name="theme_shelf" value="chalk" checked', html)
        self.assertNotIn('name="theme_shelf" value="wood" checked', html)
        self.assertIn('data-theme="wood"', self.client.get("/").text)
        form["theme_default"] = "../tokens"
        self.client.post("/admin/settings", data=form)
        self.assertEqual(json.loads(Path(self.app.config["SITE_SETTINGS_PATH"]).read_text())["theme_default"], "wood")

    def test_form_offers_the_new_fields(self):
        html = self.client.get("/admin/portfolio/new").text
        for kind in KINDS:
            self.assertIn(f'<option value="{kind}">', html)
        self.assertIn('name="line"', html)
        self.assertIn('name="href"', html)
        html = self.client.get("/admin/portfolio/zaychess/edit").text
        self.assertIn('<option value="product" selected>', html)
        self.assertIn('value="Chess with a modern-retro feel"', html)
        self.assertIn('value="/zaychess"', html)

    def test_create_and_update_persist_kind_line_href(self):
        response = self.post("/admin/portfolio/new")
        self.assertEqual(response.status_code, 302)
        item = self.store.get_item("tribar")
        self.assertIsNotNone(item)
        self.assertEqual((item["kind"], item["line"], item["href"]), ("engineering", "A Penrose tribar you can walk", "/blog/tribar"))
        self.assertEqual(item["image_full"], "")
        # The homepage picks the eleventh work up with no code change.
        page = parse(self.client.get("/").text)
        self.assertEqual(len(page.rail), len(PortfolioStore(str(SHIPPED_PORTFOLIO)).list_items()) + 1)
        self.assertEqual(page.rail[-1]["data-id"], "tribar")
        self.assertEqual(page.site_data["works"][-1]["line"], "A Penrose tribar you can walk")

        response = self.post("/admin/portfolio/tribar/edit", kind="play", line="Still a tribar", href="https://example.com/tribar")
        self.assertEqual(response.status_code, 302)
        item = self.store.get_item("tribar")
        self.assertEqual((item["kind"], item["line"], item["href"]), ("play", "Still a tribar", "https://example.com/tribar"))

    def test_second_link_saves_and_shows_beside_open(self):
        response = self.post("/admin/portfolio/new", more_label="Reviews", more_href="/scic/reviews")
        self.assertEqual(response.status_code, 302)
        item = self.store.get_item("tribar")
        self.assertEqual((item["more_label"], item["more_href"]), ("Reviews", "/scic/reviews"))
        page = parse(self.client.get("/").text)
        sent = page.site_data["works"][-1]
        self.assertEqual((sent["more_label"], sent["more_href"]), ("Reviews", "/scic/reviews"))
        self.assertIn('id="cap-more"', self.client.get("/").text)
        # Clearing both takes it away again.
        self.post("/admin/portfolio/tribar/edit", more_label="", more_href="")
        self.assertEqual(self.store.get_item("tribar")["more_href"], "")

    def test_invalid_kind_line_and_href_are_rejected(self):
        before = self.portfolio.read_text()
        cases = [
            {"kind": "sculpture"}, {"kind": ""}, {"line": ""}, {"line": "x" * 73}, {"line": "<b>bold</b>"},
            {"href": ""}, {"href": "blog/tribar"}, {"href": "//evil.example"}, {"href": "javascript:alert(1)"},
            {"href": "/a b"}, {"href": "ftp://example.com"}, {"title": ""}, {"title": "x" * 25},
            {"more_label": "Reviews"}, {"more_href": "/scic/reviews"}, {"more_label": "x" * 17, "more_href": "/x"},
            {"more_label": "Reviews", "more_href": "javascript:alert(1)"},
        ]
        for fields in cases:
            with self.subTest(fields=fields):
                response = self.post("/admin/portfolio/new", **fields)
                self.assertEqual(response.status_code, 200)
                self.assertIn("admin-form", response.text)
                self.assertEqual(self.portfolio.read_text(), before)
                response = self.post("/admin/portfolio/zaychess/edit", **fields)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(self.portfolio.read_text(), before)

    def test_every_shipped_item_saves_unchanged_through_the_edit_form(self):
        # What an admin sends by opening an item and pressing Save: each shipped work must pass
        # validation as it stands (KArchive's image is an SVG already in /static).
        for item in self.store.list_items(include_unpublished=True):
            with self.subTest(item=item["id"]):
                form = EditForm()
                form.feed(self.client.get(f"/admin/portfolio/{item['id']}/edit").text)
                response = self.client.post(f"/admin/portfolio/{item['id']}/edit", data=form.data)
                self.assertEqual(response.status_code, 302, response.text[:400] if response.status_code != 302 else "")
                saved = self.store.get_item(item["id"])
                for key in ("title", "kind", "line", "href", "more_label", "more_href", "short_desc", "long_desc", "image_full", "image_thumb",
                            "image_alt", "sort_order", "is_published"):
                    self.assertEqual(saved[key], item[key], key)

    def test_title_is_at_most_24_characters(self):
        html = self.client.get("/admin/portfolio/new").text
        self.assertIn('id="title" name="title" value="" maxlength="24" required', html)
        response = self.post("/admin/portfolio/new", title="Twenty-four characters!!")
        self.assertEqual(response.status_code, 302)
        response = self.post("/admin/portfolio/new", title="Twenty-five characters!!!")
        self.assertEqual(response.status_code, 200)
        self.assertIn("Title must be at most 24 characters.", response.text)

    def test_alt_text_is_required_only_with_an_image(self):
        before = self.portfolio.read_text()
        response = self.post("/admin/portfolio/new", image_full="img/projects/zaychess-full.png",
                             image_thumb="img/projects/zaychess-thumb.png", image_alt="")
        self.assertEqual(response.status_code, 200)
        self.assertIn("alt text is required", response.text)
        self.assertEqual(self.portfolio.read_text(), before)


class ThemeTests(unittest.TestCase):
    """A theme is a folder of static/site/themes (app/design.py): its theme.css over the tokens on
    every page, its scene.js (when it has one) handed to the homepage's scene, and a row in the
    switcher of every page's frame (templates/partials/_themes.html)."""

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.portfolio = Path(self.temp.name) / "portfolio.json"
        shutil.copy(SHIPPED_PORTFOLIO, self.portfolio)
        self.app = create_app()
        self.app.config.update(TESTING=True, SECRET_KEY="test-only", PORTFOLIO_DATA_PATH=str(self.portfolio),
                               SITE_SETTINGS_PATH=str(Path(self.temp.name) / "site_settings.json"))
        self.client = self.app.test_client()

    def themes(self):
        return sorted(p.parent.name for p in (SITE_STATIC / "themes").glob("*/theme.css"))

    def listed(self):
        return [name for name in self.themes() if not (SITE_STATIC / "themes" / name / "hidden").exists()]

    def shelf(self, html):
        """The themes the switcher holds."""
        return re.findall(r'<a href="\?theme=([a-z0-9-]+)"', html.split('id="themes-list"')[1].split("</ul>")[0])

    def gallery(self, html):
        return re.findall(r'<a href="\?theme=([a-z0-9-]+)"', html.split('id="gallery"')[1].split("</section>")[0])

    def test_every_theme_folder_is_complete(self):
        names = self.themes()
        self.assertIn("wood", names)
        for name in names:
            with self.subTest(theme=name):
                self.assertRegex(name, r"^[a-z0-9-]+$")   # the name is a URL parameter and a CSS file's folder
                self.assertNotEqual(name, "void")          # the default has no folder: it is tokens.css alone
                css = (SITE_STATIC / "themes" / name / "theme.css").read_text()
                self.assertIn(":root", css)
                scene = SITE_STATIC / "themes" / name / "scene.js"
                if scene.exists():
                    source = scene.read_text()
                    self.assertIn("export default", source)
                    self.assertNotRegex(source, r"^import ", "a scene module stands alone: no imports")

    def test_default_is_chalk(self):
        html = self.client.get("/").text
        self.assertIn('<html lang="en" data-theme="chalk"', html)
        self.assertIn(f'href="{versioned("/static/site/themes/chalk/theme.css")}"', html)
        self.assertIn('<meta name="color-scheme" content="light">', html)       # the browser's chrome follows the theme
        self.assertIn('<meta name="theme-color" content="#f4f4f4">', html)

    def test_void_is_tokens_alone_with_no_theme_files(self):
        self.app.config["SITE_THEME"] = "void"
        html = self.client.get("/").text
        self.assertIn('<html lang="en" data-theme="void">', html)
        self.assertNotIn("/themes/", html.split("<body")[0].replace("_themes", ""))   # no theme.css, no scene.js
        self.assertIn('<meta name="color-scheme" content="dark">', html)
        self.assertIn('<meta name="theme-color" content="#050505">', html)

    def save_settings(self, **settings):
        Path(self.app.config["SITE_SETTINGS_PATH"]).write_text(json.dumps(settings))

    def test_admin_settings_choose_the_default_over_site_theme(self):
        self.save_settings(theme_default="wood")
        self.assertIn('data-theme="wood"', self.client.get("/").text)
        self.assertIn("theme=;", self.client.get("/?theme=wood").headers.get("Set-Cookie", ""))   # the site's own: cleared
        self.save_settings(theme_default="nope")                                   # not on disk: SITE_THEME
        self.assertIn('data-theme="chalk"', self.client.get("/").text)

    def test_admin_settings_order_the_switcher(self):
        self.save_settings(theme_order=["wood", "nope", "void"], theme_shelf=["chalk", "void", "wood", "nope", "nature"])
        html = self.client.get("/").text
        self.assertEqual(self.shelf(html), ["wood", "void", "chalk"])   # neither the unknown one nor the hidden one
        rest = [name for name in self.listed() if name != "wood"]
        self.assertEqual(self.gallery(html), ["wood", "void"] + rest)

    def test_query_switches_the_theme_and_the_cookie_keeps_it(self):
        response = self.client.get("/?theme=wood")
        self.assertIn('data-theme="wood"', response.text)
        self.assertIn(f'href="{versioned("/static/site/themes/wood/theme.css")}"', response.text)
        self.assertIn("theme=wood", response.headers.get("Set-Cookie", ""))
        self.assertIn('data-theme="wood"', self.client.get("/contact").text)   # kept for the visit
        response = self.client.get("/?theme=void")                              # not the site's: kept too
        self.assertIn('data-theme="void"', response.text)
        self.assertIn("theme=void", response.headers.get("Set-Cookie", ""))
        self.assertIn('data-theme="void"', self.client.get("/contact").text)
        response = self.client.get("/?theme=chalk")                             # the site's own: cleared
        self.assertIn('data-theme="chalk"', response.text)
        self.assertIn("theme=;", response.headers.get("Set-Cookie", ""))

    def test_unknown_theme_is_ignored(self):
        self.assertIn('data-theme="chalk"', self.client.get("/?theme=nope").text)
        self.assertIn('data-theme="chalk"', self.client.get("/?theme=../tokens").text)

    def test_scene_module_is_handed_to_the_homepage_only_when_the_theme_has_one(self):
        for name in self.themes():
            html = self.client.get(f"/?theme={name}").text
            scene = SITE_STATIC / "themes" / name / "scene.js"
            with self.subTest(theme=name, scene=scene.exists()):
                if scene.exists():
                    url = versioned(f"/static/site/themes/{name}/scene.js")
                    self.assertIn(f'data-scene="{url}"', html)
                    self.assertIn(f'<link rel="modulepreload" href="{url}">', html)
                else:
                    self.assertNotIn("data-scene", html)

    def test_hidden_theme_answers_to_its_url_but_sits_out_of_the_switcher(self):
        hidden = sorted(set(self.themes()) - set(self.listed()))
        self.assertIn("nature", hidden)
        for name in hidden:
            with self.subTest(theme=name):
                html = self.client.get(f"/?theme={name}").text
                self.assertIn(f'data-theme="{name}"', html)
                self.assertIn(name, self.shelf(html))
                self.assertIn(f'<a href="?theme={name}" aria-current="true"', html)   # chosen: it reads as such
                html = self.client.get("/?theme=void").text
                self.assertNotIn(f'?theme={name}"', html)

    def test_switcher_holds_a_few_themes_and_the_way_to_the_rest_on_every_page(self):
        for path, more, current in (("/", [], "chalk"), ("/contact", [], "chalk"), ("/?theme=wood", [], "wood"), ("/?theme=lego", ["lego"], "lego")):
            html = self.client.get(path).text
            self.client.delete_cookie("theme")
            with self.subTest(path=path):
                self.assertEqual(self.shelf(html), sorted([*design.SHELF, *more]))   # the one worn stands among them
                self.assertIn(f'<a href="?theme={current}" aria-current="true"', html.split('id="themes-list"')[1])
                self.assertIn('id="themes-all" href="/?themes=all"', html)

    def test_gallery_holds_every_theme_and_opens_by_address(self):
        html = self.client.get("/").text
        self.assertEqual(self.gallery(html), ["void"] + self.listed())
        self.assertRegex(html, r'<section class="gallery"[^>]* hidden>')
        self.assertNotRegex(self.client.get("/?themes=all").text, r'<section class="gallery"[^>]* hidden>')
        self.assertNotIn('id="gallery"', self.client.get("/contact").text)

    def test_every_theme_has_its_pictures_for_the_gallery(self):
        """design/homepage-demo/tools/theme-gallery.mjs makes them; one without them stands there as its icon."""
        for name in ["void", *self.listed()]:
            for file in (f"{name}.webp", f"{name}-near.webp", f"{name}-turn.webp", f"{name}-sky.webp", f"{name}-whole-12.webp"):
                with self.subTest(file=file):
                    self.assertTrue((SITE_STATIC / "gallery" / file).is_file())

    def test_gallery_has_a_whole_triangle_only_for_as_many_works_as_it_was_made_for(self):
        with self.app.test_request_context():
            offered = {works: [bool(t["whole"]) for t in design.theme_gallery(self.app.static_folder, "chalk", {}, works)] for works in (12, 11)}
        self.assertTrue(all(offered[12]))
        self.assertFalse(any(offered[11]))

    def test_a_theme_of_several_forms_has_a_picker_and_keeps_the_choice(self):
        self.assertNotIn('id="bending"', self.client.get("/").text)
        html = self.client.get("/?theme=elements").text
        self.assertIn('data-bending="all"', html)
        offered = re.findall(r'<a href="\?bending=([a-z-]+)" data-form="\1"', html)
        source = (SITE_STATIC / "themes" / "elements" / "scene.js").read_text()
        known = re.findall(r"'([a-z-]+)'", re.search(r"const FORMS = \[(.*?)\]", source).group(1))
        self.assertEqual([name for _, forms in design.FORMS["elements"] for name, _ in forms], known)   # the scene's own names, in its order
        self.assertEqual(set(offered), {"all", *known})
        response = self.client.get("/?bending=blue-fire")
        self.assertIn('data-bending="blue-fire"', response.text)
        self.assertIn("bending=blue-fire", response.headers.get("Set-Cookie", ""))
        html = self.client.get("/").text
        self.assertIn('data-bending="blue-fire"', html)
        self.assertRegex(html, r'data-element="fire" aria-current="true"')
        self.assertIn("bending=;", self.client.get("/?bending=all").headers.get("Set-Cookie", ""))
        self.assertIn('data-bending="all"', self.client.get("/?bending=nope").text)

    def test_every_theme_renders_its_pages(self):
        for name in self.themes():
            for path in ("/", "/contact", "/blog"):
                with self.subTest(theme=name, path=path):
                    self.assertEqual(self.client.get(f"{path}?theme={name}").status_code, 200)
            self.assertEqual(self.client.get(f"/static/site/themes/{name}/theme.css").status_code, 200)


class ShippedAssetsTests(unittest.TestCase):
    """What the homepage loads exists, and git will carry it to the server (the repository's
    .gitignore is an allowlist: a file without its own entry silently never deploys)."""

    def needed(self):
        files = [HOME_STATIC / "styles.css", SITE_STATIC / "tokens.css", SITE_STATIC / "site.css", SITE_STATIC / "site.js", SITE_STATIC / "home-list.css",
                 FLINT, FLINT.with_name("package.json"), FLINT.with_name("README.md")]
        files += sorted((HOME_STATIC / "src").glob("*.js"))
        files += sorted((SITE_STATIC / "themes").glob("*/theme.css")) + sorted((SITE_STATIC / "themes").glob("*/scene.js"))
        files += sorted((SITE_STATIC / "works").glob("*.css"))
        files += [SITE_STATIC / "pdf-figure.js"]
        pdfjs = ROOT / "app" / "static" / "vendor" / "pdfjs-6.4.299"
        files += [pdfjs / "pdf.min.js", pdfjs / "pdf.worker.min.js"] + sorted((pdfjs / "standard_fonts").glob("*"))
        return files

    def test_scene_modules_resolve(self):
        sources = sorted((HOME_STATIC / "src").glob("*.js"))
        self.assertIn(HOME_STATIC / "src" / "main.js", sources)
        for source in sources:
            for target in re.findall(r"^import [^;]*? from '(\./[^']+)';", source.read_text(), flags=re.M):
                with self.subTest(module=source.name, target=target):
                    self.assertTrue((source.parent / target).is_file())

    def test_the_renderer_is_one_file_and_the_only_bare_import(self):
        """The scene is drawn by static/flint/flint.js: one module with no import of its own, which the scene's
        modules import by its bare name (the page's import map gives it its version). Nothing else is bare."""
        self.assertEqual(re.findall(r"^\s*import\b.*$", FLINT.read_text(), flags=re.M), [])
        bare = set()
        for source in sorted((HOME_STATIC / "src").glob("*.js")) + sorted((SITE_STATIC / "themes").glob("*/*.js")):
            bare.update(re.findall(r"^import [^;]*? from '([^./][^']*)';", source.read_text(), flags=re.M))
        self.assertEqual(bare, {"flint"})
        self.assertFalse((HOME_STATIC / "vendor").exists())   # the engine it replaced is gone

    @unittest.skipUnless(shutil.which("node"), "node runs the renderer's proofs")
    def test_the_renderer_passes_its_own_proofs(self):
        """Its arithmetic, its shapes, and a compiler's complaint traced to the theme's own line."""
        run = subprocess.run(["node", str(ROOT / "design/homepage-demo/tools/check-flint.mjs")], capture_output=True, text=True)
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)

    def test_the_tools_that_drive_a_browser_are_whole(self):
        """check-themes, check-renderer, profile and pictures need a browser, which this suite has not: here only
        that each is there, parses, and takes its browser from the one module they share."""
        tools = ROOT / "design" / "homepage-demo" / "tools"
        for name in ("check-themes", "check-renderer", "profile", "pictures"):
            text = (tools / f"{name}.mjs").read_text()
            self.assertIn("from './browser.mjs'", text, name)
            if shutil.which("node"):
                run = subprocess.run(["node", "--check", str(tools / f"{name}.mjs")], capture_output=True, text=True)
                self.assertEqual(run.returncode, 0, run.stderr)
        self.assertIn("--use-angle=gl-egl", (tools / "browser.mjs").read_text())   # --gpu: the machine's own card

    def test_a_see_through_draw_is_handed_what_is_behind_it(self):
        """The renderer's part in refraction and marched volumes: a draw's `behind`, a Target with depth, a draw
        without colour, and the clock round each draw. Proved in a browser by tools/check-renderer.mjs."""
        text = FLINT.read_text()
        for needle in ("behind = null", "depth = false } = {}", "colour = true", "profile(draws, options = {}, frames = 8)", "copyTexSubImage2D"):
            self.assertIn(needle, text)
        proof = (ROOT / "design/homepage-demo/tools/check-renderer.mjs").read_text()
        for needle in ("a pane shows what is behind it, moved", "in a Target with depth the nearer hides the farther", "profile names every draw, in order"):
            self.assertIn(needle, proof)

    @unittest.skipUnless(shutil.which("git") and (ROOT / ".git").exists(), "needs a git checkout")
    def test_homepage_files_are_not_git_ignored(self):
        paths = [str(p.relative_to(ROOT)) for p in self.needed()]
        paths += ["app/templates/home.html", "app/templates/contact.html", "app/templates/partials/_preview_meta.html",
                  "app/templates/layout.html", "app/templates/partials/_ui.html", "app/templates/partials/_theme.html", "app/templates/partials/_themes.html",
                  "app/design.py",
                  "app/static/img/brand/share.jpg", "tests/test_home.py"]
        # The design record and the proofs that guard the paradox rule (design/homepage-demo).
        demo = "design/homepage-demo/"
        paths += [demo + name for name in ("CONCEPT.md", "INTEGRATION.md", "index.html", "data.js", "package.json",
                                           "src", "styles.css", "flint", "site")]
        paths += [str(p.relative_to(ROOT)) for p in sorted((ROOT / demo / "tools").glob("*"))]
        # -v names the rule that decided each path ("source:line:pattern<TAB>path"); a path whose rule
        # is a "!" exception is kept. (Git before 2.27 lists those as ignored without -v.)
        result = subprocess.run(["git", "-C", str(ROOT), "check-ignore", "--no-index", "-v", *paths],
                                capture_output=True, text=True)
        ignored = [line.split("\t", 1)[1] for line in result.stdout.splitlines()
                   if not line.split("\t", 1)[0].split(":", 2)[2].startswith("!")]
        self.assertEqual(ignored, [], "ignored by .gitignore: " + result.stdout)


if __name__ == "__main__":
    unittest.main()
