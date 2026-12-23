// Lettering drawn as strokes, like a vector monitor's. Each letter sits on a grid 4 wide and 6
// high; "06 00 40" is a pen stroke through (0,6), (0,0) and (4,0), and "|" lifts the pen.
import { SIGNATURE } from './signature.js';

const GLYPHS = {
  A: '06 02 20 42 46|04 44', B: '00 30 41 42 33 03|33 44 45 36 06 00', C: '40 00 06 46', D: '00 20 42 44 26 06 00',
  E: '40 00 06 46|03 33', F: '40 00 06|03 33', G: '42 40 00 06 46 44 24', H: '00 06|40 46|03 43', I: '00 40|20 26|06 46',
  J: '40 46 26 04', K: '00 06|40 03 46', L: '00 06 46', M: '06 00 22 40 46', N: '06 00 46 40', O: '00 40 46 06 00',
  P: '06 00 40 43 03', Q: '00 40 44 26 06 00|24 46', R: '06 00 40 43 03|13 46', S: '40 00 03 43 46 06', T: '00 40|20 26',
  U: '00 06 46 40', V: '00 26 40', W: '00 06 24 46 40', X: '00 46|40 06', Y: '00 22 40|22 26', Z: '00 40 06 46',
  0: '00 40 46 06 00', 1: '20 26', 2: '00 40 43 03 06 46', 3: '00 40 46 06|03 43', 4: '00 03 43|40 46',
  5: '40 00 03 43 46 06', 6: '40 00 06 46 43 03', 7: '00 40 46', 8: '00 40 46 06 00|03 43', 9: '43 03 00 40 46',
  '-': '13 33', '+': '13 33|22 24', '.': '26 26', ',': '25 16', '!': '20 24|26 26', '/': '06 40', ':': '22 22|24 24', "'": '20 21', _: '06 46',
};
const STROKES = Object.fromEntries(Object.entries(GLYPHS).map(([k, s]) => [k, s.split('|').map(p => p.split(' ').map(q => [+q[0], +q[1]]))]));
const ADVANCE = 5.6, SPACE = 3.8;  // a letter and the gap after it, on the grid

export const textWidth = (s, size) => Math.max(0, ([...String(s)].reduce((w, ch) => w + (ch === ' ' ? SPACE : ADVANCE), 0) - (ADVANCE - 4)) * size / 6);

// size is the letters' height. align: 0 left, 0.5 centred, 1 right.
export function text(r, s, x, y, size, color, { align = 0.5, alpha = 1, width = 0.55 + size * 0.06, glow = 1.5 + size * 0.28 } = {}) {
  s = String(s).toUpperCase();
  const k = size / 6;
  x -= textWidth(s, size) * align;
  for (const ch of s) {
    for (const p of STROKES[ch] || []) {
      for (let i = 1; i < p.length; i++) r.line(x + p[i - 1][0] * k, y + p[i - 1][1] * k, x + p[i][0] * k, y + p[i][1] * k, width, glow, color, alpha);
    }
    x += (ch === ' ' ? SPACE : ADVANCE) * k;
  }
}

// "Jeremy Zay" as on the original's title screen: the outline of its signature font, as strokes.
export function signature(r, cx, cy, width, color, alpha) {
  const k = width / SIGNATURE.width, x0 = cx - width / 2, y0 = cy - SIGNATURE.height * k / 2;
  for (const p of SIGNATURE.paths) {
    for (let i = 2; i < p.length; i += 2) r.line(x0 + p[i - 2] * k, y0 + p[i - 1] * k, x0 + p[i] * k, y0 + p[i + 1] * k, 0.9, 5, color, alpha);
  }
}
