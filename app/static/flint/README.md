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
| `Geometry({ attributes, index, mode, instances, ranges })` | Named buffers. `mode` is `'triangles'` or `'points'`. `ranges` draws only some runs of the index, in one call where the browser can; with `instances`, those runs of each of them. |
| `Texture({ data, width, height, depth, format, filter, repeat })` | `rgba8`, `srgb8`, `r8` or `rgba32f`; `linear` or `nearest`. With a `depth` it is a cube of numbers, for a `sampler3D`. `repeat` lets it go on past its edges. |
| `Target({ filter, depth })` | A picture drawn into, then read as `target.texture`. With `depth` it has a depth and a stencil of its own. |
| `Draw({ name, order, vertex, fragment, uniforms, geometry, model, depth, blend, stencil, coverage, colour, behind, twoSided, visible })` | One thing drawn. `blend` is `null`, `'add'`, `'screen'` or `'over'`. `twoSided` draws triangles whichever way they face, for a ribbon that turns. `behind` is a Target that is handed the picture so far (below). `colour: false` writes depth and stencil only. |
| `Camera`, `Vec2/3/4`, `Quat`, `Mat3`, `Mat4` | The arithmetic the scene uses, with three.js's method names. |
| `box()`, `quad(w, h)` | A unit cube's buffers; a rectangle's geometry. |
| `gpu.render(draws, { camera, target, scissor, clear })` | Draws a list. `clear: false` draws over what is there; `clear: 'depth'` keeps the colour and forgets the depth, so the list lies over it. |
| `gpu.compile(draws)` | Builds shaders ahead of the first frame, off the main thread where the browser can. |
| `gpu.profile(draws, options, frames)` | What each draw costs the card, in ms, by the card's own clock where the browser has one. |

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
## See-through things: refraction, glass, marched volumes

Three things a scene graph hides are plain here, because the frame is a list drawn in an order you
chose.

**What is behind me.** A draw with `behind: aTarget` is handed the picture as it stands just before
it is drawn: the air and every draw of a lower `order`, neighbours included. Read it in the shader
as `aTarget.texture` at `gl_FragCoord.xy / size`, moved by however the surface bends the view:

```js
const seen = new Target();
new Draw({ name: 'water', order: 2, behind: seen, uniforms: { uBehind: { value: seen.texture }, ... }, ... });
// fragment: vec3 through = texture2D(uBehind, gl_FragCoord.xy / uFrame + bend).rgb;
```

It is one copy a frame for each Target, however many draws name it, and none in a frame where no
such draw is visible. The first draw in `order` that names a Target decides what it holds, so to
see blocks through a block, draw the solid ones at a lower `order` than the clear ones. The copy
holds the page's own colours (sRGB, as written). It costs what it copies: on an RTX 3090, 0.12 ms
at 1920 x 1080, 0.38 ms at 3840 x 2160, 0.63 ms at 5120 x 2880.

**A pass at a smaller size.** A march through a volume costs by the pixel. Draw it into a Target a
half or a third of the frame a side and lay that over the page with one draw:

```js
const small = new Target({ depth: true });                 // setSize(w / 2, h / 2) when the frame's size changes
gpu.render([...solids.map(restated), ...volumes], { camera, target: small });
// restated: the same geometry and vertex shader with `colour: false`, so solids hide what is behind them
// and leave no colour; then one Draw on the page with blend 'over' reading small.texture.
```

**What it costs.** `gpu.profile` (and `__demo.profile()` on the page, `tools/profile.mjs` from a
shell) times each draw on the card, so a look is tuned by measurement: step counts, early outs, the
size of the smaller pass. A draw's `behind` copy is counted as that draw's.

**Ask the page what it drew.** In any browser's console, or from a test:

```js
__demo.drawn()   // { size, draws: [{ name, order, visible, built, depth, blend, geometry, reads }], aside, problems }
__demo.cost()    // what a frame costs, in ms, and how many calls and triangles it is
await __demo.profile()   // { timer, total, draws: [{ name, order, ms, share }] }: what each draw costs the card
```

**From a shell** (each takes `--themes a,b`, `--url`, `--chrome`, and `--gpu` to draw on the machine's
own card instead of in software; they need `playwright`):

```bash
node design/homepage-demo/tools/check-themes.mjs      # every theme builds; a mistake by file and line
node design/homepage-demo/tools/profile.mjs --gpu     # each theme's frame, draw by draw, in ms on the card
node design/homepage-demo/tools/pictures.mjs --out after --against before   # are the pictures still the same?
node design/homepage-demo/tools/check-renderer.mjs    # the renderer alone, read back pixel by pixel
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

On a graphics card (an NVIDIA RTX 3090, headless Chrome through ANGLE):

* All 15 themes, at a desk's size and a phone's, are identical to three.js's, bit for bit, with
  antialiasing off (30 of 30), and two runs of Flint are identical to each other.
* With antialiasing on, that driver's first frame into a new drawing buffer is not to be trusted
  under either renderer: blocks at the seam come out misdrawn, and under three.js most of the
  monument was sometimes left out. The frame after it is right, so the scene now draws one frame
  more when it comes to rest (`src/frame.js`), and the picture tool asks for no antialiasing there.
* Every theme draws in 1 to 6 ms a frame at 5120 x 2880, draw by draw in `tools/profile.mjs`. The
  blocks' own shaders are most of it in every theme; laying the air down is 0.2 ms.
* The renderer's own proof (`tools/check-renderer.mjs`, 44 checks read back from the frame) passes
  on the card and in software.

## Where it is used

`app/templates/home.html` maps the bare name `flint` to this file's versioned URL in the page's import
map; `app/static/home/src/*.js` import from it. The scene has one renderer on the page's canvas
(`src/stage.js`); the pictures of the gallery of all themes are taken from another on its own (`src/blocks.js`), which draws one
block of each theme over the last. `design/homepage-demo/flint` is a symlink to this
folder, so the standalone demo and the tools run the same file. It imports nothing and knows nothing
of the scene, so the folder can be lifted into a repository of its own as it is.
