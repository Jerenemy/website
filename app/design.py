"""What every page's template needs to look like the rest of the site (templates/layout.html):
the active theme, the frame's name and links, and where the page sits in the loop of works.

The look itself is in static/site/tokens.css (every value) and static/site/site.css (every piece);
a theme is a folder, static/site/themes/<name>/: theme.css (the tokens it overrides) and, when
it also changes the homepage's world, scene.js (static/home/src/theme.js is the contract). The
site's theme is the one chosen in /admin/settings, else the SITE_THEME setting (chalk unless set;
"void" is tokens.css alone and the scene's own world); the switcher's order is chosen there too. Any page switches to another with ?theme=<name> (the switcher in every page's frame),
which a cookie keeps for the rest of the visit; choosing the site's own theme clears it. A theme folder holding a
file named `hidden` is kept out of the switcher but still answers to ?theme=<name>: a look in the
making, previewable by its URL.

The switcher holds only a few of them, the shelf (chosen in /admin/settings, else SHELF); every one
stands in the gallery that opens from it on the homepage (/?themes=all). A theme that comes in more
than one form (FORMS) has a picker of its own on the homepage: ?bending=<name>, and a cookie.
"""
from __future__ import annotations

import hashlib
import re
from datetime import date
from functools import lru_cache
from pathlib import Path

from flask import Flask, current_app, g, render_template, request, url_for

THEME_COOKIE = "theme"
DEFAULT_THEME = "void"   # the look with no folder: tokens.css alone (the site's own is SITE_THEME)
SHELF = ("chalk", "wood", "porcelain", "ukiyo", "elements")   # the switcher's, until others are ticked in /admin/settings

FORM_COOKIE = "bending"
ALL_FORMS = "all"        # every form at once, one to a block
# The forms a theme's blocks can take, gathered by element, the classic one of each first: the names its
# scene.js knows them by and the words the picker shows (templates/partials/_bending.html).
FORMS = {
    "elements": (
        ("Water", (("water", "Water"), ("ice", "Ice"), ("healing", "Healing"), ("plant", "Plant"), ("blood", "Blood"))),
        ("Earth", (("earth", "Earth"), ("crystal", "Crystal"), ("sand", "Sand"), ("metal", "Metal"), ("lava", "Lava"))),
        ("Fire", (("fire", "Fire"), ("blue-fire", "Blue fire"), ("lightning", "Lightning"), ("combustion", "Combustion"))),
        ("Air", (("air", "Air"), ("flight", "Flight"), ("spirit", "Spirit"))),
    ),
}


def _themes(static_folder: str) -> set[str]:
    """The themes on disk: every folder of static/site/themes with a theme.css."""
    return {p.parent.name for p in (Path(static_folder) / "site" / "themes").glob("*/theme.css")}


def hidden_themes(static_folder: str) -> set[str]:
    """The themes on disk that sit out of the switcher: those whose folder holds a `hidden` file."""
    return {p.parent.name for p in (Path(static_folder) / "site" / "themes").glob("*/hidden")}


def theme_scene(static_folder: str, theme: str) -> str | None:
    """Where the theme's scene.js is, for the homepage; None for one that keeps the void's own."""
    file = f"site/themes/{theme}/scene.js"
    return asset_url(file) if theme != DEFAULT_THEME and (Path(static_folder) / file).is_file() else None


def theme_names(static_folder: str, order: list[str] | tuple = ()) -> list[str]:
    """Every theme, the void included, hidden or not: those named in `order` first, in its order,
    then the rest (the void, then the others by name)."""
    known = [DEFAULT_THEME] + sorted(_themes(static_folder) - {DEFAULT_THEME})
    first = [name for name in dict.fromkeys(order) if name in known]
    return first + [name for name in known if name not in first]


def theme_shelf(static_folder: str, settings: dict) -> set[str]:
    """The few themes the switcher holds: those ticked in /admin/settings, else SHELF, never a hidden one."""
    open_ = set(theme_names(static_folder)) - hidden_themes(static_folder)
    return set(settings.get("theme_shelf") or ()) & open_ or set(SHELF) & open_


def theme_files(static_folder: str, theme: str) -> list[str]:
    """What a page in another theme needs that this one has not got, to be fetched while its link is only pointed at
    (templates/partials/_prefetch.html)."""
    folder = f"site/themes/{theme}"
    return [asset_url(f"{folder}/{name}") for name in ("theme.css", "head.js", "scene.js") if (Path(static_folder) / folder / name).is_file()]


@lru_cache(maxsize=64)
def _font_in(path: str, _mtime_ns: int) -> str | None:
    found = re.search(r'url\("([^"/:]+\.woff2)"\)', Path(path).read_text(encoding="utf-8"))
    return found.group(1) if found else None


def theme_font(static_folder: str, theme: str) -> str | None:
    """The face a theme's titles are set in, so that a page can ask for it at once: a browser learns of it only from the
    stylesheet, and only when it has something to write in it (templates/layout.html)."""
    css = Path(static_folder) / "site" / "themes" / theme / "theme.css"
    file = _font_in(str(css), css.stat().st_mtime_ns) if css.is_file() else None
    return asset_url(f"site/themes/{theme}/{file}") if file else None


def theme_choices(static_folder: str, current: str, order: list[str] | tuple = (), shelf: set[str] | None = None) -> list[dict]:
    """The themes to choose from, in the order chosen in /admin/settings: those on the shelf, for the
    switcher (templates/partials/_themes.html), or with none given all but the hidden, for the gallery.
    The current theme is always among them, so it reads as chosen. `ahead`: what its pages need (the switcher's alone)."""
    offered = set(theme_names(static_folder)) - hidden_themes(static_folder) if shelf is None else shelf
    return [{"name": name, "current": name == current, "ahead": theme_files(static_folder, name) if shelf is not None and name != current else []} for name in theme_names(static_folder, order)
            if name == current or name in offered]


def theme_gallery(static_folder: str, current: str, settings: dict, works: int = 0) -> list[dict]:
    """Every theme for the homepage's gallery (templates/partials/_gallery.html): its scene (None: the void's own stone), a still
    of its block, one from nearer by, a film of it turning and its air (design/homepage-demo/tools/theme-gallery.mjs makes them;
    None: its icon stands in), its air for every shape of window, its whole triangle as it is for so many works, and the ink that air is written on in."""
    def picture(name: str) -> str | None:
        file = f"site/gallery/{name}.webp"
        return asset_url(file) if (Path(static_folder) / file).is_file() else None

    return [{**row, "scene": theme_scene(static_folder, row["name"]), "still": picture(row["name"]), **{kind: picture(f"{row['name']}-{kind}") for kind in ("near", "turn", "sky")},
             "airs": theme_still(static_folder, row["name"]), "whole": picture(f"{row['name']}-whole-{works}"),
             **theme_world(static_folder, row["name"])}
            for row in theme_choices(static_folder, current, settings.get("theme_order") or ())]


# The shapes of window a theme's still is made for, narrowest first, and the widest window (width / height) each is for.
STILLS = (("tall", "55/100"), ("stout", "64/100"), ("tablet", "105/100"), ("square", "145/100"), ("wide", "170/100"), ("broad", None))


def theme_still(static_folder: str, theme: str) -> dict | None:
    """A theme's air with nothing in it yet, for the homepage's first moment (templates/home.html;
    design/homepage-demo/tools/stills.mjs makes them); None: it has none to show."""
    path = f"site/stills/{theme}-"
    if not (Path(static_folder) / f"{path}{STILLS[-1][0]}.webp").is_file():
        return None
    return {"path": path, "shapes": STILLS[:-1], "last": STILLS[-1][0]}


def _form_names(theme: str) -> set[str]:
    return {ALL_FORMS} | {name for _, forms in FORMS[theme] for name, _ in forms} if theme in FORMS else set()


def theme_forms(theme: str) -> dict | None:
    """The picker for a theme that comes in several forms, and the one chosen: ?bending=, else the cookie, else all."""
    known = _form_names(theme)
    if not known:
        return None
    chosen = next((name for name in (request.args.get("bending"), request.cookies.get(FORM_COOKIE)) if name in known), ALL_FORMS)
    elements = [{"name": forms[0][0], "label": label, "current": any(name == chosen for name, _ in forms),
                 "forms": [{"name": name, "label": word, "current": name == chosen} for name, word in forms]}
                for label, forms in FORMS[theme]]
    return {"chosen": chosen, "elements": elements}


@lru_cache(maxsize=32)
def _theme_meta(path: str, mtime: float) -> tuple[str | None, str | None]:
    """A theme file's `color-scheme` and `--bg`, for the <head>'s meta tags (None: not set there)."""
    css = Path(path).read_text(encoding="utf-8")
    scheme = re.search(r"color-scheme:\s*(light|dark)", css)
    bg = re.search(r"--bg:\s*(#[0-9a-fA-F]{3,8})", css)
    return (scheme.group(1) if scheme else None, bg.group(1) if bg else None)


@lru_cache(maxsize=64)
def _world(path: str, mtime: float) -> tuple[str | None, ...]:
    """The colour behind the homepage's scene in a theme file, the ink on it, and the colour of its light."""
    css = Path(path).read_text(encoding="utf-8")
    return tuple(found.group(1) if (found := re.search(rf"--{name}:\s*(#[0-9a-fA-F]{{3,8}})", css)) else None
                 for name in ("world-bg", "world-ink", "accent"))


def theme_world(static_folder: str, theme: str) -> dict:
    world = {"bg": "#050505", "ink": "#ffffff", "accent": "#ff4a1c"}
    files = [Path(static_folder) / "site" / "tokens.css"]
    if theme != DEFAULT_THEME:
        files.append(Path(static_folder) / "site" / "themes" / theme / "theme.css")
    for file in files:
        try:
            own = _world(str(file), file.stat().st_mtime)
        except OSError:
            continue
        world |= {key: value for key, value in zip(world, own) if value}
    return world


def theme_meta(static_folder: str, theme: str) -> dict:
    """The theme's colour scheme and page colour (its theme.css over tokens.css), so the browser's
    own chrome and first paint match the page before the stylesheets arrive."""
    scheme, bg = "dark", "#050505"
    files = [Path(static_folder) / "site" / "tokens.css"]
    if theme != DEFAULT_THEME:
        files.append(Path(static_folder) / "site" / "themes" / theme / "theme.css")
    for file in files:
        try:
            own_scheme, own_bg = _theme_meta(str(file), file.stat().st_mtime)
        except OSError:
            continue
        scheme, bg = own_scheme or scheme, own_bg or bg
    return {"scheme": scheme, "bg": bg}


@lru_cache(maxsize=512)
def _digest(path: str, mtime_ns: int, size: int) -> str:
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()[:10]


def asset_url(filename: str) -> str:
    """A stylesheet's or script's URL with its content in it (?v=<hash>), so a page never runs a
    file from another deploy: Cloudflare lets browsers keep /static/ for hours whatever nginx says,
    and one old module beside a new one stops the homepage's scene. This site serves them from
    /assets/, to be kept for a year (app/assets.py); EAR, which loads this file by itself, from /static/."""
    if "assets" in current_app.blueprints:
        from .assets import address
        return address(filename)
    file = Path(current_app.static_folder) / filename
    try:
        stat = file.stat()
        return url_for("static", filename=filename, v=_digest(str(file), stat.st_mtime_ns, stat.st_size))
    except OSError:
        return url_for("static", filename=filename)


def module_map(*folders: str) -> dict[str, str]:
    """Import map entries for the modules of static folders: `import './x.js'` inside them
    resolves to the plain URL, which the map turns into the versioned one."""
    plain = "assets.asset" if "assets" in current_app.blueprints else "static"
    names = [f"{folder}/{p.name}" for folder in folders for p in sorted((Path(current_app.static_folder) / folder).glob("*.js"))]
    return {url_for(plain, filename=name): asset_url(name) for name in names}


def prefetch_paths(works: list[dict], links: list[dict]) -> list[str]:
    """This site's own pages a visitor can go to next, for the browser to fetch when one is pointed
    at (templates/partials/_prefetch.html): never a file (the résumé) or another site."""
    hrefs = ["/", *(w["href"] for w in works), *(l["href"] for l in links if l["id"] != "resume")]
    own = [h for h in hrefs if h.startswith("/") and not h.startswith(("//", "/static/"))]
    return list(dict.fromkeys([*own, "/blog/*", "/me/*"]))


def _settings() -> dict:
    """The admin's site settings, or none if they cannot be read (a page must still render)."""
    from .site_settings import get_site_settings_store

    if "design_settings" not in g:
        try:
            g.design_settings = get_site_settings_store().get_settings()
        except Exception:
            current_app.logger.exception("Site settings unavailable for the theme")
            g.design_settings = {}
    return g.design_settings


def site_theme(static_folder: str, settings: dict) -> str:
    """The site's own theme: the one chosen in /admin/settings, else SITE_THEME, else the void
    (a name that is no theme on disk is passed over)."""
    known = _themes(static_folder) | {DEFAULT_THEME}
    for candidate in (settings.get("theme_default"), current_app.config.get("SITE_THEME")):
        candidate = (candidate or "").strip()
        if candidate in known:
            return candidate
    return DEFAULT_THEME


def _site_theme() -> str:
    return site_theme(current_app.static_folder, _settings())


def _only_pointed_at() -> bool:
    """The browser asks for this page in case it is wanted (partials/_prefetch.html): nothing is chosen by that."""
    return request.headers.get("Sec-Purpose", "").startswith("prefetch")


def _requested_theme() -> str:
    """The theme for this request: a ?theme= preview, the visitor's kept preview, or the site's."""
    known = _themes(current_app.static_folder)
    for candidate in (request.args.get("theme"), request.cookies.get(THEME_COOKIE)):
        if candidate == DEFAULT_THEME or candidate in known:
            return candidate
    return _site_theme()


def _work_nav(works: list[dict]) -> dict | None:
    """This page's place among the works, when it is one (or one of its own pages, such as
    /sonar/support for /sonar): its number, the total, and its neighbours in the loop."""
    path = request.path.rstrip("/") or "/"
    for i, work in enumerate(works):
        href = work["href"].rstrip("/")
        if not href.startswith("/") or href == "":
            continue
        if path == href or path.startswith(href + "/"):
            n = len(works)
            return {
                "work": work,
                "no": i + 1,
                "total": n,
                "prev": works[(i - 1) % n] if n > 1 else None,
                "next": works[(i + 1) % n] if n > 1 else None,
                # The homepage opens its loop at the work named in the hash (static/home/src/main.js).
                "index_href": url_for("public.index") + ("#" + work["id"] if i else ""),
            }
    return None


# The works gathered on a page of their own (/apps, /side-projects) instead of having a place in the loop,
# and the page that holds each. A path here is still a public page: app/seo.py lists it with its holder.
PARTS = {"/zaychess": "/apps", "/skylight": "/apps", "/eqoscan": "/side-projects", "/game": "/side-projects"}


def _part_of(works: list[dict]) -> dict | None:
    """The gathering page this page belongs to, when that is one of the published works."""
    holder = next((holder for path, holder in PARTS.items() if request.path == path or request.path.startswith(path + "/")), None)
    return next((work for work in works if work["href"] == holder), None) if holder else None


def init_app(app: Flask) -> None:
    app.config.setdefault("SITE_THEME", DEFAULT_THEME)

    @app.context_processor
    def design_context() -> dict:
        # Imported here: the public blueprint owns the works and the frame's links.
        from .blueprints.public.routes import _home_person, _home_works

        theme = _requested_theme()
        try:
            works = _home_works()
        except Exception:   # a page must render even if the portfolio cannot be read
            current_app.logger.exception("Works unavailable for the page frame")
            works = []
        static_folder = current_app.static_folder
        settings = _settings()
        frame = _home_person()
        return {
            "asset_url": asset_url,
            "module_map": module_map,
            "prefetch_paths": prefetch_paths(works, frame["links"]),
            "site_theme": theme,
            "theme_unkept": "theme" in request.args and _only_pointed_at(),   # the page has it kept once it is shown (_prefetch.html)
            # What a theme must settle before first paint (partials/_theme.html).
            "site_theme_head": asset_url(f"site/themes/{theme}/head.js") if (Path(static_folder) / "site" / "themes" / theme / "head.js").is_file() else None,
            "site_theme_css": None if theme == DEFAULT_THEME else asset_url(f"site/themes/{theme}/theme.css"),
            "site_theme_font": theme_font(static_folder, theme),
            # The scene's side of the theme (static/home/src/theme.js loads it); None: the scene's own world.
            "site_theme_scene": theme_scene(static_folder, theme),
            "site_themes": theme_choices(static_folder, theme, settings.get("theme_order") or (), theme_shelf(static_folder, settings)),
            "theme_gallery": lambda works=0: theme_gallery(static_folder, theme, settings, works),   # the homepage's alone
            "site_forms": theme_forms(theme),
            "home_still": theme_still(static_folder, theme),
            "site_theme_meta": theme_meta(static_folder, theme),
            "frame": frame,
            "work_nav": _work_nav(works),
            "part_of": _part_of(works),
            "year": date.today().year,
        }

    @app.errorhandler(404)
    def not_found(_error):
        return render_template("error.html", code="404", heading="Nothing here"), 404

    @app.errorhandler(500)
    def broke(_error):
        try:
            return render_template("error.html", code="500", heading="Something broke"), 500
        except Exception:  # the frame itself may be what broke
            return "Something broke.", 500

    @app.after_request
    def keep_form(response):
        form = request.args.get("bending")
        if form == ALL_FORMS:
            response.delete_cookie(FORM_COOKIE)
        elif form and any(form in _form_names(theme) for theme in FORMS):
            # static/home/src/bending.js writes the same cookie, so it is not HttpOnly.
            response.set_cookie(FORM_COOKIE, form, max_age=60 * 60 * 24 * 30, samesite="Lax")
        return response

    @app.after_request
    def keep_theme_preview(response):
        chosen = request.args.get("theme")
        if chosen is None or _only_pointed_at():
            return response
        if chosen == _site_theme():
            response.delete_cookie(THEME_COOKIE)
        elif chosen == DEFAULT_THEME or chosen in _themes(current_app.static_folder):
            response.set_cookie(THEME_COOKIE, chosen, max_age=60 * 60 * 24 * 30, samesite="Lax", httponly=True)
        return response
