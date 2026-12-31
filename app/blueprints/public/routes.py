from functools import lru_cache
from pathlib import Path

from flask import abort, current_app, make_response, redirect, render_template, request, send_from_directory, url_for
from werkzeug.exceptions import NotFound

from ... import assets
from ...blog import get_blog_store
from ...design import asset_url
from ...portfolio import get_portfolio_store
from ...portfolio.store import KINDS
from ...site_settings import get_site_settings_store
from .apps import in_testing, on_store
from . import bp

ZAYCHESS_CURRENT_VERSION = "1.2"
ZAYCHESS_MIN_MACOS = "12.0"

HOME_NAME = "Jeremy Zay"
KIND_LABELS = {kind: kind.capitalize() for kind in KINDS}   # as static/home/src/interface.js shows them
# The outcome of a contact form posted without JavaScript (api.api_contact redirects here with it);
# the same words static/js/contact.js shows.
CONTACT_STATUS = {
    "sent": "Message sent. Thanks!",
    "missing": "Please fill in every field.",
    "failed": "Failed to send message. Please try again.",
}


# The homepage's two views of the same works: the scene and the list (static/home/src/view.js).
HOME_VIEWS = ("3d", "list")
VIEW_COOKIE = "view"


def _home_view() -> str:
    """The view asked for (?view=list), else the one the visitor last chose, else the scene."""
    for candidate in (request.args.get("view"), request.cookies.get(VIEW_COOKIE)):
        if candidate in HOME_VIEWS:
            return candidate
    return HOME_VIEWS[0]


@lru_cache(maxsize=4)
def _home_modules(static_folder: str) -> tuple[str, ...]:
    """The scene's modules (static/home/src), main.js first, for home.html to preload. probe.js
    is a test hook that app.js imports only when a test asks, so visitors never fetch it; gallery.js
    is fetched when a visitor goes for the themes."""
    names = [p.name for p in (Path(static_folder) / "home" / "src").glob("*.js") if p.name not in ("probe.js", "gallery.js", "blocks.js")]
    return tuple(sorted(names, key=lambda name: (name != "main.js", name)))


def _home_person() -> dict:
    """The name and the five links of the homepage and the contact page (relative where the
    destination is this site, so a local run stays local)."""
    return {
        "name": HOME_NAME,
        "links": [
            {"id": "resume", "label": "Résumé", "href": url_for("public.resume")},
            {"id": "writing", "label": "Writing", "href": url_for("public.blog")},
            {"id": "github", "label": "GitHub", "href": "https://github.com/Jerenemy"},
            {"id": "linkedin", "label": "LinkedIn", "href": "https://www.linkedin.com/in/jeremy-zay/"},
            {"id": "contact", "label": "Contact", "href": url_for("public.contact")},
        ],
    }


def _home_works() -> list[dict]:
    """The published works in loop order, as the scene reads them (static/home/src/content.js).
    An item saved before it had an href falls back to its image, as the old cards did; one with
    neither has nowhere to go and is left off the loop."""
    works = []
    for item in get_portfolio_store().list_items():
        href = item["href"] or (url_for("static", filename=item["image_full"]) if item["image_full"] else "")
        if not href:
            current_app.logger.warning("Portfolio item %r has no href or image; left off the homepage", item["id"])
            continue
        works.append({
            "id": item["id"],
            "title": item["title"],
            "kind": item["kind"],
            "kind_label": KIND_LABELS.get(item["kind"], ""),
            "line": item["line"],
            "href": href,
            "more_label": item["more_label"] if item["more_href"] else "",
            "more_href": item["more_href"] if item["more_label"] else "",
        })
    return works


@bp.get("/")
def index():
    works = _home_works()
    person = _home_person()
    settings = get_site_settings_store().get_settings()
    site_data = {
        "person": person,
        "works": [{key: w[key] for key in ("id", "title", "kind", "line", "href", "more_label", "more_href")} for w in works],
    }
    view = _home_view()
    # The list needs neither the scene's modules nor its theme: they are fetched when it is asked for.
    # As built, or, with a source newer than the build, as they are (app/assets.py).
    if manifest := assets.built():
        modules = [asset_url(f"home/built/{name}") for name in manifest["preload"]["list" if view == "list" else "scene"]]
    else:
        modules = [asset_url(f"home/src/{name}") for name in (_home_modules(current_app.static_folder) if view != "list" else ("view.js", "glyphs.js"))]
    response = make_response(render_template("home.html", works=works, person=person, site_settings=settings,
                                             site_data=site_data, home_view=view, home_modules=modules, home_built=bool(manifest)))
    if request.args.get("view") in HOME_VIEWS:   # kept for the next visit; view.js writes the same cookie, so it is not HttpOnly
        response.set_cookie(VIEW_COOKIE, view, max_age=60 * 60 * 24 * 365, samesite="Lax")
    return response


@bp.get("/health")
def health():
    """For the deploy's check and uptime monitors: it reads the homepage's data, so a site that
    can't read its portfolio or settings answers 500 here too."""
    _home_works()
    get_site_settings_store().get_settings()
    return {"status": "ok"}, 200, {"Cache-Control": "no-store"}


@bp.get("/contact", strict_slashes=False)
def contact():
    return render_template("contact.html", person=_home_person(), site_settings=get_site_settings_store().get_settings(),
                           status=CONTACT_STATUS.get(request.args.get("status", ""), ""))


@bp.get("/me")
def me():
    """The page about the person, the homepage's first block: what he is into, has done and works with."""
    return render_template("me.html")


@bp.get("/me/story")
def me_story():
    """Where he comes from: the personal pages behind /me, linked only from its foot."""
    return render_template("me_story.html")


@bp.get("/chatham")
def chatham():
    """The internship at Chatham Financial: the summer, and Curve Explorer."""
    return render_template("works/chatham.html")


@bp.get("/blog/chatham-financial-internship")
def chatham_post():
    """The internship was a post first; its address still leads to it."""
    return redirect(url_for("public.chatham"), code=301)


@bp.get("/game")
def game():
    return render_template("works/game.html")


@bp.get("/game/play")
def game_play():
    """The game's short address. Its page is static (static/asteroids/) and its paths are relative."""
    return redirect(url_for("static", filename="asteroids/index.html"))

@bp.get("/blog")
def blog():
    posts = get_blog_store().list_posts()
    return render_template("blog/index.html", posts=posts)


# Posts that moved into a work's page: the old address leads to the part that tells it now.
@bp.get("/blog/zaybot", strict_slashes=False)
def blog_zaybot():
    return redirect(url_for("public.zaychess", _anchor="zaybot"), code=301)


@bp.get("/blog/<slug>")
def blog_post(slug: str):
    if slug == "polydiff":   # the post became a part of /research
        return redirect(url_for("public.research", _anchor="polydiff"), 301)
    post = get_blog_store().get_post(slug)
    if post is None:
        abort(404)
    return render_template("blog/post.html", post=post)

@bp.get("/resume")
def resume():
    # serves the file from static/files/
    settings = get_site_settings_store().get_settings()
    filename = settings.get("resume_filename") or "resume.pdf"
    files_dir = current_app.config["SITE_FILES_DIR"]
    try:
        return send_from_directory(files_dir, filename, mimetype="application/pdf")
    except NotFound:
        if filename != "resume.pdf":
            return send_from_directory(files_dir, "resume.pdf", mimetype="application/pdf")
        raise
    
# The posters on the research page: each one's text is its portfolio item (editable in
# /admin/portfolio, unpublished so the homepage shows them as the one Research work); the year and
# the PDF's route are fixed here, and its picture is static/site/research/poster-<id>.webp. Newest first.
POSTERS = (
    ("diffusion", "2025", "public.poster_diffusion_2025"),
    ("reinforcement-learning", "2024", "public.poster_rl_2024"),
)


@bp.get("/posters", strict_slashes=False)
def posters():
    """The posters had a page of their own before /research."""
    return redirect(url_for("public.research", _anchor="posters"), 301)


@bp.get("/research", strict_slashes=False)
def research():
    store = get_portfolio_store()
    shown = []
    for item_id, year, pdf in POSTERS:
        item = store.get_item(item_id)
        if item is None:
            continue
        shown.append({**item, "year": year, "pdf": url_for(pdf)})
    return render_template("works/research.html", posters=shown)


@bp.get("/poster-rl-2024")
def poster_rl_2024():
    # serves the file from static/files/
    return send_from_directory(
        current_app.static_folder + "/files",
        "poster-rl-2024.pdf",
        mimetype="application/pdf"
    )
    
@bp.get("/poster-diffusion-2025")
def poster_diffusion_2025():
    # serves the file from static/files/
    return send_from_directory(
        current_app.static_folder + "/files",
        "poster-diffusion-2025.pdf",
        mimetype="application/pdf"
    )
    
@bp.get('/zaychess', strict_slashes=False)  
def zaychess():
    return render_template(
        'works/zaychess/zaychess.html',
        zaychess_current_version=ZAYCHESS_CURRENT_VERSION,
        zaychess_min_macos=ZAYCHESS_MIN_MACOS,
    )

@bp.get('/zaychess/support', strict_slashes=False)
def zaychess_support():
    return render_template(
        'works/zaychess/zaychess_support.html',
        zaychess_current_version=ZAYCHESS_CURRENT_VERSION,
        zaychess_min_macos=ZAYCHESS_MIN_MACOS,
    )

@bp.get('/zaychess/privacy', strict_slashes=False)
def zaychess_privacy():
    return render_template(
        'works/zaychess/zaychess_privacy.html',
        zaychess_current_version=ZAYCHESS_CURRENT_VERSION,
    )

@bp.get("/apps", strict_slashes=False)
def apps():
    return render_template("works/apps.html", on_store=on_store(), in_testing=in_testing())


@bp.get("/side-projects", strict_slashes=False)
def side_projects():
    return render_template("works/side-projects.html")


@bp.get('/eqoscan')  
def eqoscan():
    return render_template('works/eqoscan.html')

@bp.get('/moinllm')
def moinllm():
    return render_template('works/moinllm.html')

@bp.get('/deltalab')
def deltalab():
    return render_template('works/deltalab.html')


@bp.get("/favicon.ico")
@bp.get("/apple-touch-icon.png")
def icon():
    """The mark, for whatever asks for it by its usual address (pages name their own in partials/_theme.html)."""
    return send_from_directory(Path(current_app.static_folder) / "img" / "brand", request.path.lstrip("/"), max_age=86400)
