#!/usr/bin/env node
// The homepage's modules as visitors get them. Once, and after every change to a scene module or a theme's scene.js:
//
//   cd design/homepage-demo && npm install     (esbuild, once)
//   node design/homepage-demo/tools/build.mjs  [--check: only say whether it is needed]
//
// It writes app/static/home/built/: the scene's forty modules and what draws them (static/flint/flint.js) as a few files
// with their shaders' comments gone, each theme's scene.js, a Brotli copy of each, and manifest.json, which says
// what each source became, what a page preloads, and the hash of every source. The site (app/assets.py) serves these
// files only while those hashes are the sources' own: with a source edited since, it serves the sources, so nothing here
// can be stale on a page, and nobody has to build to see a change. tests/test_assets.py fails until it is built again.
//
// The files are named by their contents, so a browser keeps each until it changes.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { stripGlsl } from './glsl-strip.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../../..'), STATIC = path.join(root, 'app/static'), OUT = path.join(STATIC, 'home/built');
const TARGET = 'es2022', FLINT = 'flint/flint.js';
const digest = (file) => createHash('sha256').update(fs.readFileSync(path.join(STATIC, file))).digest('hex').slice(0, 10);   // as app/assets.py has it
const scenes = fs.readdirSync(path.join(STATIC, 'site/themes')).sort().map((t) => `site/themes/${t}/scene.js`).filter((f) => fs.existsSync(path.join(STATIC, f)));

if (process.argv.includes('--check')) {
  let from = {};
  try { from = JSON.parse(fs.readFileSync(path.join(OUT, 'manifest.json'))).from; } catch { /* never built */ }
  const changed = [...new Set([...Object.keys(from), ...scenes])].filter((f) => !fs.existsSync(path.join(STATIC, f)) || from[f] !== digest(f));
  console.log(changed.length ? `changed since it was built: ${changed.join(', ')}` : 'built, and of these sources');
  process.exit(changed.length ? 1 : 0);
}

const require = createRequire(import.meta.url), esbuild = require('esbuild');
const written = new Map();   // file name -> its size, Brotli
function write(name, contents) {
  const small = zlib.brotliCompressSync(contents, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: contents.length } });
  fs.writeFileSync(path.join(OUT, name), contents); fs.writeFileSync(path.join(OUT, `${name}.br`), small);
  written.set(name, small.length);
  return name;
}
const named = (stem, contents) => `${stem}-${createHash('sha256').update(contents).digest('hex').slice(0, 10)}.js`;
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });

const lean = { name: 'lean', setup(build) { build.onLoad({ filter: /app[\\/]static[\\/].*\.js$/ }, ({ path: file }) => (file.endsWith(FLINT) ? undefined : { contents: stripGlsl(fs.readFileSync(file, 'utf8')), resolveDir: path.dirname(file) })); } };
const shared = { bundle: true, format: 'esm', minify: true, target: TARGET, write: false, legalComments: 'none', logLevel: 'error', absWorkingDir: fs.realpathSync(STATIC), metafile: true };
const { outputFiles, metafile } = await esbuild.build({
  ...shared, splitting: true, outdir: OUT, entryPoints: ['home/src/main.js', 'home/src/view.js'], entryNames: '[name]-[hash]', chunkNames: 'part-[hash]',
  alias: { flint: path.join(shared.absWorkingDir, FLINT) },
  plugins: [{ name: 'apart', setup(build) { build.onResolve({ filter: /data\.js$/ }, ({ path: p }) => ({ path: p, external: true })); } }, lean],   // (data.js: the standalone demo's, never asked for by the site)
});
const sources = Object.keys(metafile.inputs).sort();
for (const file of outputFiles) write(path.basename(file.path), file.contents);
const outputs = Object.fromEntries(Object.entries(metafile.outputs).map(([name, o]) => [path.basename(name), o]));
const of = (entry) => Object.keys(outputs).find((name) => outputs[name].entryPoint === entry);
/** A built file and everything it cannot start without. */
const needs = (...names) => { const all = new Set(); const add = (n) => { if (all.has(n)) return; all.add(n); for (const i of outputs[n]?.imports ?? []) if (i.kind === 'import-statement') add(path.basename(i.path)); }; names.forEach(add); return [...all]; };

const files = {};
for (const entry of ['home/src/main.js', 'home/src/view.js']) files[entry] = of(entry);
for (const file of scenes) {
  const { code } = await esbuild.transform(stripGlsl(fs.readFileSync(path.join(STATIC, file), 'utf8')), { minify: true, target: TARGET, format: 'esm', legalComments: 'none' });
  files[file] = write(named(file.split('/')[2], code), Buffer.from(code));
}
const manifest = {
  about: 'Made by design/homepage-demo/tools/build.mjs. Do not edit: edit the sources and run it again.',
  files,
  preload: { scene: needs(files['home/src/main.js'], of('home/src/theme.js'), of('home/src/app.js'), files['home/src/view.js']), list: needs(files['home/src/view.js']) },
  from: Object.fromEntries([...sources, ...scenes].sort().map((f) => [f, digest(f)])),
};
fs.writeFileSync(path.join(OUT, 'manifest.json'), `${JSON.stringify(manifest, null, 1)}\n`);
const kb = (n) => `${(n / 1024).toFixed(1)} KB`, sum = (names) => names.reduce((s, n) => s + written.get(n), 0);
for (const [name, size] of written) console.log(name.padEnd(32), kb(fs.statSync(path.join(OUT, name)).size).padStart(9), kb(size).padStart(9), 'br');
console.log(`the scene asks for ${manifest.preload.scene.length} files, ${kb(sum(manifest.preload.scene))}; the list for ${kb(sum(manifest.preload.list))}`);
