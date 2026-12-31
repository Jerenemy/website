# The homepage in Flask

**One copy of the code.** The runtime lives in `app/static/home/`: `src/` (plain ES modules,
no build step), `styles.css` (whose values come from the site's `static/site/tokens.css`, linked here as `site`), and a `package.json` that marks it ES
modules for Node. What draws it is `app/static/flint/`. Here `src`, `styles.css` and `flint` are relative symlinks to them, so this
demo, `tools/` (regress, shots, the proofs) and the harness run the production code.

**Data.** Works are the published items of `app/data/portfolio.json`, in `sort_order`, each
with `kind`, `line` and `href` (`app/portfolio/store.py`; older items load with empty
defaults), edited in `/admin/portfolio` (titles up to 24 characters). An eleventh work needs
no code. `data.js` is this demo's copy only (it keeps EAR, which the site ships unpublished
until `/ear/` answers).

**Page.** `GET /` renders `app/templates/home.html`, standalone (not `base.html`): exactly
the markup `src/interface.js` adopts (the body equals this `index.html` with relative links),
plus the works as JSON in `<script type="application/json" id="site-data">`. `src/content.js`
reads it, or imports `../data.js` when it is absent (this demo). `?n=` (at most 64),
`?nogl=1`, `?skipIntro=1` work on both. The head script takes the scene's layout only with
WebGL 2 and import maps, and gives it back to the list on any error before `window.__demo`
exists (a module that failed to load, resolve or evaluate); `/#contact` goes to `/contact`.
`home.html` preloads every module but `src/probe.js`, which the QA hooks import on demand.
If the markup drifts from the data, interface.js rebuilds the rail and warns in the console.
`GET /contact` renders `app/templates/contact.html` in the same type and greys, posting
through `static/js/contact.js` to `/api/contact` (form-encoded without JavaScript).

**The renderer.** The scene is drawn by Flint, `app/static/flint/flint.js`: one module on
WebGL 2 with no dependency, imported by its bare name (`flint`). `tools/build.mjs` bundles it
with the scene's modules; when the page falls back to the sources, its import map says where it is. It replaced
three.js r186 with the same pictures (the captures of every theme were compared pixel for
pixel). Its guide is `app/static/flint/README.md`. Three tools go with it: `tools/check-flint.mjs`
(its arithmetic and error tracing, in Node), `tools/check-themes.mjs` (every theme's shaders
built in a browser, a mistake named by theme, hook and line) and `window.__demo.drawn()`
(the frame as JSON, in any browser's console).

**Shipping.** The repository `.gitignore` is an allowlist; `app/static/home/**`, `app/static/flint/`, the
templates, `tests/test_home.py` and this folder (not `shots/`) have entries, and that test
fails if a needed file is ignored. nginx (`deploy/nginx/personal_website.conf`) gzips CSS,
JS, JSON and SVG over HTTP/2. Deploy and rollback: README, "Deploying the homepage".
