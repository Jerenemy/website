"""What search engines and link previews read, from one place: each public page's canonical URL and
structured data (templates/partials/_seo.html prints them), /sitemap.xml and /robots.txt.

A public page is in PAGES or UNLISTED; anything else (the admin, /me/story, the signup, an error)
gets no tags at all. tests/test_seo.py fails when a new page is in neither and is not noindex.

The structured data may only say what the page itself shows a reader (Google's rule for all structured
data), so PERSON's words must stay on /me in some form; the tests check that too.
"""
from __future__ import annotations

from urllib.parse import urlsplit

from flask import Blueprint, Response, render_template, request, url_for
from markupsafe import Markup

from .blog import get_blog_store
from .blueprints.public.apps import on_store
from .blueprints.public.routes import HOME_NAME, ZAYCHESS_CURRENT_VERSION, ZAYCHESS_MIN_MACOS, _home_person
from .design import PARTS
from .portfolio import get_portfolio_store

bp = Blueprint("seo", __name__)

ORIGIN = "https://jeremyzay.com"   # one host for every signal: www. and http:// answer too
PERSON_ID = f"{ORIGIN}/#person"
WEBSITE_ID = f"{ORIGIN}/#website"

# The public pages this app renders, in sitemap order; the blog's posts are added from its folder.
# /ear/, /cue and /deltalab/ are other servers behind nginx, so they are not this file's to list.
PAGES = (
    "public.index", "public.me", "public.blog", "public.contact",
    "public.zaychess", "public.zaychess_support", "public.zaychess_privacy",
    "public.apps", "public.side_projects", "public.eqoscan", "public.chatham", "public.game", "public.research",
    "skylight.about", "skylight.support", "skylight.privacy",
    "feint.about", "feint.support", "feint.privacy",
    "thefates.about", "thefates.support", "thefates.privacy",
    "blau.about",
    "dew.about", "dew.privacy",
    "blink.support", "blink.privacy",
    "scic.hub", "scic.reviews",
)
PDFS = ("public.resume", "public.poster_diffusion_2025", "public.poster_rl_2024")
# Public, but not put forward: a page no other page links to, a scoreboard among friends, and a game still being tried out.
UNLISTED = ("public.moinllm", "clash.page", "missed_my_stop.game")

WESLEYAN = {"@type": "CollegeOrUniversity", "name": "Wesleyan University", "sameAs": "https://www.wesleyan.edu/"}
PERSON = {
    "jobTitle": ["Software engineer", "Machine learning researcher"],
    "alumniOf": WESLEYAN,
    "affiliation": [{"@type": "ResearchOrganization", "name": "Thayer Lab", "parentOrganization": WESLEYAN}],
    "knowsAbout": ["Machine learning", "Diffusion models", "Reinforcement learning", "Agentic engineering", "PyTorch", "Swift", "TypeScript", "React"],
}

# The works with a page here: what each is. No offers or ratings, because the pages show none.
# Feint and The Fates are not among them: their pages write their own tags. Feint's load no <script> of any kind.
WORKS = {
    "public.zaychess": {
        "@type": "SoftwareApplication", "name": "Zaychess", "applicationCategory": "GameApplication",
        "operatingSystem": f"macOS {ZAYCHESS_MIN_MACOS} or later", "softwareVersion": ZAYCHESS_CURRENT_VERSION,
        "downloadUrl": "https://apps.apple.com/us/app/zaychess/id6751706040?mt=12",
    },
    "skylight.about": {
        "@type": "SoftwareApplication", "name": "Skylight", "applicationCategory": "UtilitiesApplication",
        "operatingSystem": "macOS 14 or later",
        "downloadUrl": "https://apps.apple.com/us/app/skylight-markdown-reader/id6836041916?mt=12",
    },
    "public.eqoscan": {
        "@type": "SoftwareApplication", "name": "eQoScan", "applicationCategory": "UtilitiesApplication",
        "award": "Internship Prize, WesHack",
        "author": ["Yehor Mishchyriak", "Ambrose Vannier", "Samvit Prem Singhal"],   # the page's Team section
    },
    "public.game": {"@type": "VideoGame", "name": "Asteroids", "gamePlatform": "Web browser"},
    "public.moinllm": {"@type": "CreativeWork", "name": "MoinLLM"},
}
# The posters as printed: title and co-authors, by portfolio item.
POSTERS = {
    "diffusion": ("Diffusion-Based Molecular Generation for Mutant p53 Drug Design",
                  ["Kelly M. Thayer"], "2025", "public.poster_diffusion_2025"),
    "reinforcement-learning": ("Molecular Dynamics Simulations of p53 Inform Machine Learning of Allosteric Reactivators",
                               ["Theodore B. Sternlieb", "Kelly M. Thayer"], "2024", "public.poster_rl_2024"),
}


def absolute(path: str) -> str:
    """The one address of a page: this site's https origin, no query string, no trailing slash
    (most pages answer with and without one)."""
    return ORIGIN + (path.rstrip("/") or "/")


def author() -> dict:
    return {"@type": "Person", "@id": PERSON_ID, "name": HOME_NAME, "url": absolute(url_for("public.me"))}


def _authors(others=()) -> dict | list[dict]:
    return [author(), *({"@type": "Person", "name": name} for name in others)] if others else author()


def person() -> dict:
    """The person in full, for /me. sameAs is the frame's own links to his profiles elsewhere."""
    profiles = [link["href"] for link in _home_person()["links"] if link["id"] in ("github", "linkedin")]
    photo = absolute(url_for("static", filename="img/me.jpeg"))   # the picture on the page, at its full size
    return {**author(), "image": photo, "sameAs": profiles, **PERSON}


def _website() -> dict:
    return {"@type": "WebSite", "@id": WEBSITE_ID, "url": absolute("/"), "name": HOME_NAME,
            "alternateName": "jeremyzay.com", "publisher": {"@id": PERSON_ID}}


def _structured_data(endpoint: str, url: str, title: str, description: str) -> dict | None:
    """The page's JSON-LD, or None for a page with nothing of its own to say (support, privacy)."""
    page = {"url": url}
    if description:
        page["description"] = description
    if endpoint == "public.index":
        home_person = author()
        home_person["sameAs"] = person()["sameAs"]
        return {"@context": "https://schema.org", "@graph": [_website(), home_person]}
    if endpoint == "public.me":
        about = person()
        if description:
            about["description"] = description
        data = {"@type": "ProfilePage", "url": url, "name": title, "isPartOf": {"@id": WEBSITE_ID}, "mainEntity": about}
    elif endpoint == "public.blog_post":
        post = _post(request.view_args["slug"])
        data = {"@type": "BlogPosting", "headline": post["title"], **page, "mainEntityOfPage": url, "author": author()}
        if post["date"]:   # only a date the post states: a file's own date is when it was last deployed
            data["datePublished"] = post["date"]
    elif endpoint == "public.research":
        store = get_portfolio_store()
        data = {"@type": "CollectionPage", "name": title, **page, "author": author(), "hasPart": [
            {"@type": "CreativeWork", "genre": "Research poster", "name": name, "author": _authors(others),
             "dateCreated": year, "url": absolute(url_for(pdf))}
            for item_id, (name, others, year, pdf) in POSTERS.items() if store.get_item(item_id)]}
    elif endpoint == "public.apps":
        data = {"@type": "CollectionPage", "name": title, **page, "author": author(), "hasPart": [
            {"@type": "SoftwareApplication", "name": app["name"], "operatingSystem": app["on"], "url": absolute(app["href"]) if app["href"].startswith("/") else app["href"]}
            for app in on_store()]}
    elif endpoint in WORKS:
        work = dict(WORKS[endpoint])
        data = {**work, **page, "author": _authors(work.get("author", ()))}
    else:
        return None
    return {"@context": "https://schema.org", **data}


def _post(slug: str) -> dict | None:
    return next((post for post in get_blog_store().list_posts() if post["slug"] == slug), None)


class PageSeo:
    """This page's tags, for templates/partials/_seo.html."""

    def __init__(self, endpoint: str, path: str) -> None:
        self.endpoint = endpoint
        self.canonical = absolute(path)
        self.og_type = {"public.me": "profile", "public.blog_post": "article"}.get(endpoint, "website")

    def structured_data(self, title="", description="") -> dict | None:
        # The template hands over rendered blocks: HTML text, so its entities are undone here.
        return _structured_data(self.endpoint, self.canonical, *(" ".join(Markup(text).unescape().split()) for text in (title, description)))


@bp.app_context_processor
def seo_context() -> dict:
    endpoint = request.endpoint
    public = endpoint in PAGES or endpoint in UNLISTED or (
        endpoint == "public.blog_post" and _post(request.view_args["slug"]) is not None)
    return {"seo": PageSeo(endpoint, request.path) if public else None}


def sitemap_urls() -> list[str]:
    """Every page worth finding: PAGES (less a work's page whose work is unpublished and not gathered on a published one), the posts, the PDFs."""
    items = get_portfolio_store().list_items(include_unpublished=True)
    paths = {published: {urlsplit(item["href"]).path.rstrip("/") for item in items if item["is_published"] is published}
             for published in (True, False)}
    hidden = {path for path in paths[False] - paths[True] if PARTS.get(path) not in paths[True]}
    pages = [url_for(endpoint) for endpoint in PAGES]
    posts = [url_for("public.blog_post", slug=post["slug"]) for post in get_blog_store().list_posts()]
    return [absolute(path) for path in
            [path for path in pages if path.rstrip("/") not in hidden or path == "/"] + posts + [url_for(pdf) for pdf in PDFS]]


@bp.get("/sitemap.xml")
def sitemap():
    # No <lastmod>: the site does not record when a page's words last changed, and Google only
    # uses the value where it is verifiably right.
    return Response(render_template("sitemap.xml", urls=sitemap_urls()), mimetype="application/xml")


@bp.get("/robots.txt")
def robots():
    """Cloudflare puts its managed rules in front of this file, or serves it alone when they are off."""
    return Response(f"User-agent: *\nDisallow:\n\nSitemap: {ORIGIN}/sitemap.xml\n", mimetype="text/plain")
