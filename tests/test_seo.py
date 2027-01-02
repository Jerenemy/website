import json
import shutil
import tempfile
import unittest
import xml.etree.ElementTree as ET
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

from flask import Flask, render_template

from app import create_app, seo

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://jeremyzay.com"
# Tags a page may carry once at most, by the attribute that names them.
SINGLE = {"canonical", "description", "robots"}


class Head(HTMLParser):
    """A page's title, its named tags (canonical, description, og:*, twitter:*), its JSON-LD and its visible words."""

    def __init__(self):
        super().__init__()
        self.tags, self.json_ld, self.words, self._in = [], [], [], None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "canonical":
            self.tags.append(("canonical", a["href"]))
        elif tag == "meta" and (a.get("name") or a.get("property")):
            self.tags.append((a.get("name") or a["property"], a.get("content")))
        elif tag in ("script", "style", "title"):
            self._in = "json" if a.get("type") == "application/ld+json" else tag

    def handle_endtag(self, tag):
        if tag in ("script", "style", "title"):
            self._in = None

    def handle_data(self, data):
        if self._in == "json":
            self.json_ld.append(json.loads(data))
        elif self._in is None:
            self.words.append(data)

    def __getitem__(self, name):
        return dict(self.tags).get(name)

    @property
    def text(self):
        return " ".join(" ".join(self.words).split())


class SeoTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        folder = Path(self.temp.name)
        self.portfolio = folder / "portfolio.json"
        shutil.copy(ROOT / "app" / "data" / "portfolio.seed.json", self.portfolio)
        self.posts = folder / "posts"
        shutil.copytree(ROOT / "app" / "blog_posts", self.posts)
        self.app = create_app()
        self.app.config.update(
            TESTING=True, SECRET_KEY="test-only", PORTFOLIO_DATA_PATH=str(self.portfolio), BLOG_POSTS_DIR=str(self.posts),
            SITE_SETTINGS_PATH=str(folder / "site_settings.json"), CLASH_ROYALE_DATABASE_PATH=str(folder / "clash.sqlite3"),
            SCIC_REVIEWS_DATABASE_PATH=str(folder / "reviews.sqlite3"), WTT_DATABASE_PATH=str(folder / "wtt.sqlite3"),
            DONT_FRET_LISTENING_DATABASE_PATH=str(folder / "listening.sqlite3"))
        self.client = self.app.test_client()

    def head(self, path):
        response = self.client.get(path)
        head = Head()
        head.feed(response.text)
        return head

    def sitemap(self):
        response = self.client.get("/sitemap.xml")
        self.assertEqual((response.status_code, response.mimetype), (200, "application/xml"))
        ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
        return [loc.text for loc in ET.fromstring(response.data).iter(ns + "loc")]

    def public_paths(self):
        with self.app.test_request_context():
            from flask import url_for
            paths = [url_for(endpoint) for endpoint in seo.PAGES + seo.UNLISTED]
        return paths + [f"/blog/{path.stem}" for path in self.posts.glob("*.md")]

    def test_canonicals_ignore_the_query_the_host_and_a_trailing_slash(self):
        for path in self.public_paths():
            with self.subTest(path=path):
                self.assertEqual(self.head(path + "?theme=wood&n=1")["canonical"], ORIGIN + path)
        self.assertEqual(self.head("/contact/")["canonical"], ORIGIN + "/contact")
        page = Head()
        page.feed(self.client.get("/me", base_url="http://www.jeremyzay.com").text)
        self.assertEqual((page["canonical"], page["og:url"]), (ORIGIN + "/me", ORIGIN + "/me"))

    def test_every_public_page_has_each_tag_once(self):
        for path in self.public_paths():
            with self.subTest(path=path):
                head = self.head(path)
                counts = Counter(name for name, _ in head.tags if name in SINGLE or name.startswith(("og:", "twitter:")))
                self.assertEqual({name: n for name, n in counts.items() if n > 1}, {})
                for name in ("canonical", "description", "og:title", "og:description", "og:type", "og:url", "og:image",
                             "twitter:card", "twitter:title"):
                    self.assertTrue(head[name], name)
                self.assertEqual(head["og:url"], head["canonical"])
                self.assertLessEqual(len(head.json_ld), 1)

    def test_pages_that_are_not_public_get_no_tags(self):
        for path in ("/me/story", "/wtt", "/blink/v", "/admin/login", "/nothing-here", "/blog/no-such-post"):
            with self.subTest(path=path):
                head = self.head(path)
                self.assertIsNone(head["canonical"])
                self.assertIsNone(head["og:url"])
                self.assertEqual(head.json_ld, [])
        self.assertIn("noindex", self.head("/me/story")["robots"])

    def test_every_page_is_public_on_purpose(self):
        """A new page must be in seo.PAGES or seo.UNLISTED, unless it is noindex or redirects."""
        known = set(seo.PAGES + seo.UNLISTED)
        for rule in self.app.url_map.iter_rules():
            if "GET" not in rule.methods or rule.arguments or rule.rule.startswith("/admin") or rule.endpoint.startswith("ear."):
                continue
            response = self.client.get(rule.rule)
            self.addCleanup(response.close)
            if response.status_code != 200 or response.mimetype != "text/html" or rule.endpoint in known:
                continue
            with self.subTest(rule=rule.rule):
                if rule.endpoint not in ("public.deltalab", "missed_my_stop.game"):   # nginx sends /deltalab to its own service; the game writes its own head
                    self.assertIn("noindex", (self.head(rule.rule)["robots"] or "") + response.headers.get("X-Robots-Tag", ""))

    def test_sitemap_lists_the_pages_posts_and_pdfs_and_they_all_answer(self):
        urls = self.sitemap()
        self.assertEqual(len(urls), len(set(urls)))
        for path in ("/", "/me", "/blog", "/research", "/zaychess", "/apps", "/side-projects", "/feint", "/resume", "/poster-diffusion-2025"):
            self.assertIn(ORIGIN + path, urls)
        for post in self.posts.glob("*.md"):
            self.assertIn(f"{ORIGIN}/blog/{post.stem}", urls)
        for url in urls:
            with self.subTest(url=url):
                self.assertTrue(url.startswith(ORIGIN + "/"))
                path = url[len(ORIGIN):]
                response = self.client.get(path)
                self.addCleanup(response.close)
                self.assertEqual(response.status_code, 200)
                if response.mimetype == "text/html":
                    head = self.head(path)
                    self.assertIsNone(head["robots"])
                    self.assertEqual(head["canonical"], url)

    def test_sitemap_leaves_out_what_is_not_for_search(self):
        listed = " ".join(self.sitemap())
        for path in ("/admin", "/me/story", "/wtt", "/scic/clash", "/blink/v", "/sonar", "/dont-fret", "/api", "/health", "/ear", "/cue"):
            self.assertNotIn(ORIGIN + path, listed)
        data = json.loads(self.portfolio.read_text())
        self.assertIn(ORIGIN + "/eqoscan", listed)   # not on the homepage, but on /side-projects
        next(item for item in data["items"] if item["id"] == "side-projects")["is_published"] = False
        self.portfolio.write_text(json.dumps(data))
        self.assertNotIn(ORIGIN + "/eqoscan", self.sitemap())

    def test_zaybot_is_part_of_the_zaychess_page(self):
        for path in ("/blog/zaybot", "/blog/zaybot/"):
            response = self.client.get(path)
            self.assertEqual((response.status_code, response.headers["Location"]), (301, "/zaychess#zaybot"))
        self.assertIn('id="zaybot"', self.client.get("/zaychess").text)
        self.assertNotIn(ORIGIN + "/blog/zaybot", self.sitemap())
        self.assertNotIn("/blog/zaybot", self.client.get("/").text + self.client.get("/me").text + self.client.get("/blog").text)

    def test_robots_points_at_the_sitemap(self):
        response = self.client.get("/robots.txt")
        self.assertEqual((response.status_code, response.mimetype), (200, "text/plain"))
        self.assertIn(f"Sitemap: {ORIGIN}/sitemap.xml", response.text.splitlines())
        self.assertNotIn("Disallow: /", response.text)

    def test_home_and_me_describe_one_person(self):
        website, home_person = self.head("/").json_ld[0]["@graph"]
        self.assertEqual((website["@type"], website["url"], website["name"]), ("WebSite", ORIGIN + "/", "Jeremy Zay"))
        profile = self.head("/me").json_ld[0]
        person = profile["mainEntity"]
        self.assertEqual((profile["@type"], person["@type"], person["name"]), ("ProfilePage", "Person", "Jeremy Zay"))
        self.assertEqual({home_person["@id"], person["@id"], website["publisher"]["@id"]}, {ORIGIN + "/#person"})
        self.assertEqual(person["sameAs"], ["https://github.com/Jerenemy", "https://www.linkedin.com/in/jeremy-zay/"])

    def test_the_profile_says_only_what_me_shows(self):
        """Google: structured data must not state what the page's readers cannot see."""
        head = self.head("/me")
        person, text = head.json_ld[0]["mainEntity"], head.text.lower()
        claims = person["jobTitle"] + person["knowsAbout"] + [person["alumniOf"]["name"]] + [a["name"] for a in person["affiliation"]]
        self.assertEqual([claim for claim in claims if claim.lower() not in text], [])
        html = self.client.get("/me").text
        self.assertEqual(person["image"], ORIGIN + "/static/img/me.jpeg")
        for profile in person["sameAs"]:
            self.assertIn(profile, html)

    def test_works_and_posts_name_their_authors_as_the_page_does(self):
        for path, kind in (("/zaychess", "SoftwareApplication"), ("/skylight", "SoftwareApplication"), ("/game", "VideoGame"),
                           ("/research", "CollectionPage"), ("/apps", "CollectionPage"), ("/blog/zaychess", "BlogPosting"), ("/eqoscan", "SoftwareApplication")):
            with self.subTest(path=path):
                data = self.head(path).json_ld[0]
                self.assertEqual((data["@context"], data["@type"], data["url"]), ("https://schema.org", kind, ORIGIN + path))
                authors = data["author"] if isinstance(data["author"], list) else [data["author"]]
                self.assertEqual(authors[0]["@id"], ORIGIN + "/#person")
        eqoscan = self.head("/eqoscan")
        for author in eqoscan.json_ld[0]["author"][1:]:
            self.assertIn(author["name"], eqoscan.text)
        for words in ("Check it out", "Internship Prize"):   # its scan, and the award its structured data states
            self.assertIn(words, eqoscan.text)
        for path in self.public_paths():   # no page may claim a score it was not given
            self.assertNotRegex(json.dumps(self.head(path).json_ld), "aggregateRating|reviewRating")

    def test_a_post_has_a_date_only_when_it_states_one(self):
        (self.posts / "dated.md").write_text('---\ntitle: Say "p < 0.05" & stop</script>\ndate: 2026-10-03\n---\n\nHe said "hi" & left.\n')
        (self.posts / "undated.md").write_text("# Undated\n\nHello.\n")
        dated = self.head("/blog/dated")
        self.assertEqual(dated.json_ld[0]["datePublished"], "2026-10-03")
        self.assertEqual(dated.json_ld[0]["headline"], 'Say "p < 0.05" & stop</script>')
        self.assertEqual(dated.json_ld[0]["description"], 'He said "hi" & left.')
        self.assertEqual(dated["og:title"], 'Say "p < 0.05" & stop</script> · Jeremy Zay')
        self.assertEqual(dated["og:type"], "article")
        self.assertNotIn("datePublished", self.head("/blog/undated").json_ld[0])

    def test_the_ear_service_renders_the_shared_frame_without_seo(self):
        """projects/ear/service.py renders these templates with its own Flask app, which has no `seo`."""
        ear = Flask("ear", template_folder=str(ROOT / "app" / "templates"), static_folder=str(ROOT / "app" / "static"))
        ear.add_url_rule("/", "public.index", lambda: "")
        with ear.test_request_context("/"):
            html = render_template("layout.html", site_theme="void", site_theme_meta={"scheme": "dark", "bg": "#000"},
                                   site_themes=[], frame={"name": "Jeremy Zay", "links": []}, year=2026)
        self.assertNotIn("canonical", html)


if __name__ == "__main__":
    unittest.main()
