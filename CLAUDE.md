# Claude instructions for this site

## Writing for the site

Any text written for the website (page copy, blog posts in `app/blog_posts/`, portfolio
descriptions in `app/data/portfolio.seed.json`, meta descriptions, alt text, form and status
messages) goes through the humanizer skill (https://github.com/blader/humanizer) before it
lands. Run `/humanizer` on the draft, or follow its SKILL.md if the slash command is not
installed, and ship only the final rewrite.

Exceptions:

- `app/templates/me_story.html`, the personal story behind /me's "Elsewhere" section. Jeremy
  wrote it himself: never rewrite or "clean up" its text.
- Code, commands, file paths, data and link targets inside the text stay as they are.

## The homepage's scene and its themes

The scene is drawn by Flint (`app/static/flint/flint.js`, guide in the README beside it), not three.js.
After changing a theme's `scene.js` or a shader in `app/static/home/src/`, run
`node design/homepage-demo/tools/check-themes.mjs` (add `--themes <name>` for one): it builds every
shader in a headless browser and reports a mistake by theme, hook and line. `window.__demo.drawn()`
gives the frame as JSON in the browser. A change that is meant to leave the pictures alone is checked
with `tools/pictures.mjs --out after --against before`, and what a look costs with
`tools/profile.mjs --gpu` (per draw, in ms on the card). Each tool takes `--gpu` to draw on the
machine's own graphics card.

## Portfolio data

`app/data/portfolio.json` is the server's live file and is not in git; /admin/portfolio writes
it. Edit `app/data/portfolio.seed.json` instead. After deploying, a change to a work's words
reaches the live site only through `flask --app app portfolio-copy`, run on the server. Order and
publishing are changed in the admin.

## Deploying

Merging to `main` deploys. `.github/workflows/deploy.yml` runs the tests on every pull request and
push, and a passing push to `main` runs `~/server/bin/deploy website` on the server (from the
private `Jerenemy/server` repo). That fast-forwards `/home/jzay/personal_website`, restarts
`personal_website` (and `ear_service` or `attack_target_network` when their folder changed and they
were running) and rolls back if `/health` stops answering. Check the run with
`gh run list --workflow deploy.yml`. A deploy stops untouched if the fast-forward would clash. It
does not run `flask portfolio-copy`, install dependencies, or change nginx; those are still manual
(see "Portfolio data" above and the README).

## Server

Connect with `ssh jzay@jeremyzay.com`. It runs this site, KArchive, `tran_website`, the job bot and
EAR, and has 2 GB of RAM, so check `ss -ltnp` before picking a port. `sudo` needs a password except
for the commands in its NOPASSWD list.

`Jerenemy/server` is the map of every project, port and domain. Add a row there before using a new port.
