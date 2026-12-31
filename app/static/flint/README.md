# Flint

What draws the homepage's scene. One ES module, [`flint.js`](flint.js), on WebGL 2: no dependency, no
build step, about 16 KB over the wire. It replaced three.js r186 (190 KB over the wire) with the
same pictures.

A page reaches the graphics card through WebGL or WebGPU and nothing else, so Flint does not replace
WebGL. It replaces the general-purpose engine that sat on top of it. The scene never needed one:
every pixel is its own shader, and all it asked of the engine was to compile them, hold some buffers
and draw a short list in order. Flint does that and stops, which is what makes it quick to load and
small enough to read whole.

## The model

A scene is a flat list of draws. A draw is data: two shaders, a geometry, uniforms, a little state,
and `order`, a number that says when it is drawn. There is no scene graph, no material class and no
sorting by distance. The list is drawn lowest `order` first, ties in the order given.

```js
import { createRenderer, Draw, Geometry, Buffer, Camera, box, quad, source } from 'flint';

const gpu = createRenderer(canvas, canvas.getContext('webgl2'));
const camera = new Camera({ left: -2, right: 2, top: 1, bottom: -1, near: 1, far: 10, distance: 5 });
const time = { value: 0 };                       // a cell: draws hold the cell, you change the value
const draw = new Draw({
  name: 'square',                                // errors and describe() call it this
  order: 0,
  vertex: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragment: 'uniform float uTime; void main() { gl_FragColor = vec4(fract(uTime), 0.5, 0.5, 1.0); }',
  uniforms: { uTime: time },
  geometry: quad(1, 1),
});
gpu.resize(640, 320, devicePixelRatio);
time.value = 0.25;
gpu.render([draw], { camera });
```

| | |
| --- | --- |
| `Buffer(array, size, { instanced, dynamic, index })` | Numbers for the card. Change `array`, set `needsUpdate`. |
| `Geometry({ attributes, index, mode, instances, ranges })` | Named buffers. `mode` is `'triangles'` or `'points'`. `ranges` draws only some runs of the index, in one call where the browser can. |
| `Texture({ data, width, height, format, filter })` | `rgba8`, `srgb8`, `r8` or `rgba32f`; `linear` or `nearest`. |
| `Target({ filter })` | A picture drawn into, then read as `target.texture`. |
| `Draw({ name, order, vertex, fragment, uniforms, geometry, model, depth, blend, stencil, coverage, visible })` | One thing drawn. `blend` is `null`, `'add'`, `'screen'` or `'over'`. |
| `Camera`, `Vec2/3/4`, `Quat`, `Mat3`, `Mat4` | The arithmetic the scene uses, with three.js's method names. |
| `box()`, `quad(w, h)` | A unit cube's buffers; a rectangle's geometry. |
| `gpu.render(draws, { camera, target, scissor, clear })` | Draws a list. |
| `gpu.compile(draws)` | Builds shaders ahead of the first frame, off the main thread where the browser can. |

Everything is described first and handed to the card when first drawn, so a description can be made
before there is a context, and it is handed over again by itself after the browser takes the context
away. Every constructor's arguments are documented above it in `flint.js`.

Shaders are GLSL ES 3.00 in the older spelling (`attribute`, `varying`, `gl_FragColor`, `texture2D`),
as every theme is written. A vertex shader is given `position`, `normal`, `uv` and the matrices
`modelMatrix`, `viewMatrix`, `projectionMatrix` and `modelViewMatrix`.

## Working on the scene or a theme (people and agents)

**A shader that is wrong says whose it is.** A theme's GLSL reaches the card joined into a shader
several hundred lines long. `source(name, glsl)` marks a piece before it is joined (the scene does
this for every theme hook: `src/theme.js` `ofTheme`), and a compiler error comes back against the
piece and the line within it:

```
flint: shader error in draw "bodies" (fragment): theme wood: body.look, line 6: 'lime' : undeclared identifier
     4 |       // The tongue between two blocks: walnut, oiled, seen only at the bottom of the groove or when they part.
     5 |       float d2 = dot(b.toLight, b.toLight), line = valueNoise(b.box * vec3(9.0, 60.0, 60.0) + b.block * 7.0);
>    6 |       vec3 walnut = vec3(0.17, 0.080, 0.038) * (0.65 + 0.7 * lime);
```

Line 1 is the line the piece's text starts on (for a template literal, the one with the backtick).
The draw is left out and the rest of the frame is drawn. A uniform a shader reads that nothing gave
it, and an attribute its geometry lacks, are reported once as warnings.

**Check every theme from a terminal.** No window, no screenshots to read:

```bash
node design/homepage-demo/tools/check-themes.mjs
```

It opens each theme on a desk and on a phone in a headless browser, builds every shader, and prints
each problem with the file and line in the repository (`at app/static/site/themes/wood/scene.js:47`).
It exits 1 on an error. `--themes wood,jelly` checks some; `--json` gives the report as data. It
needs `playwright` (or `playwright-core` with `--chrome /path/to/chrome`).

**Ask the page what it drew.** In any browser's console, or from a test:

```js
__demo.drawn()   // { size, draws: [{ name, order, visible, built, depth, blend, geometry, reads }], aside, problems }
__demo.cost()    // what a frame costs, in ms, and how many calls and triangles it is
```

**The proofs that need no browser:**

```bash
node design/homepage-demo/tools/check-flint.mjs
```

## What was measured when it replaced three.js

On every theme, four views each (60 captures, software rendering, the scene's clock stopped):

* 56 pictures are identical to three.js's, pixel for pixel. The other four are in `ice` and `nature`,
  where 3 to 22 pixels differ, and as many differ between two runs of three.js itself.
* The scene's probes (a face read back square on, the door's light, a context lost and given back)
  return the same numbers and the same pixels as under three.js.
* Its arithmetic agrees with three.js's bit for bit over 50,000 random comparisons.
* The script the page downloads for the renderer went from 742 KB (190 KB gzipped) to 50 KB (16 KB).
* On a processor slowed four times, the main thread's work before the first picture went from about
  200 to 260 ms to about 40 ms.
* A frame costs the same. Its time was always in the themes' shaders, which are unchanged, not in
  the engine.

## Where it is used

`app/templates/home.html` maps the bare name `flint` to this file's versioned URL in the page's import
map; `app/static/home/src/*.js` import from it. `design/homepage-demo/flint` is a symlink to this
folder, so the standalone demo and the tools run the same file. It imports nothing and knows nothing
of the scene, so the folder can be lifted into a repository of its own as it is.
