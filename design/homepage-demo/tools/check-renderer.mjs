#!/usr/bin/env node
// The renderer in a real browser, on its own (no scene): what it draws, read back pixel by pixel.
//   node tools/check-renderer.mjs [--gpu] [--chrome /path/to/chrome] [--url U]
//
// check-flint.mjs proves what needs no browser. This proves the rest of static/flint/flint.js against a WebGL 2 context,
// in software or (--gpu) on the machine's card: order, blending, instances, runs of an index, a picture drawn into and
// read, what is BEHIND a see-through draw (Draw `behind`), the clock round each draw (profile), a shader that is wrong,
// and the context taken away and given back. Exits 1 if anything is off.
import { open, rendererOf } from './browser.mjs';

const { browser, url, close } = await open();
const page = await (await browser.newContext({ viewport: { width: 300, height: 200 } })).newPage();
const said = [];
page.on('console', (m) => { if (/^flint: /.test(m.text())) said.push(m.text()); });       // (the driver's own remarks about readPixels are not ours)
page.on('pageerror', (e) => said.push(String(e)));
await page.goto(`${url}/flint/package.json`);
const renderer = await rendererOf(page);

const results = await page.evaluate(async () => {
  const F = await import('/flint/flint.js');
  const out = [], check = (what, got, want, slack = 0) => {
    const g = [].concat(got), w = [].concat(want);
    out.push({ what, ok: g.length === w.length && g.every((v, i) => (typeof v === 'number' ? Math.abs(v - w[i]) <= slack : v === w[i])), got: g, want: w });
  };
  const SIZE = 64, canvas = document.createElement('canvas');
  document.body.append(canvas);
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, stencil: true });
  let lost = 0, restored = 0;
  const gpu = F.createRenderer(canvas, gl, { lost: () => { lost++; }, restored: () => { restored++; } });
  gpu.resize(SIZE, SIZE, 1);
  const at = (x, y) => { const p = new Uint8Array(4); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); return [...p]; };
  const whole = 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const flat = (name, order, rgba, more = {}) => new F.Draw({ name, order, vertex: whole, fragment: 'uniform vec4 uColor; void main() { gl_FragColor = uColor; }', uniforms: { uColor: { value: new F.Vec4(...rgba) } }, geometry: F.quad(2, 2), depth: false, ...more });

  // Order, not the order given; and a cell changed between frames.
  const red = flat('red', 0, [1, 0, 0, 1]), green = flat('green', 1, [0, 1, 0, 1]);
  gpu.render([green, red]);
  check('the higher order is drawn last, whatever the list says', at(10, 10), [0, 255, 0, 255]);
  green.order = -1; gpu.render([green, red]);
  check('an order changed is obeyed at the next frame', at(10, 10), [255, 0, 0, 255]);
  red.uniforms.uColor.value.set(0, 0, 1, 1); gpu.render([red]);
  check('a cell\'s new value reaches the card', at(10, 10), [0, 0, 255, 255]);
  green.visible = false; gpu.render([flat('grey', -5, [0.5, 0.5, 0.5, 1]), green]);
  check('what is not visible is left out', at(10, 10), [128, 128, 128, 255], 1);

  // Blending.
  const base = flat('base', 0, [0.2, 0.4, 0.6, 1]);
  gpu.render([base, flat('add', 1, [1, 1, 1, 0.5], { blend: 'add' })]);
  check('add: the light times its alpha, added', at(5, 5), [0.7 * 255, 0.9 * 255, 255, 255], 1.5);
  gpu.render([base, flat('over', 1, [0.5, 0, 0, 0.5], { blend: 'over' })]);
  check('over: colour already times its coverage', at(5, 5), [(0.5 + 0.2 * 0.5) * 255, 0.4 * 0.5 * 255, 0.6 * 0.5 * 255, 255], 1.5);
  gpu.render([base, flat('screen', 1, [0.5, 0.5, 0.5, 1], { blend: 'screen' })]);
  check('screen: toward white, never past it', at(5, 5), [(0.2 + 0.5 * 0.8) * 255, (0.4 + 0.5 * 0.6) * 255, (0.6 + 0.5 * 0.4) * 255, 255], 1.5);

  // Depth: the nearer hides the farther whatever the order; and a draw that neither tests nor writes.
  const plate = (name, order, z, rgba, more = {}) => new F.Draw({ name, order, vertex: `uniform float uZ; void main() { gl_Position = vec4(position.xy, uZ, 1.0); }`, fragment: 'uniform vec4 uColor; void main() { gl_FragColor = uColor; }', uniforms: { uZ: { value: z }, uColor: { value: new F.Vec4(...rgba) } }, geometry: F.quad(2, 2), ...more });
  gpu.render([plate('near', 0, -0.5, [1, 0, 0, 1]), plate('far', 1, 0.5, [0, 1, 0, 1])]);
  check('the nearer hides the farther though it was drawn first', at(20, 20), [255, 0, 0, 255]);
  gpu.render([plate('near', 0, -0.5, [1, 0, 0, 1]), plate('far, untested', 1, 0.5, [0, 1, 0, 1], { depth: false })]);
  check('depth: false is drawn over whatever is there', at(20, 20), [0, 255, 0, 255]);

  // Stencil: mark where one is drawn, draw another only there.
  const half = new F.Geometry({ attributes: { position: new F.Buffer(new Float32Array([-1, -1, 0, 0, -1, 0, -1, 1, 0, 0, 1, 0]), 3) }, index: new F.Buffer(new Uint16Array([0, 1, 2, 2, 1, 3]), 1, { index: true }) });
  const marker = flat('marks the left half', 0, [0, 0, 0, 1], { geometry: half, stencil: { ref: 1, test: 'always', pass: 'replace' } });
  gpu.render([marker, flat('only where marked', 1, [1, 1, 0, 1], { stencil: { ref: 1, test: 'equal', pass: 'keep' } })]);
  check('a draw kept to the marks is drawn on them', at(10, 30), [255, 255, 0, 255]);
  check('and nowhere else', at(50, 30), [0, 0, 0, 255]);

  // Over what is there: the colour kept, the depth forgotten (one thing laid over another, whatever their depths).
  gpu.render([plate('near', 0, -0.5, [1, 0, 0, 1])]);
  gpu.render([plate('far, drawn after, on the left half', 0, 0.5, [0, 1, 0, 1], { geometry: half })], { clear: 'depth' });
  check("clear: 'depth' forgets the depth, so what is drawn next lies over", at(10, 30), [0, 255, 0, 255]);
  check('and keeps the colour where nothing is drawn', at(50, 30), [255, 0, 0, 255]);

  // Instances and runs of an index.
  const bar = new Float32Array([-1, -1, 0, -0.5, -1, 0, -1, 1, 0, -0.5, 1, 0]);   // the leftmost quarter
  const bars = new F.Geometry({ attributes: { position: new F.Buffer(bar, 3), aShift: new F.Buffer(new Float32Array([0, 1]), 1, { instanced: true }) }, index: new F.Buffer(new Uint16Array([0, 1, 2, 2, 1, 3]), 1, { index: true }), instances: 2 });
  const shifted = new F.Draw({ name: 'two bars', vertex: 'attribute float aShift; void main() { gl_Position = vec4(position.x + aShift, position.y, 0.0, 1.0); }', fragment: 'void main() { gl_FragColor = vec4(1.0); }', geometry: bars, depth: false });
  gpu.render([shifted]);
  check('each instance stands where its own number puts it', [at(8, 8)[0], at(24, 8)[0], at(40, 8)[0], at(56, 8)[0]], [255, 0, 255, 0]);
  bars.instances = 1; gpu.render([shifted]);
  check('fewer instances, fewer drawn', [at(8, 8)[0], at(40, 8)[0]], [255, 0]);
  bars.instances = 0; gpu.render([shifted]);
  check('no instances, nothing drawn', gpu.stats.calls, 0);
  bars.instances = 2; bars.ranges = [[0, 3]]; gpu.render([shifted]);
  check('a run of the index, of every instance', [at(2, 2)[0], at(34, 2)[0], at(28, 60)[0], gpu.stats.calls], [255, 255, 0, 1]);
  bars.ranges = null;

  // A triangle with its back to the eye, and a cube of numbers.
  const back = new F.Geometry({ attributes: { position: new F.Buffer(new Float32Array([-1, -1, 0, -1, 3, 0, 3, -1, 0]), 3) } });
  gpu.render([flat('a back', 0, [1, 0, 0, 1], { geometry: back })]);
  const hidden = at(10, 10)[0]; gpu.render([flat('a back, two-sided', 0, [1, 0, 0, 1], { geometry: back, twoSided: true })]);
  check('a back is drawn only when its draw is two-sided', [hidden, at(10, 10)[0]], [0, 255]);
  gpu.render([flat('a back again', 0, [1, 0, 0, 1], { geometry: back })]);
  check('and the next draw is one-sided again', at(10, 10)[0], 0);
  const cube = new F.Texture({ data: new Uint8Array([0, 0, 0, 0, 200, 200, 200, 200]), width: 2, height: 2, depth: 2, format: 'r8', filter: 'nearest', repeat: true });
  const deep = (name, z) => new F.Draw({ name, vertex: whole, fragment: 'uniform sampler3D uCube; uniform float uZ; void main() { gl_FragColor = vec4(texture(uCube, vec3(0.25, 0.25, uZ)).r, 0.0, 0.0, 1.0); }', uniforms: { uCube: { value: cube }, uZ: { value: z } }, geometry: F.quad(2, 2) });
  check('a cube of numbers is read in depth, and goes on past its edge', [0.25, 0.75, 1.25, 1.75].map((z) => { gpu.render([deep('deep', z)]); return at(10, 10)[0]; }), [0, 200, 0, 200]);
  const strips = new Float32Array(4 * 4 * 3);   // four quarters, side by side
  for (let k = 0; k < 4; k++) strips.set([-1 + k * 0.5, -1, 0, -0.5 + k * 0.5, -1, 0, -1 + k * 0.5, 1, 0, -0.5 + k * 0.5, 1, 0], k * 12);
  const quarters = new F.Geometry({ attributes: { position: new F.Buffer(strips, 3) }, index: new F.Buffer(new Uint16Array([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7, 8, 9, 10, 10, 9, 11, 12, 13, 14, 14, 13, 15]), 1, { index: true }), ranges: [[18, 6], [0, 6]] });
  const some = new F.Draw({ name: 'two of four', vertex: whole, fragment: 'void main() { gl_FragColor = vec4(1.0); }', geometry: quarters, depth: false });
  gpu.render([some]);
  check('only the runs named are drawn', [at(8, 8)[0], at(24, 8)[0], at(40, 8)[0], at(56, 8)[0]], [255, 0, 0, 255]);
  check('two runs are one call where the browser has multi-draw', gpu.stats.calls, gl.getExtension('WEBGL_multi_draw') ? 1 : 2);
  quarters.ranges = []; gpu.render([some]);
  check('no runs, nothing drawn', at(8, 8)[0], 0);

  // A texture read; a picture drawn into, then read.
  const tex = new F.Texture({ data: new Uint8Array([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 255, 255]), width: 2, height: 2, filter: 'nearest' });
  const shown = new F.Draw({ name: 'a picture', vertex: whole, fragment: `uniform sampler2D uMap; void main() { gl_FragColor = texture2D(uMap, gl_FragCoord.xy / ${SIZE}.0); }`, uniforms: { uMap: { value: tex } }, geometry: F.quad(2, 2), depth: false });
  gpu.render([shown]);
  check('a texture\'s first row is at the bottom', [at(10, 10), at(50, 10), at(10, 50), at(50, 50)].flat(), [255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 255, 255, 255, 255]);
  tex.data.set([0, 0, 0, 255], 0); tex.needsUpdate = true; gpu.render([shown]);
  check('a texture changed and marked is sent again', at(10, 10), [0, 0, 0, 255]);
  const target = new F.Target({ width: 16, height: 16, filter: 'nearest' });
  gpu.render([flat('into a target', 0, [0.25, 0.5, 0.75, 1])], { target });
  shown.uniforms.uMap.value = target.texture; gpu.render([shown]);
  check('what was drawn into a Target is read from it', at(30, 30), [64, 128, 191, 255], 1);

  // A Target with a depth of its own, and things restated without colour: a pass at a smaller size, where what is dear
  // by the pixel is drawn behind the solid things and then laid over the page.
  const small = new F.Target({ width: 32, height: 32, filter: 'nearest', depth: true });
  gpu.render([plate('near', 0, -0.5, [1, 0, 0, 1]), plate('far', 1, 0.5, [0, 1, 0, 1])], { target: small });
  shown.uniforms.uMap.value = small.texture; gpu.render([shown]);
  check('in a Target with depth the nearer hides the farther', at(20, 20), [255, 0, 0, 255]);
  const solid = plate('a solid, restated without colour', 0, -0.5, [1, 0, 0, 1], { geometry: half, colour: false });
  gpu.render([solid, plate('a volume behind it', 1, 0.5, [0, 0.5, 1, 0.5])], { target: small });
  gpu.render([shown]);
  check('what is restated without colour leaves none, and hides what is behind it', at(10, 30), [0, 0, 0, 255]);
  check('beside it the volume is drawn', at(50, 30), [0, 128, 255, 128], 1);
  small.setSize(16, 16); gpu.render([plate('near', 0, -0.5, [1, 0, 0, 1]), plate('far', 1, 0.5, [0, 1, 0, 1])], { target: small }); gpu.render([shown]);
  check('and its depth follows its size', at(40, 40), [255, 0, 0, 255]);
  gpu.render([red]);
  check('colour is written again by the next draw that has it', at(10, 10), [0, 0, 255, 255]);

  // BEHIND: a see-through draw is handed the picture as it stands. A ramp, then a pane over the right half that shows
  // what is 32 pixels to its left: the ramp's left half, moved under it.
  const ramp = new F.Draw({ name: 'ramp', order: 0, vertex: whole, fragment: `void main() { gl_FragColor = vec4(gl_FragCoord.xy / ${SIZE}.0, 0.0, 1.0); }`, geometry: F.quad(2, 2), depth: false });
  const grabbed = new F.Target({ filter: 'nearest' });
  const right = new F.Geometry({ attributes: { position: new F.Buffer(new Float32Array([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0]), 3) }, index: new F.Buffer(new Uint16Array([0, 1, 2, 2, 1, 3]), 1, { index: true }) });
  const pane = (name, order) => new F.Draw({ name, order, vertex: whole, behind: grabbed, uniforms: { uBehind: { value: grabbed.texture } }, geometry: right, depth: false,
    fragment: `uniform sampler2D uBehind; void main() { gl_FragColor = vec4(texture2D(uBehind, (gl_FragCoord.xy - vec2(32.0, 0.0)) / ${SIZE}.0).rgb, 1.0); }` });
  const glass = pane('pane', 1);
  gpu.render([glass, ramp]);
  check('a pane shows what is behind it, moved', at(48, 16), [(16.5 / 64) * 255, (16.5 / 64) * 255, 0, 255], 1.5);
  check('and leaves the rest as it was', at(16, 16), [(16.5 / 64) * 255, (16.5 / 64) * 255, 0, 255], 1.5);
  check('the copy is the frame\'s size', [grabbed.width, grabbed.height], [SIZE, SIZE]);
  gpu.render([glass, pane('a second pane', 2), ramp]);
  check('one copy a frame, however many draws look through it', gpu.stats.copies, 1);
  gpu.render([ramp]);
  check('and none when nothing looks', gpu.stats.copies, 0);
  const inner = new F.Target({ width: SIZE, height: SIZE, filter: 'nearest' });
  gpu.render([glass, ramp], { target: inner });
  shown.uniforms.uMap.value = inner.texture; gpu.render([shown]);
  check('behind works in a frame drawn into a Target too', at(48, 16), [(16.5 / 64) * 255, (16.5 / 64) * 255, 0, 255], 1.5);

  // The clock round each draw.
  const report = await gpu.profile([glass, ramp, red], {}, 4);
  check('profile names every draw, in order', report.draws.map((d) => d.name), ['ramp', 'red', 'pane']);
  check('with a time that is a number, not less than nothing', report.draws.every((d) => Number.isFinite(d.ms) && d.ms >= 0), true);
  check('by the card\'s own clock where there is one', report.timer, gl.getExtension('EXT_disjoint_timer_query_webgl2') ? 'gpu' : 'wait');

  // A shader that is wrong: named, left out, and the rest drawn.
  const wrong = new F.Draw({ name: 'wrong', order: 5, vertex: whole, fragment: `void main() {\n${F.source('theme test: glsl.surface', 'float a = 1.0;\nfloat b = nothing(a);')}\n gl_FragColor = vec4(1.0); }`, geometry: F.quad(2, 2), depth: false });
  gpu.render([red, wrong]);
  const problem = gpu.problems.find((p) => p.level === 'error');
  check('a shader error is traced to its piece and line', [problem?.source, problem?.line], ['theme test: glsl.surface', 2]);
  check('the rest of the frame is drawn', at(10, 10), [0, 0, 255, 255]);
  check('describe says which did not build', gpu.describe([red, wrong]).draws.map((d) => d.built), [true, false]);
  const needy = new F.Draw({ name: 'needy', vertex: whole, fragment: 'uniform float uMissing; void main() { gl_FragColor = vec4(uMissing); }', geometry: F.quad(2, 2), depth: false });
  gpu.render([needy]);
  check('a uniform nobody gave is said, once', gpu.problems.filter((p) => p.level === 'warning' && /uMissing/.test(p.message)).length, 1);

  // The context taken away, and given back: everything is handed over again by itself.
  gpu.render([glass, ramp]);
  gpu.lose(); await new Promise((r) => setTimeout(r, 200));
  check('lost is told', [lost, gpu.lost], [1, true]);
  gpu.render([glass, ramp]);     // (asks nothing of a context that is gone)
  gpu.restore(); await new Promise((r) => setTimeout(r, 400));
  check('restored is told', [restored, gpu.lost], [1, false]);
  gpu.render([glass, ramp]);
  check('after it the same picture, with nothing made again by hand', at(48, 16), [(16.5 / 64) * 255, (16.5 / 64) * 255, 0, 255], 1.5);
  gpu.render([shifted.geometry.instances = 2, shifted][1] ? [shifted] : []);
  check('instances too', [at(8, 8)[0], at(40, 8)[0]], [255, 255]);
  return out;
});

await close();
const failed = results.filter((r) => !r.ok);
for (const r of failed) console.error(`FAILED ${r.what}\n  got  ${JSON.stringify(r.got)}\n  want ${JSON.stringify(r.want)}`);
const expected = said.filter((t) => /^flint: (shader error in draw "wrong"|warning in draw "needy")/.test(t)).length;
if (said.length !== expected) { console.error(`the console said more than it should:\n  ${said.join('\n  ')}`); }
console.log(`${failed.length ? `${failed.length} of ${results.length} checks FAILED` : `flint in a browser: ${results.length} checks pass`} (${renderer})`);
process.exit(failed.length || said.length !== expected ? 1 : 0);
