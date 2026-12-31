// What the eye would see of this frame against the last one drawn. A spring's last thousandth, a shake dying away
// and the light creeping home take a second or two after the hand has stopped, and none of it moves a pixel: frames that
// would be the last one over again. So everything that can move or change the picture is written down for each
// frame, in units of what the eye could catch at best (a tenth of a pixel, half a step of an 8-bit channel), and while
// nothing has changed by one of them since the last frame that was drawn the scene is at rest, whatever its springs are still at
// (src/frame.js draws it at the pace of its idle life). Small steps add up: they are measured from the last frame drawn, not the last looked at.
const PIXEL = 0.1, STEP = 0.5 / 255;

export function createSight(size) {
  const now = new Float32Array(size), drawn = new Float32Array(size).fill(NaN);
  let k = 0;
  const sight = {
    begin() { k = 0; },
    /** A length on the screen, CSS px. */
    px(v) { now[k++] = v / PIXEL; },
    /** Lengths in beams, `ppu` px each. */
    beams(list, ppu) { const by = ppu / PIXEL; for (let i = 0; i < list.length; i++) now[k++] = list[i] * by; },
    /** A share of the light on something (1: black to white). */
    light(v) { now[k++] = v / STEP; },
    lights(list, most) { const by = most / STEP; for (let i = 0; i < list.length; i++) now[k++] = list[i] * by; },
    /** Whether the frame as written differs from the last one drawn. */
    changed() { for (let i = 0; i < k; i++) if (!(Math.abs(now[i] - drawn[i]) < 1)) return true; return false; },
    /** This frame has been drawn. */
    keep() { drawn.set(now); },
  };
  return sight;
}
