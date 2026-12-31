#!/usr/bin/env node
// The renderer's own proofs, the ones that need no browser (static/flint/flint.js):
//   node tools/check-flint.mjs
//
// Its arithmetic against answers worked by hand, the shapes it makes, and that a compiler's complaint is traced
// back to the piece of GLSL it is about. (That every theme's shaders build is check-themes.mjs, which needs one.)
import { Vec3, Quat, Mat3, Mat4, Camera, Buffer, Geometry, Draw, box, quad, source, mapSource, readLog, PRELUDE } from '../../../app/static/flint/flint.js';

let failed = 0, checks = 0;
const near = (a, b) => Math.abs(a - b) < 1e-12;
function check(what, got, want) {
  checks++;
  const g = [].concat(got), w = [].concat(want);
  const ok = g.length === w.length && g.every((v, i) => (typeof v === 'number' ? near(v, w[i]) : v === w[i]));
  if (!ok) { failed++; console.error(`FAILED ${what}\n  got  ${JSON.stringify(g)}\n  want ${JSON.stringify(w)}`); }
}
const xyz = (v) => [v.x, v.y, v.z], xyzw = (q) => [q.x, q.y, q.z, q.w];
const H = Math.SQRT1_2;

// Arithmetic. A quarter turn about z takes x to y; about x, y to z.
const quarterZ = new Quat(0, 0, H, H), quarterX = new Quat(H, 0, 0, H);
check('a quarter turn about z takes x to y', xyz(new Vec3(1, 0, 0).applyQuaternion(quarterZ)), [0, 1, 0]);
check('a x b turns by b first', xyz(new Vec3(0, 1, 0).applyQuaternion(new Quat().multiplyQuaternions(quarterZ, quarterX))), xyz(new Vec3(0, 1, 0).applyQuaternion(quarterX).applyQuaternion(quarterZ)));
check('premultiply is the other order', xyzw(quarterX.clone().premultiply(quarterZ)), xyzw(new Quat().multiplyQuaternions(quarterZ, quarterX)));
check('a turn and its inverse are no turn', xyzw(quarterZ.clone().multiply(quarterZ.clone().invert())), [0, 0, 0, 1]);
check('setFromEuler about z alone', xyzw(new Quat().setFromEuler(0, 0, Math.PI / 2)), [0, 0, H, H]);
check('setFromEuler turns about x first in the turned frame (XYZ)', xyz(new Vec3(0, 0, 1).applyQuaternion(new Quat().setFromEuler(Math.PI / 2, Math.PI / 2, 0))), [1, 0, 0]);
check('cross', xyz(new Vec3(1, 0, 0).cross(new Vec3(0, 1, 0))), [0, 0, 1]);
check('normalize leaves nothing alone', xyz(new Vec3(0, 0, 0).normalize()), [0, 0, 0]);
check('lerpVectors', xyz(new Vec3().lerpVectors(new Vec3(0, 2, 4), new Vec3(2, 4, 8), 0.5)), [1, 3, 6]);

const stands = new Mat4().compose(new Vec3(1, 2, 3), quarterZ);
check('compose turns, then moves', xyz(new Vec3(1, 0, 0).applyMatrix4(stands)), [1, 3, 3]);
check('compose keeps the last row', [stands.elements[3], stands.elements[7], stands.elements[11], stands.elements[15]], [0, 0, 0, 1]);
const rotation = new Mat3().setFromMatrix4(stands);
check('Mat3 from a Mat4 is its turn', xyz(new Vec3(1, 0, 0).applyMatrix3(rotation)), [0, 1, 0]);
check('a Mat3 back to its quaternion', xyzw(new Quat().setFromMatrix3(rotation)), [0, 0, H, H]);
check('Mat3.set is by rows, elements by columns', new Mat3().set(1, 2, 3, 4, 5, 6, 7, 8, 9).elements, [1, 4, 7, 2, 5, 8, 3, 6, 9]);
check('transpose', new Mat3().set(1, 2, 3, 4, 5, 6, 7, 8, 9).transpose().elements, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
const moved = new Mat4().multiplyMatrices(new Mat4().makeTranslation(10, 0, 0), stands);
check('a x b applies b first', xyz(new Vec3(1, 0, 0).applyMatrix4(moved)), [11, 3, 3]);
for (const [name, q] of [['about x', new Quat().setFromEuler(2.5, 0, 0)], ['about y', new Quat().setFromEuler(0, 2.5, 0)], ['about z', new Quat().setFromEuler(0, 0, 2.5)], ['about all', new Quat().setFromEuler(0.3, -1.1, 2.9)]]) {
  const back = new Quat().setFromMatrix3(new Mat3().setFromMatrix4(new Mat4().compose(new Vec3(), q)));
  const sign = Math.sign(back.w * q.w + back.x * q.x + back.y * q.y + back.z * q.z) || 1;
  check(`quaternion to matrix and back, ${name}`, xyzw(back).map((v) => v * sign), xyzw(q));
}

// The camera: the box of space lands on the cube from -1 to 1, near at -1.
const camera = new Camera({ left: -4, right: 4, top: 2, bottom: -2, near: 1, far: 9, distance: 5 });
const seen = (x, y, z) => xyz(new Vec3(x, y, z).applyMatrix4(camera.view).applyMatrix4(camera.projection));
check('the right top of the near plane', seen(4, 2, 4), [1, 1, -1]);
check('the left bottom of the far plane', seen(-4, -2, -4), [-1, -1, 1]);
camera.zoom = 2; camera.update();
check('zoom halves the box', seen(2, 1, 4), [1, 1, -1]);

// Shapes.
const cube = box();
check('a box has four corners a face', [cube.position.count, cube.normal.count, cube.uv.count, cube.index.array.length], [24, 24, 24, 36]);
check('a box is a unit across', [Math.min(...cube.position.array), Math.max(...cube.position.array)], [-0.5, 0.5]);
{ // every triangle faces the way its corners' normal points (counter-clockwise from outside)
  let wrong = 0;
  const at = (i) => new Vec3().fromArray(cube.position.array, i * 3), n = (i) => new Vec3().fromArray(cube.normal.array, i * 3);
  for (let t = 0; t < 36; t += 3) {
    const [a, b, c] = [cube.index.array[t], cube.index.array[t + 1], cube.index.array[t + 2]];
    if (at(b).sub(at(a)).cross(at(c).sub(at(a))).dot(n(a)) <= 0) wrong++;
  }
  check('every triangle of a box faces out', wrong, 0);
}
const plane = quad(3, 2);
check('a quad is as wide and tall as asked', [...plane.attributes.position.array], [-1.5, 1, 0, 1.5, 1, 0, -1.5, -1, 0, 1.5, -1, 0]);
check('a quad faces +z', [...plane.index.array], [0, 2, 1, 2, 3, 1]);

// What is drawn is plain data, made with no context.
const draw = new Draw({ name: 'a square', vertex: 'void main() { gl_Position = vec4(position, 1.0); }', fragment: 'void main() { gl_FragColor = vec4(1.0); }', geometry: plane });
check('a draw keeps its name and stands at order 0, visible', [draw.name, draw.order, draw.visible], ['a square', 0, true]);
check('a buffer counts its items', new Buffer(new Float32Array(12), 3).count, 4);
let threw = '';
try { new Buffer([1, 2, 3], 3); } catch (e) { threw = e.message; }
check('a buffer of a plain array is refused', /typed array/.test(threw), true);
try { threw = ''; new Geometry({ attributes: {}, mode: 'ribbons' }); } catch (e) { threw = e.message; }
check('a geometry of an unknown kind is refused', threw.length > 0, true);

// A compiler's complaint, traced to whose line it is.
const shader = `uniform float uTime;\n${source('src/theme.js: what every hook is given', 'float shared(float x) { return x; }\nfloat two() { return 2.0; }')}${source('theme wood: glsl.surface', `float grain(vec3 p) {\n  return wrong(p);\n}\n${source('theme wood: a helper', 'float inner() { return 1.0 }')}\nfloat after() { return 3.0; }`)}void main() { gl_FragColor = vec4(1.0); }`;
const map = mapSource(shader, 'stone (fragment shader)', PRELUDE.fragment);
const lineOf = (text) => (PRELUDE.fragment + shader).split('\n').findIndex((l) => l.includes(text)) + 1;
const log = [`ERROR: 0:${lineOf('wrong(p)')}: 'wrong' : no matching overloaded function found`, `ERROR: 0:${lineOf('inner()')}: '}' : syntax error`, `ERROR: 0:${lineOf('after()')}: made up`, `ERROR: 0:${lineOf('void main')}: made up too`, `ERROR: 0:${lineOf('two()')}: and this`, 'WARNING: 0:3: not an error', 'ERROR: 0:2: in the prelude'].join('\n');
const read = readLog(log, map);
check('an error in a theme hook is the hook\'s, at its own line', [read[0].source, read[0].line, read[0].message], ['theme wood: glsl.surface', 2, "'wrong' : no matching overloaded function found"]);
check('the excerpt points at the line', /^>\s+2 \|\s+return wrong\(p\);$/m.test(read[0].excerpt), true);
check('a piece inside a piece is its own', [read[1].source, read[1].line], ['theme wood: a helper', 1]);
check('the outer piece goes on counting after the inner one', [read[2].source, read[2].line], ['theme wood: glsl.surface', 5]);
check('unmarked text is the draw\'s own', [read[3].source, read[3].line], ['stone (fragment shader)', 2]);
check('the shared piece', [read[4].source, read[4].line], ['src/theme.js: what every hook is given', 2]);
check('warnings are left out, the prelude is named', [read.length, read[5].source], [6, 'flint: the prelude']);
check('a marked piece is GLSL still (its marks are comments)', source('x', 'float a;').replace(/\/\*.*?\*\//g, '').trim(), 'float a;');
check('a marked piece takes one line of the text it is put into', mapSource(`a\n  ${source('p', 'b\nc')} d\ne`, 'own').map((l) => `${l.name} ${l.line}`), ['own 1', 'own 2', 'p 1', 'p 2', 'own 2', 'own 3']);

console.log(failed ? `${failed} of ${checks} checks FAILED` : `flint: ${checks} checks pass`);
process.exit(failed ? 1 : 0);
