#!/usr/bin/env node
// Every theme's shaders, built in a real browser, and what the renderer says of them:
//   node tools/check-themes.mjs [--themes a,b] [--url http://localhost:5000] [--chrome /path/to/chrome] [--gpu] [--json] [--strict]
//
// A theme is GLSL handed to the scene as strings (src/theme.js), so a mistake in one shows only when a browser
// compiles it, and then as a line number in a shader nobody wrote by hand. This opens each theme's page, on a desk
// and on a phone (which takes the scene's lighter ways), and asks the renderer what it drew (window.__demo.drawn():
// static/flint/flint.js describe). A shader that did not build is given against the piece it is in and the line
// there, with the lines round it:
//
//   shader error in draw "bodies" (fragment): theme wood: body.look, line 6: 'lime' : undeclared identifier
//     at app/static/site/themes/wood/scene.js:47
//
// Warnings are a uniform a shader reads that nothing gave it, and an attribute its geometry lacks. Exits 1 on an
// error, a page that threw, or a theme that never drew (and on a warning, with --strict). With no --url it serves
// this folder itself for as long as it runs. Needs playwright (or playwright-core with --chrome, or CHROME set).
import fs from 'node:fs';
import path from 'node:path';
import { arg, has, open, root, themes as asked } from './browser.mjs';

const themes = asked();

/** Where in the repo a problem's line is, when it is in a theme's own GLSL and that line is written only once: the
 *  renderer knows the piece and the line within it, and the piece's text is somewhere in the theme's folder. */
function whereInRepo(problem) {
  const theme = /^theme (\S+): /.exec(problem.source || '')?.[1], line = /^> +\d+ \| (.*)$/m.exec(problem.excerpt || '')?.[1].trim();
  if (!theme || !line || !fs.existsSync(path.join(root, theme))) return null;
  const found = [];
  for (const file of fs.readdirSync(path.join(root, theme)).filter((f) => f.endsWith('.js'))) {
    fs.readFileSync(path.join(root, theme, file), 'utf8').split('\n').forEach((text, i) => { if (text.trim() === line) found.push(`app/static/site/themes/${theme}/${file}:${i + 1}`); });
  }
  return found.length === 1 ? found[0] : null;
}

const { browser, url, close } = await open();
const WAYS = [
  { name: 'desk', context: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } },
  { name: 'phone', context: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
];
const report = [];
let errors = 0, warnings = 0;
for (const theme of themes) {
  for (const way of WAYS) {
    const context = await browser.newContext({ ...way.context, reducedMotion: 'reduce' }), page = await context.newPage();
    const row = { theme, way: way.name, draws: 0, programs: 0, problems: [], threw: [] };
    page.on('pageerror', (e) => row.threw.push(String(e.stack || e).split('\n').slice(0, 3).join('\n')));
    try {
      await page.goto(`${url}/?skipIntro=1&theme=${theme}`);
      await page.waitForFunction(() => window.__demo?.state().renders > 0, null, { timeout: 120000 });
      const drawn = await page.evaluate(() => window.__demo.drawn());
      const all = [...drawn.draws, ...drawn.aside];
      for (const p of drawn.problems) { const file = whereInRepo(p); if (file) p.file = file; }
      Object.assign(row, { draws: all.length, programs: drawn.programs, problems: drawn.problems, unbuilt: all.filter((d) => d.built === false).map((d) => d.name) });
    } catch (err) {
      row.threw.push(`never drew: ${String(err).split('\n')[0]}`);
    }
    await context.close();
    report.push(row);
    const bad = row.problems.filter((p) => p.level === 'error').length + row.threw.length, soft = row.problems.length - row.problems.filter((p) => p.level === 'error').length;
    errors += bad; warnings += soft;
    if (has('json')) continue;
    console.log(`${`${theme} (${way.name})`.padEnd(20)} ${bad ? 'FAILED' : 'ok    '}  ${String(row.draws).padStart(2)} draws, ${row.programs} programs${soft ? `, ${soft} warning${soft > 1 ? 's' : ''}` : ''}`);
    for (const p of row.problems) console.log(`  ${p.level === 'error' ? 'shader error' : 'warning'} in ${p.where}: ${p.source ? `${p.source}, line ${p.line}: ` : ''}${p.message}${p.file ? `\n    at ${p.file}` : ''}${p.excerpt ? `\n${p.excerpt.replace(/^/gm, '    ')}` : ''}`);
    for (const t of row.threw) console.log(`  the page threw: ${t}`);
  }
}
await close();
if (has('json')) console.log(JSON.stringify(report, null, 1));
else console.log(`${themes.length} themes, ${errors} error${errors === 1 ? '' : 's'}, ${warnings} warning${warnings === 1 ? '' : 's'}`);
process.exit(errors || (has('strict') && warnings) ? 1 : 0);
