# The site's design system

One look for every page. The homepage scene is the reference; every other page speaks its
language: near-black ground, neutral greys, one family in two voices, hairlines instead of
boxes, numbers for order, and **one point of colour per page that means "you are here"**.

**The window's height.** No stylesheet uses `vh`, `svh` or `dvh`: on some phones they change while the page scrolls, and
everything sized in them jumps. Write `calc(100 * var(--vh, 1vh))` (the window with the browser's bar showing), and in a
script `steadyHeight()` in place of `innerHeight`. `templates/partials/_steady.html` sets both and says why; a page with
a head of its own includes it before its stylesheets.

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
  changes; it appears among All themes at once, and in the switcher when it is ticked in `/admin/settings` (an empty file
  named `hidden` beside it keeps it out of both while `?theme=<name>` still shows it). The homepage's interface is drawn in `--world-*`
  over the scene's air, so a theme whose air is bright sets them dark (`--world-bg` is also what
  the canvas fades from and to, so it should sit near the air's tone), and the light in the scene
  is `--accent`.
* A theme may set its own titles in `--font-title` (display headings only; running text keeps `--font`): declare the
  `@font-face` in its `theme.css` and keep the font and its licence in the folder.
* A theme that changes the **world** (the blocks, the air, the light, the dust) adds a `scene.js`
  beside its `theme.css`: a plain ES module with no imports, exporting `{ config, glsl, body, paint }`.
  `config` lays values over `static/home/src/config.js` by name (the key light, the mist, the halo,
  the motes…); `glsl` holds up to five shader chunks, `glyph` (how a work's glyph is made in that material), `surface` (the blocks' material, and optionally
  `surfaceCover`, which carves the blocks' outline: rounded corners, a lumpy edge), `air`, `light`
  and `mote`, each a function of a documented struct. The contract, the structs and
  the void's own implementations (the reference for each hook) are in `static/home/src/theme.js`.
  After changing a theme's GLSL, `node design/homepage-demo/tools/check-themes.mjs --themes <name>` builds its shaders in a
  browser and names a mistake by hook and line (`static/flint/README.md`, which also has what a see-through or marched look
  can ask of the renderer: what is behind it, a pass at a smaller size, and what each draw costs).
  Fonts and textures a theme needs live in its folder and ship with it (the repository's
  `.gitignore` allowlists `themes/**`). What a theme must keep: the paradox rule (no surface may
  depend on distance along the view), the three face tones, one light.
* A theme whose blocks are **not boxes** exports a `body` as well, and `static/home/src/body.js` draws
  it in place of the stone. `kind: 'soft'` takes a signed distance (`shape`) and melts each block into
  its neighbours: they neck, stretch, let go and ripple as the blocks move (`jelly`). `kind: 'mesh'` takes a
  function that builds each block from rounded boxes, studs and carved solids (`lego`, `worlds`). Both light themselves in
  one chunk, `look`. A theme without a `body` is a stone's box, with its own `surface`.

### All themes

The switcher's last button opens the gallery (`templates/partials/_gallery.html`, `static/home/src/gallery.js`): the triangle
comes apart and each block glides to a place of its own as one of another theme. The one pointed at makes a quarter turn in front
of a round of its own air, and can be dragged and let go; on a phone a finger held on one turns it. When one is chosen its round
opens until it is the page, every block it reaches turns into one of the chosen, and they fly together into its triangle. The new page
begins with a picture of that triangle in the same place, and the live scene comes up over it (`static/home/src/carried.js`), so
nothing is seen of the change of page.

Nothing is drawn in WebGL there. The blocks are the themes' real ones, but as pictures and films made ahead, because building a
theme's shaders can freeze a page for a second. For each theme `static/site/gallery/` holds:

* `<theme>.webp`: its block, and `<theme>-near.webp`, the same larger, for when it is chosen;
* `<theme>-turn.webp`: a sheet of 24 pictures of it making a quarter turn, fetched while the visitor looks about (with a finger: only
  the one it rests on);
* `<theme>-sky.webp`: its air;
* `<theme>-whole-12.webp`: its whole triangle with nothing round it and no marks on it, for a site that shows 12 works. **The number of
  works is the number of blocks**: when it changes, make these again (`--whole-only --works 13`) and take the old ones away. Until then
  the one block that was chosen is carried over by itself, and lands in the triangle when the scene is ready.

`static/home/src/blocks.js` builds one corner block of each with the same code as the homepage, for these pictures only. Make them
again when a theme's look changes:

    node design/homepage-demo/tools/theme-gallery.mjs wood --url http://localhost:5055

The scene behind sleeps while the gallery is open, and on a page opened at `?themes=all` it is not fetched until the gallery is
closed. What every part of it costs, the way in, rest, pointing, the way out and a choice, is checked on a slowed-down computer and phone by

    node design/homepage-demo/tools/gallery-speed.mjs --url http://localhost:5055

A theme without pictures stands there as its icon. Which corner a theme shows is `TAKEN` in `static/home/src/taken.js`.

### What a page loads

Pages ask for files at `/assets/<file>?v=<its contents>` (`app/assets.py`), which a browser keeps for a year; a stylesheet loses its
comments on the way. The homepage's modules, the themes' `scene.js` and Flint go out built, a few small files made by

    npm ci --prefix design/homepage-demo && node design/homepage-demo/tools/build.mjs

which are in git (`static/home/built/`): the server builds nothing. Run it after any change to `static/home/src/` or a theme's
`scene.js`, and after a merge that touches either (take whichever side of `built/`, then build). Until then the page falls back to the
sources, so work in progress needs no build; `tests/test_assets.py` is what stops an old build from being deployed.

The homepage opens on a still of the theme's air (`static/site/stills/`), with the live scene faded in over it. When a theme's air changes:

    node design/homepage-demo/tools/stills.mjs wood --url http://localhost:5000

### A theme in several forms

`elements` can be made of any one kind of bending. The names and their grouping are `FORMS` in `app/design.py`, in the same order as `FORMS`
in the theme's `scene.js` (a test compares them). The picker is `templates/partials/_bending.html`; `static/home/src/bending.js` passes the
choice to the scene's `choose(name, { block, calm })`, which changes the blocks without a reload, starting from `block`. A cookie keeps it.

### Light and shadow

Shadows are cast by hand, never by a shadow map, because of the paradox rule. Each block knows its neighbours in the
loop, and across the seam they stand where the picture shows them, so the shading closes on itself too.

* **The stone** (`monument.js`) and **mesh bodies** (`body.js`) both take a soft shadow of the key from their neighbours.
  `SHADING.cast` is how dark it is, `SHADING.castSoft` how wide its edge.
* A mesh `look` gets the key's shadow through `keyTone`, and the light's as `b.seen`: multiply what the light adds to a
  face by it. `neighbourShade` darkens the groove where two rounded edges meet. `mirrorOpen(b, n)` says how much of the
  room a glossy face can see past its neighbours.
* The renderer takes the neighbours for rounded boxes. Give the theme's `body` a `round` (the radius of its edges, in beams)
  and a `seat` (how far inside its box it stands), or the grooves will be shaded in the wrong place.
* `kit.tenon({ deep, long, part })` puts a joint between a block and the one before it, so rounded blocks are held
  together and no air shows between them. Wood has a walnut tongue there, porcelain a bead of gold.

### Blocks that are seen through

* **Clear** (`body.clear: true`): the `look` may ask `airBehind(bent)` for the air behind the block, `bent` screens to the side.
  The air is already painted aside, so refraction costs a read, not a second picture. `cross_` follows the ray in at the skin and out
  at the far side, and `besideThat` says which neighbour stands there, so the next block shows through too. Water, ice, crystal,
  glass and jelly are clear.
* **No body at all** (`body.sheer`): the block is drawn as strands of light, and as a volume the ray is walked through: lightning,
  fire, air, healing. `sheer.of` says which blocks, so solid and bodiless ones can stand in one triangle. Their marks are drawn
  in the same way, and must stay readable against both the brightest and the darkest part of the air.

The hooks and what each is given are in the header of `static/home/src/theme.js`. Skip the empty part of a volume before asking the
noise for anything: `sheer.few` leaves out strands a kind of block does not need, and `sheer.lite` is what a phone gets.

### Speed

`design/homepage-demo/tools/speed-budget.json` says what a frame of each theme may cost, and `tools/bench.mjs` checks it:

    node design/homepage-demo/tools/bench.mjs --url http://localhost:5000
    node design/homepage-demo/tools/bench.mjs --url http://localhost:5000 --phone

`--phone` measures the picture a phone gets, against its own budgets, and how long the page takes to open on a processor four
times slower. Give it a few themes at a time (`--themes worlds,glass`), and nothing else to do on the machine.

The cost is in units: the frame's time over the time the same machine takes for a fixed drawing. That makes the
numbers comparable between machines. `--against old.json` compares with a run saved by `--save old.json`, and `--gpu` uses the
real graphics card. On a phone, or in any browser, `await __demo.cost()` in the console gives milliseconds for the page it is on.

What keeps a frame cheap, and what a new theme should not undo:

* The air is painted aside, a band a frame, and shown when a picture is whole (`backdrop.js`). It moves about ten times a
  second, so draw nothing fast in `airAt`.
* At rest a new picture is drawn 24 times a second, the grain's own rate, and the page sleeps in between (`frame.js`). Any
  touch wakes it for the next frame. While things settle, a frame that would show nothing new is not drawn (`sight.js`): a new
  thing that moves on its own has to be named in `differs`, or it moves at 24.
* A machine that cannot keep up draws motion in fewer pixels and the picture at rest in all of them (`pace.js`).
* A touch device gets less of everything (`src/lite.js`): it starts at 1.5 pixels to the point and goes up only if its frames
  are quick (`pace.js`), its blocks have fewer triangles, and a look can test `LITE` to leave something out.
* What is the same for every pixel of a block is worked out once, in script, and read from the state texture.
* Mesh blocks are drawn nearest first, and in a block the nearest faces first, so a core under its bricks costs nothing.
  While they stand square their backs are not drawn at all.
* A picture of many layers in `airAt` is asked for from the front: start at the nearest layer, keep how much is still open, and
  stop where one covers the pixel (`worlds`, `elements`). Skip a small thing outside its own reach before working it out.
* Skip with an `if` around the work. A loop that finds nothing to do on each turn still costs all its turns.
* The kit gives a round no more segments than can be seen, and leaves out the rows of a carved face where nothing bends.
* `valueNoise3` gives three noises for little more than the price of one. A `look` with several faces should work out only
  the one it is on.

`tools/feel.mjs` measures the other half, what a hand feels: pictures and pixels a second at rest, in a sweep, a drag and a
scroll, and the wait from an event to the picture after it.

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
function each: board, sonar, asteroids, qr, ear, reel), `field.js` moves the points between them (WebGL 2, no
library), and `figure.js` puts one beside a page's title: `ui.head("Title", form="board")`. To draw a new
work, add a function to `FORMS`, and its `REACH` if it is wider than it is tall.

## /apps and /side-projects

Works that share one place on the homepage. /apps is a cube for each app
(`works/apps.js` moves them, `works/cubes.js` draws them in plain WebGL 2 with no library, which is what makes the page quick on
a phone): bodies that hang, spin when brushed, can be thrown, and open their app when pressed. Each starts as the flat icon of
the page and swells into a cube in its place. The list is
`app/blueprints/public/apps.py`, and an app moves from TestFlight to App Store by itself when its page's
blueprint gets a `STORE_URL` (then change the count on /me; a test checks it). Each has two pictures here:
`apps/<id>-cube.webp`, its icon at 512 px carried out to square corners, and `apps/<id>-relief.webp`, 256 px and
lossless, how steeply the icon's drawing rises to the right (red) and upwards (green), as
0.5 + 0.5 * sign * sqrt(slope / 26). `LOOK` in `apps.js` says how far each is raised and how it shines.

/side-projects is one drawing in points (`field/`) that becomes whichever project is being read. Its canvas is the whole window
wide and behind the words, so no edge cuts the points off, and it can turn back at any moment of a change. `PARTS` in `app/design.py` says which pages belong to which, for the link back and the sitemap.

## /me: from noise to a shape

/me (`me.css`, `templates/me.html`) says who he is, not what he made: that is the homepage's. It is one story told
twice with his own diffusion model (`research/denoiser.js`), flat, in the page's ink. His words for it: intentional, not
trying too hard, and up to the standard of the site's other pages.

* The print (`me.js`) runs from edge to edge under his name and photograph. Shapes come in as noise on the left and leave
  as hexagons on the right, without end; the pointer turns what it passes back towards noise.
* His years (`silk.js`) scroll past one run of the model, all its steps laid over each other like cloth. It has got as far
  as the reader has: noise at the first year, the finished hexagon at the last.
* `field/polydiff.js` is what the two share: the model in a worker, the walk through the noise, and when they run. They
  stop out of view and when paused. With reduced motion, or no script, both are the still drawings of
  `partials/_me_print.html`.
* Plain names, not sentences or taglines. No molecules. Nothing that /me/story already says.

## Motion

Between pages the frame (name and links) holds still while the rest of the old page fades
(`--t-fast`) and the new one arrives in reading order, each piece rising `--rise` a
`--stagger` apart (`--t-slow`). Browsers with cross-document View Transitions do the leaving
themselves; others get the same fade from `site.js`. A page reached through the homepage's door
rises out of the void. Under reduced motion nothing moves.
