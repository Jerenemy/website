"""Public portfolio contracts, exercised with isolated content stores.

The redesign may curate the presentation, but publication, custom content, and
ordinary navigation must continue to work as projects are edited or removed.
"""
import json
import tempfile
import unittest
from html.parser import HTMLParser
from pathlib import Path
from unittest.mock import patch

from app import create_app


class Document(HTMLParser):
    """Collect semantic elements without depending on layout classes."""

    void_tags = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}

    def __init__(self, html):
        super().__init__()
        self.nodes = []
        self.stack = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        node = {"tag": tag, "attrs": dict(attrs), "text": "", "ancestors": list(self.stack)}
        self.nodes.append(node)
        if tag not in self.void_tags:
            self.stack.append(node)

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, -1, -1):
            if self.stack[index]["tag"] == tag:
                self.stack = self.stack[:index]
                return

    def handle_data(self, data):
        for node in self.stack:
            node["text"] += data

    def find(self, tag, **attrs):
        return [node for node in self.nodes if node["tag"] == tag and
                all(node["attrs"].get(name) == value for name, value in attrs.items())]


class MarginTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.posts = self.root / "posts"
        self.posts.mkdir()
        self.app = create_app()
        self.app.config.update(
            TESTING=True,
            SECRET_KEY="margin-test-only",
            PORTFOLIO_DATA_PATH=str(self.root / "portfolio.json"),
            BLOG_POSTS_DIR=str(self.posts),
            SITE_SETTINGS_PATH=str(self.root / "settings.json"),
            SITE_THEME_CSS_PATH=str(self.root / "theme.css"),
            SITE_FILES_DIR=str(self.root / "files"),
            WTT_DATABASE_PATH=str(self.root / "wtt.sqlite3"),
            CLASH_ROYALE_DATABASE_PATH=str(self.root / "clash.sqlite3"),
        )
        self.client = self.app.test_client()
        self.store([])

    def store(self, items):
        (self.root / "portfolio.json").write_text(json.dumps({"items": items}), encoding="utf-8")

    def item(self, identifier, *, published=True, **overrides):
        return {
            "id": identifier,
            "title": identifier.replace("-", " ").title(),
            "short_desc": "A <strong>small</strong> software study.",
            "long_desc": "<p>Original project notes.</p>",
            "image_full": "img/legacy-project.png",
            "image_thumb": "img/legacy-thumbnail.png",
            "image_alt": "Legacy illustration",
            "sort_order": 0,
            "is_published": published,
            **overrides,
        }

    def document(self, path, status=200):
        response = self.client.get(path)
        self.assertEqual(response.status_code, status, path)
        return Document(response.get_data(as_text=True))

    def home_data(self):
        data = self.document("/").find("script", id="home-work-data")
        self.assertEqual(len(data), 1)
        return json.loads(data[0]["text"])

    def add_study_sources(self):
        for name in ("polydiff.md", "chatham-financial-internship.md"):
            (self.posts / name).write_text("# Documented project\n\nProject notes.\n", encoding="utf-8")

    def test_custom_published_project_remains_discoverable_and_readable(self):
        self.store([self.item("custom-project", title="Custom <prototype>",
                              long_desc='<p>Custom project evidence. <a href="https://example.com/source">Source</a></p>')])
        directory = self.document("/work")
        self.assertTrue(directory.find("a", href="/work/custom-project"))
        self.assertEqual([item["id"] for item in self.home_data()], ["custom-project"])
        detail = self.document("/work/custom-project")
        self.assertEqual(detail.find("h1")[0]["text"], "Custom <prototype>")
        self.assertTrue(detail.find("a", href="https://example.com/source"))
        self.assertTrue(any("Custom project evidence." in node["text"] for node in detail.find("details")))
        self.assertFalse(detail.find("img", src="/static/img/legacy-project.png"))

    def test_drafts_do_not_appear_in_selection_or_have_public_detail_pages(self):
        self.store([self.item("public-project"), self.item("private-project", published=False),
                    self.item("karchive", published=False)])
        self.assertEqual([item["id"] for item in self.home_data()], ["public-project"])
        self.document("/work/private-project", 404)
        self.document("/work/karchive", 404)
        directory = self.document("/work")
        self.assertFalse(directory.find("a", href="/work/private-project"))
        self.assertFalse(self.document("/work/public-project").find("nav", **{"aria-label": "Next project"}))

    def test_empty_portfolio_renders_a_useful_home_and_directory(self):
        self.assertEqual(self.home_data(), [])
        home = self.document("/")
        self.assertTrue(home.find("a", href="/work"))
        self.assertEqual(len(home.find("h1")), 1)
        self.assertFalse(home.find("button", **{"aria-controls": "home-project"}))
        self.assertEqual(len(self.document("/work").find("main")), 1)
        self.document("/work/does-not-exist", 404)

    def test_documented_studies_require_their_source_documents(self):
        self.document("/work/polydiff", 404)
        self.document("/work/curve-explorer", 404)
        self.add_study_sources()
        self.document("/work/polydiff")
        self.document("/work/curve-explorer")
        self.assertEqual({item["id"] for item in self.home_data()}, {"polydiff", "curve-explorer"})

    def test_explicit_store_content_wins_over_documented_study_fallback(self):
        self.add_study_sources()
        self.store([self.item("polydiff", title="Updated polygon study",
                              long_desc="<p>Stored study evidence, edited by the owner.</p>")])
        detail = self.document("/work/polydiff")
        self.assertEqual(detail.find("h1")[0]["text"], "Updated polygon study")
        self.assertTrue(any("Stored study evidence" in node["text"] for node in detail.find("details")))
        self.assertEqual(sum(item["id"] == "polydiff" for item in self.home_data()), 1)

    def test_explicit_study_drafts_stay_private_even_when_blog_sources_exist(self):
        self.add_study_sources()
        self.store([self.item("polydiff", published=False), self.item("curve-explorer", published=False)])
        self.assertEqual(self.home_data(), [])
        self.document("/work/polydiff", 404)
        self.document("/work/curve-explorer", 404)

    def test_known_project_keeps_its_original_long_description(self):
        self.store([self.item("diffusion", long_desc="<p>Specific research findings from the stored project.</p>")])
        detail = self.document("/work/diffusion")
        self.assertTrue(any("Specific research findings" in node["text"] for node in detail.find("details")))
        self.assertTrue(detail.find("a", href="/poster-diffusion-2025"))

    def test_directory_honors_saved_order_for_custom_and_documented_projects(self):
        self.add_study_sources()
        self.store([
            self.item("polydiff", sort_order=30),
            self.item("custom-project", sort_order=10),
            self.item("curve-explorer", sort_order=20),
        ])
        directory = self.document("/work")
        project_links = [node["attrs"].get("href") for node in directory.find("a")
                         if any(parent["tag"] == "main" for parent in node["ancestors"])]
        self.assertEqual(project_links, ["/work/custom-project", "/work/curve-explorer", "/work/polydiff"])

    def test_home_is_bounded_while_directory_and_next_links_retain_all_work(self):
        items = [self.item(f"project-{index}", sort_order=index) for index in range(6)]
        self.store(items)
        selected = self.home_data()
        self.assertEqual(len(selected), 4)
        self.assertEqual(len({item["id"] for item in selected}), 4)
        directory = self.document("/work")
        for index in range(6):
            self.assertTrue(directory.find("a", href=f"/work/project-{index}"))
        last = self.document("/work/project-5")
        next_nav = last.find("nav", **{"aria-label": "Next project"})[0]
        self.assertTrue(any(node["attrs"].get("href") == "/work/project-0" and next_nav in node["ancestors"]
                            for node in last.find("a")))

    def test_unknown_pages_keep_not_found_status_and_site_navigation(self):
        for path in ("/not-a-page", "/work/missing", "/blog/missing"):
            with self.subTest(path=path):
                document = self.document(path, 404)
                self.assertEqual(len(document.find("main")), 1)
                self.assertTrue(document.find("a", href="/"))

    def test_error_page_survives_unavailable_portfolio_storage(self):
        self.app.config["PROPAGATE_EXCEPTIONS"] = False
        with patch("app.portfolio.presentation.get_portfolio_store", side_effect=OSError("Storage unavailable")):
            with self.assertLogs(self.app.logger, level="ERROR"):
                document = self.document("/work", 500)
        self.assertEqual(len(document.find("main")), 1)
        self.assertTrue(document.find("a", href="/"))


if __name__ == "__main__":
    unittest.main()
