# The site's design system

One look for every page. The homepage scene is the reference; every other page speaks its
language: near-black ground, neutral greys, one family in two voices, hairlines instead of
boxes, numbers for order, and **one point of colour per page that means "you are here"**.

## Where everything lives

| File | What it holds | Change it to… |
| --- | --- | --- |
| `static/site/tokens.css` | **Every value**: colour, type, space, radii, motion. | change the feel of the whole site, homepage included. |
| `static/site/themes/<name>/` | A theme: `theme.css` (only the tokens it overrides) and, when it changes the homepage's world, `scene.js` (its material, air, light and dust: `static/home/src/theme.js` is the contract), with any fonts or textures it ships. | add a look (a `theme.css` alone is enough for a tokens-only theme). |
| `static/site/site.css` | Every piece (head, sections, lists, actions, devices, forms, tables, pager, motion). No values of its own. | change how a piece is built. |
| `static/site/site.js` | Arrival (reveal) and leaving (page fade where View Transitions are missing). | change the motion's logic (timings are tokens). |
| `static/site/works/<work>.css` | A work's *rendering of itself* (an app screen), scoped to `.app-<work>`. | draw a product. |
| `static/site/works/<work>.js` | What moves in that rendering (Zaychess: its loose pieces and its search). | move a product. |
| `static/site/research.css`, `static/site/research/` | /research's own look (clay) and what moves on it: the p53 pocket, the papers on the table, and Polydiff running in the page. | redraw them. |
| `templates/layout.html` | The page: head, frame, main, pager, foot. | change every page's skeleton. |
| `templates/partials/_ui.html` | The pieces as Jinja macros. | add a piece. |
| `templates/partials/_theme.html` | The icon, the tokens and the active theme, for any `<head>`. | — |
| `templates/partials/_themes.html` | The theme switcher: every theme on disk, the current one marked; in every page's foot, and behind a button in the homepage's corner. | — |
| `templates/partials/_theme_icon.html` | Each theme's block, as the switcher shows it; a theme with none drawn gets a plain cube. | — |
| `app/design.py` | The active theme, the switcher's rows, the frame's links, the page's place in the works loop. | — |

### Themes

* Default: `SITE_THEME` in the environment, `chalk` when unset (`void` = `tokens.css` alone, and the
  scene's own world).
* Switching: the switcher in every page's frame, or `?theme=<name>` on any URL; a cookie keeps it for
  the visit, and choosing the site's own theme clears it. The standalone demo (`design/homepage-demo`)
  takes the same `?theme=<name>` (without one it shows the void).
* New theme: a folder `themes/<name>/` with a `theme.css` whose `:root { … }` overrides only what
  changes; it appears in the switcher at once (an empty file named `hidden` beside it keeps it
  out of the switcher while `?theme=<name>` still shows it). The homepage's interface is drawn in `--world-*`
  over the scene's air, so a theme whose air is bright sets them dark (`--world-bg` is also what
  the canvas fades from and to, so it should sit near the air's tone), and the light in the scene
  is `--accent`.
* A theme that changes the **world** (the blocks, the air, the light, the dust) adds a `scene.js`
  beside its `theme.css`: a plain ES module with no imports, exporting `{ config, glsl, body, paint }`.
  `config` lays values over `static/home/src/config.js` by name (the key light, the mist, the halo,
  the motes…); `glsl` holds up to five shader chunks, `glyph` (how a work's glyph is made in that material), `surface` (the blocks' material, and optionally
  `surfaceCover`, which carves the blocks' outline: rounded corners, a lumpy edge), `air`, `light`
  and `mote`, each a function of a documented struct. The contract, the structs and
  the void's own implementations (the reference for each hook) are in `static/home/src/theme.js`.
  Fonts and textures a theme needs live in its folder and ship with it (the repository's
  `.gitignore` allowlists `themes/**`). What a theme must keep: the paradox rule (no surface may
  depend on distance along the view), the three face tones, one light.
* A theme whose blocks are **not boxes** exports a `body` as well, and `static/home/src/body.js` draws
  it in place of the stone. `kind: 'soft'` takes a signed distance (`shape`) and melts each block into
  its neighbours: they neck, stretch, let go and ripple as the blocks move (`jelly`). `kind: 'mesh'` takes a
  function that builds each block from rounded boxes and studs (`lego`). Both light themselves in
  one chunk, `look`. A theme without a `body` is drawn exactly as before.

### Glyphs

Every work's block carries its own glyph, on the tread, in the theme's material: cut into stone and wood, cut or inlaid in each kind of block in Minecraft, printed on a Lego tile, set inside the jelly. The drawings are in
`static/home/src/glyphs.js`, by the work's **id**, so neither the order in `/admin/portfolio` nor a trade on the
page changes whose glyph is whose. An id with no drawing gets one made from the id, the same every time.

To draw one, add an entry there: a few strokes and exactly one dot, on 24 units, the dot being what the work is
about. `node design/homepage-demo/tools/check-glyphs.mjs` checks the rules. A work's number is in the caption and
the rail, never on the block. A new theme gets the cut glyph without doing anything; it can draw its own with
`glsl.glyph`, or, with a `body`, by calling `glyphAt` in its `look`.

## Rules

1. **No raw values outside `tokens.css`.** A page or a piece never writes a colour, a font, a
   size or a duration; it uses a token. (The one exception: a work's rendering of itself.)
2. **Two voices.** The LABEL (`.label`; 11 px, uppercase, tracked) names, numbers and navigates.
   The TEXT (sentence case) is read. Titles are TEXT, large and light (`--title-weight`).
3. **One hue, once.** `--accent` appears only as the `.here` dot in the page's head: the
   homepage's light, carried onto the page it led to. Never on text, never on a button.
4. **Lines, not boxes.** Sections are divided by `--rule`; things to act on sit on a `--hair`.
   No cards, no fills behind text, no shadows except a device's.
5. **Numbers for order.** Sections, points and list rows are numbered `01, 02…` in the label voice.
6. **One action style.** `ui.open(...)` (the homepage's OPEN): a label on a hairline with the
   arrow that leaves. There are no filled buttons.
7. **Every page opens the same way** (`ui.head`): where it sits, the title, its one line, its
   actions. A work's page is placed in the loop automatically (`NN / NN · KIND`).
8. **Nothing without a reason.** No taglines, no decoration, no emoji.

## Showing the work

A page about a product may render the product itself. The rendering sits in a neutral device
(`ui.show(..., device="window" | "phone" | "plain")`) and **inside the device** the product may
wear its own colours and type, styled in `static/site/works/<work>.css` and scoped to
`.app-<work>`. Outside the device, the page is the site's. Screenshots go in the same devices.

## Building a page

```jinja
{% extends "layout.html" %}
{% import "partials/_ui.html" as ui with context %}  {# with context: the pieces read work_nav #}
{% block title %}Name · Jeremy Zay{% endblock %}
{% block description %}One sentence for search and previews.{% endblock %}
{% block content %}
  {% call ui.head("Title", line="The one line.") %}
    {{ ui.open("https://…", "App Store", external=True) }}
  {% endcall %}
  {{ ui.tabs([(url, "Overview", True), (url2, "Support", False)]) }}   {# a work with pages of its own #}

  {% call ui.sect("01", "Section name") %}
    <h2 class="sect__title">A sentence that heads it.</h2>
    <div class="prose"><p>…</p></div>
  {% endcall %}

  {% call ui.show("02", "Feature", "One or two sentences.", device="window", flip=True) %}
    <img src="…" alt="…">
  {% endcall %}
{% endblock %}
{% block foot %}<ul><li><a href="…">Privacy</a></li></ul>{% endblock %}
```

Pieces available inside sections (all in `site.css`):

* `.prose`: reading text (paragraphs, `h2`, `h3`, lists, quotes, code, tables); `.lede` for the
  first paragraph.
* `.points`: three or four numbered claims side by side (`<ol class="points"><li><span class="no">01</span><h3>…</h3><p>…</p></li>`).
* `.index`: a numbered list of rows (`.index__row` > `.index__no`, `.index__title`, `.index__meta`,
  `.index__line`); rows that are links slide on hover. As an FAQ: `<details class="index__item">`
  with the row as its `<summary>` and the answer in `.index__answer`.
* `.facts`: key / value pairs (`<dl class="facts"><div><dt>…</dt><dd>…</dd></div>`).
* `.form` > `.field` (label + input on a hairline), `.open.send` to submit, `.status` for the outcome.
* `.table`: data tables.
* `.figure` with `figcaption` (`<span class="no">FIG 01</span><span class="t">…</span>`); `.figure--photo`
  keeps a photograph within the screen's height (its `img` gives `style="--ratio: 3 / 2"`).
  `.figure--inset` draws one at a snapshot's size (`--inset`) inside reading text.
* `.pair`: a large figure with its words beside it (`<div class="pair"><figure>…</figure><div>…</div></div>`); the words stay in view.
* `ui.pdf_figure(pdf, image, alt, …)`: a figure drawn from its PDF's first page by pdf.js, sharp at any
  density and zoom, its image standing in until then; the page loads `site/pdf-figure.js` as a module.
* `.actions`: a row of `ui.open` actions inside a section.
* `.note`, `.small`, `.link` (an inline link outside `.prose`).

Mark anything that should rise into place with `data-reveal` (the macros already do).

## Things drawn in points

`field/` draws anything as a cloud of points that condenses out of noise. `forms.js` holds the shapes (a
function each: board, sonar, asteroids, qr), `field.js` moves the points between them (WebGL 2, no
library), and `figure.js` puts one beside a page's title: `ui.head("Title", form="board")`. To draw a new
work, add a function to `FORMS`, and its `REACH` if it is wider than it is tall.

## /me: words that close from one angle

/me (`exhibit.css`, `exhibit.js`) is one hall, the homepage's air in every theme, and the scroll turns the visitor
through it. Each `.room` pins its words while its title stands; a `.wall` is a few words or a list between rooms.
A title is blocks of the theme's stone, hung near and far along the line of sight, so that they are the word from one
angle and loose stones from any other: the homepage's impossible triangle, in letters. `field/stones.js` draws them
(WebGL 2, no library, no mesh: each letter is a distance field and each block a slab the fragment walks through).

* All of its words are in `templates/me.html`, and the page is whole without WebGL, scripts or motion: the titles are
  then plain letters filled with their first three pictures (`--still`), and under reduced motion the stones stand closed.
* The stones fill the title's own box (`.room__title`), whatever its shape: `lay` picks the width of letter that fits. The
  type is Archivo (SIL Open Font License, `fonts/`). `--e`, `--st` and `--pull` set only the plain letters.
* A title's pictures are its `data-film`, by name, from `static/img/me/`: `x.webp` (960 x 640) and `x-s.webp`
  (600 x 400, for phones). The first ones are on the faces as the word closes; the rest are on the backs, and the blocks
  turn over as the visitor scrolls on. Use only real pictures of the work that are already public, and prefer ones with
  colour to the edge: a white one is lost on pale stone.
* A theme sets the hall (`--hall-top`, `--hall-foot`) and the stones (`--stone-kind`, `--stones`): see `tokens.css`.
* The light (`.light`) is the page's one point of colour. It sits in a room's ring when its word stands closed.
* Everything is drawn on one canvas fixed behind the page, and only while something moves. Where a card cannot keep
  up, it is drawn less sharp (`sharp` in `exhibit.js`).

## Motion

Between pages the frame (name and links) holds still while the rest of the old page fades
(`--t-fast`) and the new one arrives in reading order, each piece rising `--rise` a
`--stagger` apart (`--t-slow`). Browsers with cross-document View Transitions do the leaving
themselves; others get the same fade from `site.js`. A page reached through the homepage's door
rises out of the void. Under reduced motion nothing moves.
