// The frame: one step of everything, in order, then a render when the picture can differ
// from the last one; and the plumbing that turns the state into uniforms. Nothing here
// decides anything for the visitor: intents (src/intents.js) move the targets and the frame
// follows them, asking intents only for the things a frame alone can know (what the pointer
// is over this frame, the moment the light is through the door).
//
// The door opens on arrival, not on selection: a far work is presented at once (caption,
// lift, the roll), but its slot stays shut until the light is within reach of the step. What
// is inside is lit only by the light, where it can reach (src/door.js): from the dock, above
// the tread and behind the riser, it cannot, so an open door holds only the hall's air and the
// key until the light goes to it. Pointing at the way in (OPEN, or the presented step) the
// light leans out over the nosing, its beam falling into the slot; leaving, it carries on along
// the same way, lines up with the opening (its beam climbing the back wall), glides in and
// floods the recess; the riser hides it from then on, but for what the opening shows, and the
// scene fades to the void on that look, the stone it lit kept dark round the glowing slot.
//
// One hue: the light lights every face by one law, and a face it holds (src/hold.js) is lit by it
// alone, every other face keeping the key's grey with the light only added: red never lies over
// grey (src/monument.js). Its hold on the stone never breathes.
//
// At rest the loop sleeps. The idle life (grain, dust, the breathing light, the drifting air)
// is a film's: its grain is struck MOTION.restHz times a second and the rest of it is slower, so a
// settled scene is woken for each of those pictures by a timer and does nothing between them, on a
// display of any rate. Under reduced motion the clock is frozen, so once everything has landed there
// is no next picture and nothing runs at all. Whatever the visitor does (`stir`) or an intent changes (`mark`)
// asks for the very next frame, so the answer comes as soon as it did from a loop that never stopped.
// And while springs are still creeping the last thousandth home, with nothing to see of it
// (src/sight.js), only the film's pictures are drawn too.
import { Mat3, Quat, Vec3 } from 'flint';
import { DIM, LAYOUT, MOTION, TRADE, INTRO, IMPACT, LANTERN, SHADING, UI, RECOVERY, PALETTE, SOUND } from './config.js';
import { Spring, easeOutCubic, smoothstep } from './spring.js';
import { tiltToward } from './tribar.js';
import { newFrame, doorFrame, toDoor, fromDoor, lightFor, insideness, createPath, slideOn, cavityLight } from './door.js';
import { createHold } from './hold.js';
import { createFence, createPace } from './pace.js';
import { createSight } from './sight.js';
import { THEME } from './theme.js';

const LANTERN_Z = 150;   // world z of the drawn light: in front of everything (it has no depth test anyway)
const SEAM_BEHIND = 0.05; // beams: how far behind the far start a hidden near-end fragment stands (clear of depth precision)
const TOUCHES = ['pointermove', 'pointerdown', 'pointerup', 'pointercancel', 'wheel', 'keydown', 'focusin'];   // what wakes the loop
const LEAN_HOME = 0.004;  // share of its lean below which the light leaning in is home (well under a pixel)

/** How many beams the picture of the whole triangle is across: all of it, and what stands out from its blocks. */
const acrossWhole = (tribar) => 2 * (tribar.radius + 0.7);

/**
 * @param parts  everything main.js built: canvas, tribar, seam, stage, monument, lantern, dust,
 *               backdrop, intro, voyage, tilt, splay, trade, echo, lifts, idle, ui, sound, state, works, flags
 * @param hooks  { pickStation(x, y), setFocus(i, source), leave(), traded(map), ready(), abandon() }
 */
export function createFrame(parts, hooks) {
  const { canvas, tribar, seam, stage, monument, lantern, dust, backdrop, intro, voyage, tilt, splay, trade, echo, lifts, idle, ui, sound, state, works, flags } = parts;
  const { light, stone } = voyage;
  const { arrival, door, departure, impact, pointer } = state;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const dim = new Spring(0, MOTION.dimOmega, 1);
  let arrivedAt = voyage.position, stoneMoving = false;
  let lastStamp = 0, raf = 0, drawn = false;
  // The rest: the timer that wakes the loop, whether something asked for a frame sooner, when the next picture of the film is due.
  let nap = 0, asleep = false, stirred = false, due = 0, runs = false, lively = -1;
  const FILM = 1000 / MOTION.restHz, EARLY = 4, AHEAD = 11;   // ms: a frame this little before its time is it; the timer goes off this much before, to meet the display's next one
  const sight = createSight(64 + tribar.blocks.length * 16);
  let started = false, away = false, contextDown = false, restoreTimer = 0, drew = false;
  // The last hit test, reused while neither the pointer nor the stone has moved (the pose, the
  // tilt, every lift and the shake all still, this frame and the last): the idle life's swell
  // and grain change the picture, not what is under the pointer.
  const picked = { x: -2, y: -2, station: -1, still: false };
  let trailDrawn = false;
  // One reusable record of "this frame" for the modules that step (no per-frame garbage).
  const now = {
    calm: state.calm, hold: true, quiet: true, seated: false, dragging: false, light, clock: 0,
    offerBlock: -1, currentBlock: -1, focusBlock: -1, selectedBlock: -1, heldBlock: -1, settling: null, beatBlock: -1, beatLift: 0,
  };
  const v3 = new Vec3(), w3 = new Vec3(), x3 = new Vec3(), px = { x: 0, y: 0 };
  const lightStage = new Vec3(), lightWorld = new Vec3(), farWorld = new Vec3(), drawnWorld = new Vec3();
  // The door: its frame this frame, the light as it sees it, the way in, the outline on screen.
  const doorAt = newFrame(), doorLight = [0, 0, 0], path = createPath();
  // The light leaning in at the door while the visitor points at the way in (OPEN, or the presented
  // step itself): a share of the way it would take, so going in it simply carries on.
  const lean = new Spring(0, MOTION.lightOmega, 1);
  let slideFrom = 0;   // the share of the way in the slide began from
  const lit = { L: [NaN, 0, 0], ho: -1, depth: -1, mean: 0, share: 0, inside: 0 };   // the last bounce solved
  const corner3 = [0, 0, 0], cornerW = [new Vec3(), new Vec3(), new Vec3()];
  let pinned = null;   // QA (doorPin): the light held at a door-frame point
  let sliding = false, fadeFrom = -1;   // departure time the fade to the void began
  // The splay (src/splay.js): where the hand is among the blocks, in the world's plane.
  const hand = { x: 0, y: 0, on: false }, spread3 = [0, 0, 0], backToStruct = new Mat3();
  const fromHand = (i) => {
    const o = splay.offset, c = tribar.blocks[i].center;
    for (let k = 0; k < 3; k++) spread3[k] = c[k] + o[i * 3 + k];
    return structToWorld(spread3, w3);
  };
  const parting = {
    calm: false, at: 0, roll: 0, still: -1, sample: null,
    near(i) { if (!hand.on) return 0.5; const w = fromHand(i), r = Math.hypot(hand.x - w.x, hand.y - w.y) / MOTION.splayReach; return Math.exp(-r * r); },
    /** The axis (structure space, at most unit) about which block i's face turns to look at the hand. */
    toward(i, out) {
      if (!hand.on) { out[0] = out[1] = out[2] = 0; return out; }
      const w = fromHand(i), dx = hand.x - w.x, dy = hand.y - w.y, k = 1 / Math.max(1, Math.hypot(dx, dy));
      x3.set(-dy * k, dx * k, 0).applyMatrix3(backToStruct);
      out[0] = x3.x; out[1] = x3.y; out[2] = x3.z;
      return out;
    },
  };
  // The trade (src/trade.js): the picture's axes in structure space, the hand, and what must be left alone.
  const carry = {
    calm: false, lifts: lifts.now, view: [0, 0, 1], right: [1, 0, 0], up: [0, 1, 0], hand: null, free: false, pace: 1, at: 0,
    /** @param struck by a thrown block (or put aside for a carried one): only the presented step stays put */
    spare(station, struck = false) {
      const block = blockOf(station);
      if (station === state.selected || block === door.block && door.open > 0) return true;
      if (struck) return false;
      return station === voyage.current() || station === state.focus || block === idle.block || block === now.sillBlock;
    },
    /** A thrown block comes back from the edges of the screen. */
    fence(P, V) {
      stage.project(P, px);
      const { width, height } = stage.layout, m = UI.fence, { right, up } = carry;
      const x = V[0] * right[0] + V[1] * right[1] + V[2] * right[2], y = V[0] * up[0] + V[1] * up[1] + V[2] * up[2];
      const bx = (px.x < m && x < 0) || (px.x > width - m && x > 0) ? -1.7 * x : 0, by = (px.y < m && y > 0) || (px.y > height - m && y < 0) ? -1.7 * y : 0;
      if (bx || by) { for (let k = 0; k < 3; k++) V[k] += right[k] * bx + up[k] * by; sound.contact(0.6); }
    },
  };
  const eyeO = new Vec3(), eyeD = new Vec3();
  /** The structure point under CSS pixel (x, y) at the depth of point p: where a hand holding p is. */
  function handAt(x, y, p) {
    stage.sight(x, y, true, eyeO, eyeD);
    const s = (p[0] - eyeO.x) * eyeD.x + (p[1] - eyeO.y) * eyeD.y + (p[2] - eyeO.z) * eyeD.z;
    return [eyeO.x + eyeD.x * s, eyeO.y + eyeD.y * s, eyeO.z + eyeD.z * s];
  }
  let handDepth = null;   // a point at the depth the held block is carried at
  const seamPoint = tribar.blocks[0].center, point3 = [0, 0, 0], anchor3 = [0, 0, 0], near3 = [0, 0, 0], far3 = [0, 0, 0];
  const swing = [0, 0];   // the arrival's tilt this frame
  // The light on the stone: where each block sees it, and how far it holds each face (+x, +y, +z).
  const owner = createHold(tribar);
  const seenLight = new Float32Array(tribar.blocks.length * 3), faceOwn = new Float32Array(tribar.blocks.length * 3);
  const blockLight = [0, 0, 0], doorThere = [0, 0, 0], heldAt = [0, 0, 0];
  // What the sound hears this frame (src/sound.js), and what it measured the last one by.
  const heard = { rumble: 0, light: 0, swell: 0, swellHead: 0, swellPan: 0, blocks: tribar.blocks.length };
  const liftWas = new Float32Array(tribar.blocks.length);
  let sidesWere = -1, doorWas = 0;

  const blockOf = (station) => (station >= 0 ? tribar.stations[station].block : -1);
  /** 1 while two blocks touch, 0 once they stand SHADING.jointOpen apart (smooth between). */
  const shut = (apart) => { const x = Math.min(1, apart / SHADING.jointOpen); return 1 - x * x * (3 - 2 * x); };
  const structToWorld = (p, out) => stage.stageToWorld(stage.structToStage(p, v3), out);

  // ---- effects ---------------------------------------------------------------------------
  function mark() { state.dirty = true; stir(); }
  /** The visitor did something: the next frame answers it, whether or not the loop was asleep. */
  function stir() {
    stirred = true;
    if (!asleep) return;
    asleep = false; clearTimeout(nap);
    if (!raf && runs) raf = requestAnimationFrame(tick);
  }
  /** Nothing moves: until the film's next picture there is nothing to do, and with a still clock there is none. */
  function sleep() {
    asleep = true; raf = 0;
    if (state.calm) return;
    nap = setTimeout(() => { if (asleep && !raf) raf = requestAnimationFrame(tick); }, Math.max(0, due - AHEAD - performance.now()));
  }
  let hush = 0;   // the picture held dark while the whole loop is up (TRADE.hush)
  function strike(scale) { impact.age = 0; impact.scale = scale; sound.thud(scale); }
  /** Where a structure point lies across the screen, for the sound (-1 left .. 1 right, held in from the edges). */
  function panAt(structPoint) {
    stage.project(structPoint, px);
    return Math.max(-1, Math.min(1, px.x / stage.layout.width * 2 - 1)) * 0.7;
  }
  function treadOf(block) {
    const b = tribar.blocks[block];
    point3[0] = b.center[0]; point3[1] = b.center[1]; point3[2] = b.center[2];
    point3[b.tread] += b.half[b.tread];
    return point3;
  }
  function burstAt(structPoint, gain = 1) {
    // Dust leaves outward, away from the monument's centre.
    structToWorld(structPoint, w3);
    dust.burst(w3, w3.x - stage.base.x, w3.y - stage.base.y, state.clock, gain);
  }
  function burstFromTread(block, gain) {
    burstAt(treadOf(block), gain);
    sound.contact(gain);
  }

  // ---- layout ----------------------------------------------------------------------------
  let reserve = 0;   // portrait: what the caption and the strip need below the light (measured)
  let ceiling = 0;   // portrait: where the masthead ends (measured)
  let fresh = true;           // the drawing buffer has been made since the last frame
  function resize() {
    if (away) return;         // the canvas is not on the page: there is nothing to measure
    fresh = true;
    let layout = stage.resize(reserve, ceiling);
    ui.setLayout(layout);
    if (layout.portrait) {
      const need = ui.portraitReserve(layout.height), top = ui.portraitCeiling();
      if (need !== reserve || top !== ceiling) { reserve = need; ceiling = top; layout = stage.resize(reserve, ceiling); }
      ui.setLayout(layout);   // again, with what was measured: whether the strip must step aside
    } else if (layout.low) {
      layout = stage.resize(0, 0, ui.landscapeEdge());
      ui.setLayout(layout);
    }
    dust.uniforms.uExtent.value.set(layout.width / (2 * layout.ppu), layout.height / (2 * layout.ppu));
    dust.uniforms.uPixelRatio.value = layout.dpr;
    lantern.trailUniforms.uPixelsPerBeam.value = layout.ppu * layout.dpr;
    const reach = (tribar.rhoMin + tribar.rhoMax) / 2;       // typical distance, dock to centre
    const cx = layout.restPx.x - reach * layout.dir.x * layout.ppu, cy = layout.restPx.y + reach * layout.dir.y * layout.ppu;
    backdrop.place(layout, cx, cy, tribar.radius * layout.ppu);
    monument.uniforms.uFocus.value.set(layout.rest.x - reach * SHADING.mistFocus * layout.dir.x, layout.rest.y - reach * SHADING.mistFocus * layout.dir.y);
    stage.mistRadii(monument.uniforms.uMist.value);
    monument.uniforms.uGlyphTurn.value = layout.portrait ? 1 : 0;   // upright on the block at the light (src/glyphTexture.js)
    picked.still = false;     // the same pointer is over a different picture
    mark();
  }
  const resizeObserver = new ResizeObserver(resize);
  // How sharp: the picture at rest as the machine can, in motion as it can in time (src/pace.js).
  const pace = createPace({ start: stage.first, of: THEME.name, most: stage.reserved }), fence = createFence(stage.gl);
  let stillFor = 0, quiet = false;   // s since a frame last showed motion; whether this one is the picture at rest
  function sharpen(dpr) {
    if (!stage.sharpen(dpr)) return;
    fresh = true;
    dust.uniforms.uPixelRatio.value = stage.layout.dpr;
    lantern.trailUniforms.uPixelsPerBeam.value = stage.layout.ppu * stage.layout.dpr;
    backdrop.sharpen(stage.layout.dpr);
  }

  // ---- the frame, in order ---------------------------------------------------------------
  function advanceArrival(dt) {
    arrival.sample = null;
    if (arrival.done) return;
    // The swing is turned once, for the dock the loop opens at (src/intro.js).
    if (arrival.time === 0) intro.dock(voyage.position, stage.layout.restAngle, stage.layout.portrait);
    arrival.time = Math.min(intro.duration, arrival.time + dt * arrival.rate);
    const sample = arrival.sample = intro.sample(arrival.time);
    if (!arrival.ignited && arrival.time >= INTRO.ignite) {
      // The seam shuts, and the light is struck from the impact: it is born at the seam and
      // settles onto the first step. From here the visitor is in: input is taken and the
      // page is ready, while the blocks finish settling under them.
      arrival.ignited = true;
      if (!state.calm && !flags.skipIntro) { strike(1); splay.breathe(INTRO.breath); sound.ignite(); light.snap(voyage.position - 0.5); burstAt(seamPoint); }
      state.phase = 'idle';
      hooks.ready();
    }
    if (!arrival.live && arrival.time >= INTRO.uiIn) { arrival.live = true; ui.reveal(); }
    if (arrival.time >= intro.duration) {
      arrival.done = true;
      arrival.sample = null;
      if (!arrival.ignited) { arrival.ignited = true; state.phase = 'idle'; hooks.ready(); }
      if (!arrival.live) { arrival.live = true; ui.reveal(); }
    }
  }

  /** Stations between the light and the presented step, round the loop; 0 with nothing presented. */
  function lightAway() {
    if (state.selected < 0) return 0;
    let away = Math.abs(light.value - state.selected) % tribar.stepCount;
    return away > tribar.stepCount / 2 ? tribar.stepCount - away : away;
  }
  /** The light is at the presented step's dock and still: the one place it leaves for the door from. */
  const docked = () => lightAway() < MOTION.doorDocked && Math.abs(light.velocity) < MOTION.stoneRestSpeed;
  const doorWant = { open: 0, block: -1 };
  function wantDoor() {
    const block = blockOf(state.selected);
    // The light leaning in comes back to its dock before its door may shut or move (its step stays
    // up for it meanwhile: now.heldBlock).
    if (door.block >= 0 && lean.value > LEAN_HOME) { doorWant.block = door.block; doorWant.open = 1; return doorWant; }
    // A door still open on a step the visitor has left shuts there first, as that step drops.
    if (door.block >= 0 && door.block !== block && door.open > 0) { doorWant.block = door.block; doorWant.open = 0; return doorWant; }
    doorWant.block = block;
    // The slot is revealed by the rising step and opened by the arriving light; departing, it is open.
    const lifted = block >= 0 && (lifts.now[block] > 0 || state.calm) && trade.aloft[block] === 0;
    doorWant.open = block >= 0 && (departure.t >= 0 || (lifted && lightAway() < MOTION.doorReach)) ? 1 : 0;
    return doorWant;
  }
  function advanceDoor(dt) {
    // The slot opens as the light arrives and shuts faster than the step drops, so a seated
    // step never shows an open door. The link is followed once.
    const want = wantDoor();
    door.block = want.block;
    if (state.calm) door.open = want.open;
    else door.open = Math.min(1, Math.max(0, door.open + (want.open ? dt / MOTION.doorOpen : -dt / MOTION.doorClose)));
    // The slot is heard as it starts to slide: open from shut, or shut from wide open.
    if (door.block >= 0 && doorWas === 0 && door.open > 0) sound.door(true, state.calm ? 0.05 : MOTION.doorOpen, panAt(tribar.blocks[door.block].center));
    else if (door.block >= 0 && doorWas === 1 && door.open < 1) sound.door(false, state.calm ? 0.05 : MOTION.doorClose, panAt(tribar.blocks[door.block].center));
    doorWas = door.open;
    // Leaning in: only at a door wide open on the presented step, the light docked, the seam shut (as
    // for going in, so the way is the proven one), and only while the visitor points at the way in.
    // Going in, the lean is where the slide begins; with the light gone, it is spent.
    if (departure.t < 0) {
      const asked = state.peek || (state.focusSource === 'scene' && state.focus >= 0 && state.focus === state.selected);
      const presented = door.block >= 0 && door.block === blockOf(state.selected);
      lean.target = asked && !state.calm && presented && door.open === 1 && docked() && tilt.shut && splay.shut ? 1 : 0;
      // Called home by the presentation ending or moving on, it comes back briskly: its step waits.
      lean.omega = presented ? MOTION.lightOmega : MOTION.lightOmega * MOTION.leanHome;
      if (state.calm || (lean.target === 0 && lean.value < LEAN_HOME)) lean.snap(0); else lean.step(dt);
    } else if (departure.gone) lean.snap(0);
    if (departure.t < 0) fadeFrom = -1;
    if (departure.t < 0 || departure.gone) return;
    // The light leaves only through a door the eye can see and it can pass: the seam shut (on a
    // seam step a torn seam puts the far start in front of the riser; about 0.15 s), the slot
    // wide open, and the light at its dock, where its way over the nosing is proven clear.
    if (departure.t === 0 && (!tilt.shut || !splay.shut || trade.airborne || door.open < 1 || !docked())) return;
    departure.t += dt;
    // The scene fades to the void from the moment the light is in (its light leaves the outside
    // stone then, but for the spill through the opening), and the link follows the fade.
    if (fadeFrom < 0 && (lit.inside >= 0.5 || departure.t >= MOTION.doorTotal - MOTION.doorFade)) { fadeFrom = departure.t; ui.leaving(true); }
    if (fadeFrom >= 0 && departure.t >= fadeFrom + MOTION.doorFade) hooks.leave();
  }

  /** The cavity's direct light (mean and lit share, per unit power) for the light at L, solved again only when it moved. */
  function solveBounce(L, ho, depth) {
    if (L[0] === lit.L[0] && L[1] === lit.L[1] && L[2] === lit.L[2] && ho === lit.ho && depth === lit.depth) return lit;
    lit.L[0] = L[0]; lit.L[1] = L[1]; lit.L[2] = L[2]; lit.ho = ho; lit.depth = depth;
    return cavityLight(L, ho, depth, lit);
  }
  /** The door's uniforms, with the light at door-frame point L of the given power (breathing) and hold (not). */
  function doorUniforms(open, L, power, hold) {
    const u = monument.uniforms;
    if (!(door.block >= 0 && door.open > 0)) { u.uDoor.value.set(-1, 0, -1, SHADING.doorDepth); u.uDoorBounce.value = 0; lit.mean = lit.share = 0; lit.ho = -1; return; }
    const f = doorAt, next = (door.block + 1) % tribar.blocks.length;
    u.uDoor.value.set(door.block, open, next, f.depth);
    u.uDoorO.value.fromArray(f.origin);
    u.uDoorAxes.value.set(
      f.x === 0 ? 1 : 0, f.x === 1 ? 1 : 0, f.x === 2 ? 1 : 0,
      f.y === 0 ? 1 : 0, f.y === 1 ? 1 : 0, f.y === 2 ? 1 : 0,
      f.z === 0 ? 1 : 0, f.z === 1 ? 1 : 0, f.z === 2 ? 1 : 0,
    );
    u.uDoorLight.value.set(L[0], L[1], L[2], power);
    u.uDoorHold.value = hold;
    const v = stage.view;
    u.uDoorView.value.set(v[f.x], v[f.y], v[f.z]);
    // The block in front of the near end's last step is the far start's first cube: beside it, where the carry stands it.
    if (next === 0) u.uDoorShift.value.fromArray(seam.carry); else u.uDoorShift.value.set(0, 0, 0);
    u.uDoorBounce.value = PALETTE.stoneAlbedo * solveBounce(L, open * SHADING.doorHeight / 2, f.depth).mean;
  }
  /**
   * The light as each block sees it (src/door.js lightFor: its depth resolved from the block's side of
   * the seam; or, where the door places it, that point carried the same way), and the faces it holds
   * (src/hold.js), times `strength`: an unlit light holds nothing. Local to each block, like the
   * door's own light: nothing depends on distance along the view.
   */
  function lights(held, strength) {
    if (held) {
      fromDoor(doorAt, doorLight, heldAt);
      lightFor(tribar, owner.loopOf[door.block], light.value, seam.carry, doorThere);
    }
    for (let i = 0; i < tribar.blocks.length; i++) {
      lightFor(tribar, owner.loopOf[i], light.value, seam.carry, blockLight);
      for (let k = 0; k < 3; k++) seenLight[i * 3 + k] = blockLight[k] + (held ? heldAt[k] - doorThere[k] : 0);
    }
    owner.solve(seenLight, lifts.now, faceOwn, { strength, door: held ? door.block : -1 });
    if (trade.airborne) for (let i = 0; i < tribar.blocks.length; i++) if (trade.aloft[i] > 0) lightAway3(i);
    monument.setLights(seenLight, faceOwn);
  }
  /** A block out of its slot is lit in its own axes, however it is turned, and leaves the light's reach as it leaves the loop. */
  function lightAway3(i) {
    const b = tribar.blocks[i], a = trade.aloft[i], j = i * 3, q = i * 4, v = stage.view;
    for (let k = 0; k < 3; k++) {
      point3[k] = b.center[k] + trade.offset[j + k] + (k === b.tread ? lifts.now[i] : 0);
      blockLight[k] = seenLight[j + k] - (point3[k] - v[k] * trade.depth[i]) + v[k] * 8 * a;
      faceOwn[j + k] *= 1 - smoothstep(0, 0.5, a);
    }
    turnBack.set(-trade.twist[q], -trade.twist[q + 1], -trade.twist[q + 2], trade.twist[q + 3]);
    x3.set(blockLight[0], blockLight[1], blockLight[2]).applyQuaternion(turnBack);
    seenLight[j] = point3[0] + x3.x; seenLight[j + 1] = point3[1] + x3.y; seenLight[j + 2] = point3[2] + x3.z;
  }
  const turnBack = new Quat();
  /** The opening's outline on screen (world x, y): corner (-y, -z) and its two edges, into cornerW. */
  function outline(ho) {
    for (let k = 0; k < 3; k++) {
      corner3[0] = 0; corner3[1] = k === 1 ? ho : -ho; corner3[2] = k === 2 ? SHADING.doorWidth / 2 : -SHADING.doorWidth / 2;
      structToWorld(fromDoor(doorAt, corner3, point3), cornerW[k]);
    }
    cornerW[1].sub(cornerW[0]); cornerW[2].sub(cornerW[0]);
    return cornerW;
  }

  /** How far apart the two blocks of joint i stand: its splay, or either block away. */
  const apartAt = (i, gap) => Math.max(gap, trade.stand[i], trade.stand[(i + 1) % tribar.blocks.length]);
  function present() {
    const { clock } = state;
    const shake = impact.scale * Math.exp(-impact.age * IMPACT.shakeDecay) * Math.sin(impact.age * IMPACT.shakeHz * 2 * Math.PI) * IMPACT.shakeAmount;
    const flash = impact.scale * Math.exp(-impact.age * IMPACT.flashDecay);
    const sample = arrival.sample;
    const fade = sample ? sample.exposure : 1;
    const breathe = 1 + MOTION.breatheDepth * Math.sin(clock * MOTION.breatheHz * 2 * Math.PI);
    const struck = arrival.ignited ? 1 - Math.exp(-impact.age * IMPACT.igniteRate) + flash * IMPACT.flashLantern : 0;
    // The light's power, and its hold on the stone it lights (how much of the key it displaces):
    // the hold never breathes, so through the breath only the brightness moves and the hue stays.
    const steady = state.phase === 'intro' ? struck : 1 + flash * IMPACT.flashLantern;
    const lanternPower = steady * breathe, hold = Math.min(steady, 1);

    // The tilt turns about the point the light rests on at the stone's current position
    // (the dock, once seated), so the light never leaves its ring; through the seam that
    // point cross-fades between the two ends like the light itself, and never jumps.
    tribar.pathAt(stone.value, near3, 0); tribar.pathAt(stone.value, far3, 1);
    const across = tribar.seamBlend(stone.value);
    for (let k = 0; k < 3; k++) anchor3[k] = near3[k] + (far3[k] - near3[k]) * across;
    stage.setZoom(sample ? sample.zoom : 1);
    // The arrival's line of sight is fixed to the monument; seen from this dock it is this tilt.
    if (sample) tiltToward(sample.view, stage.layout.restAngle - tribar.thetaAt(stone.value) + sample.roll, swing);
    else swing[0] = swing[1] = 0;
    stage.setPose(
      stone.value, sample ? sample.roll : 0,
      swing[0] + tilt.yaw.value, swing[1] + tilt.pitch.value,
      shake * IMPACT.shakeX, shake, sample ? null : anchor3,
    );
    // The seam for this pose: where the far start's phantoms stand along the view, in front of
    // the near end and never inside it (src/seam.js).
    trade.face(stage.view);
    seam.away.set(trade.aloft);
    seam.solve(stage.view, null, lifts.now, trade);

    // Crossing the seam the light is drawn at both ends; each block sees one light between them,
    // weighted like the sprites (src/door.js lightFor; one place at rest).
    let blend = tribar.seamBlend(light.value);
    stage.structToStage(tribar.pathAt(light.value, undefined, 0), lightStage);
    // The door, and the light as it sees it: the drawn light, its depth resolved from the door's
    // side of the seam (src/door.js lightFor). On the way in the door places the light.
    const open = easeOutCubic(door.open);
    const doorOn = door.block >= 0 && door.open > 0;
    if (doorOn) { doorFrame(tribar.blocks[door.block], lifts.now[door.block], doorAt); if (trade.active) for (let k = 0; k < 3; k++) doorAt.origin[k] += trade.offset[door.block * 3 + k]; }
    const wasSliding = sliding;
    sliding = doorOn && departure.t > 0;
    let held = false;
    if (doorOn && pinned) { doorLight[0] = pinned[0]; doorLight[1] = pinned[1]; doorLight[2] = pinned[2]; held = true; }
    else if (doorOn) {
      toDoor(doorAt, lightFor(tribar, tribar.blocks[door.block].station, light.value, seam.carry, point3), doorLight);
      if (sliding) {
        // From its dock, over the nosing, to the porch, in: carrying on from as far as it leaned.
        if (!wasSliding) { path.plan(doorLight, doorAt.depth); slideFrom = lean.value * path.alongTo(SHADING.doorLean); sound.enter(MOTION.doorSlide, panAt(doorAt.origin)); }
        path.at(slideOn(departure.t / MOTION.doorSlide, path.porch, slideFrom), doorLight);
        held = true;
      } else if (lean.value > 0) {
        // Leaning in: the first stretch of the same way, as far as just past the nosing.
        path.plan(doorLight, doorAt.depth);
        path.at(lean.value * path.alongTo(SHADING.doorLean), doorLight);
        held = true;
      }
    }
    if (held) { stage.structToStage(fromDoor(doorAt, doorLight, point3), lightStage); blend = 0; }
    stage.stageToWorld(lightStage, lightWorld);
    stage.stageToWorld(stage.structToStage(tribar.pathAt(light.value, undefined, 1), v3), farWorld);
    // Where the light is drawn: crossing the seam, between its two ends as the sprites are weighted.
    drawnWorld.lerpVectors(lightWorld, farWorld, blend);
    // Gone in at the door, the light reaches the outside only through the opening (the spill), and
    // the riser round the opening hides it from the eye.
    const ho = open * SHADING.doorHeight / 2;
    const inside = doorOn ? insideness(doorLight, ho) : 0;
    lit.inside = inside;
    // Going in, it leaves the outside stone: inside the wall it reaches it only through the opening.
    const outside = lanternPower * smoothstep(0.5, 1, 1 - inside);
    lantern.setLight(lightWorld, farWorld, LANTERN_Z, lanternPower, blend);
    if (inside > 0 && !monument.clear?.(door.block)) { outline(ho); lantern.setMask(inside, cornerW[0], cornerW[1], cornerW[2]); } else lantern.setMask(0);
    lantern.uniforms.uTime.value = clock;
    const comet = state.calm || departure.t > 0 ? 0 : Math.min(1, Math.abs(light.velocity) / MOTION.trailFullSpeed) * lanternPower;
    if (comet > 0 || trailDrawn) {     // at rest the comet is invisible and its points are left alone
      for (let k = 0; k < lantern.trailPoints; k++) {
        const age = (k + 1) / lantern.trailPoints;
        const s = light.value - light.velocity * age * MOTION.trailSeconds;
        structToWorld(tribar.pathAt(s, undefined, 0), w3);
        structToWorld(tribar.pathAt(s, undefined, 1), x3);
        lantern.setTrailPoint(k, w3, x3, LANTERN_Z, comet * (1 - age) ** 2, tribar.seamBlend(s));
      }
      lantern.commitTrail();
      trailDrawn = comet > 0;
    }

    monument.setDynamics(lifts.now, lifts.emphasis, seam, trade.offset, splay.velocity, trade.twist, trade);
    const u = monument.uniforms;
    if (u.uShut) for (let i = 0; i < tribar.blocks.length; i++) u.uShut.value[i] = shut(apartAt(i, i === tribar.blocks.length - 1 ? 0 : splay.gaps[i]));   // (the seam's is uCorner.x)
    // The light inside an open joint: strongest beside the light, fading round the loop.
    if (u.uGlow) {
      const n = tribar.blocks.length, here = blockOf(voyage.current()) + 0.5;
      for (let i = 0; i < n; i++) {
        let away = Math.abs(i + 1 - here) % n; if (away > n / 2) away = n - away;
        // A slot stood open shows it wherever it is: what was in the joint is what the block took with it.
        const empty = Math.max(trade.aloft[i], trade.aloft[(i + 1) % n]);
        u.uGlow.value[i] = trade.active ? SHADING.jointGlow * hold * smoothstep(0.02, 0.22, apartAt(i, splay.gaps[i])) * Math.max(Math.exp(-((away / SHADING.jointReach) ** 2)), 0.75 * empty) : 0;
      }
    }
    // The arrival's lens, looking along the monument's own centre.
    const lens = sample ? sample.lens : 0;
    if (u.uLens) { u.uLens.value = lens; u.uLensAt.value.set(stage.base.x, stage.base.y); }
    dust.uniforms.uLens.value = lens; dust.uniforms.uLensAt.value.set(stage.base.x, stage.base.y);
    dust.uniforms.uDolly.value = lens * 60;
    dust.uniforms.uParallax.value.set(Math.sin(swing[0] + tilt.yaw.value), -Math.sin(swing[1] + tilt.pitch.value));
    const lightX = drawnWorld.x, lightY = drawnWorld.y;
    u.uStageRot.value.copy(stage.stageRot);
    u.uRigRot.value.setFromMatrix4(stage.rig.matrix);   // the tilt: a bumped normal into world space
    u.uLantern.value = outside;
    u.uTime.value = clock;
    u.uExposure.value = fade * (1 - TRADE.hush * hush) * (1 + flash * IMPACT.flashExposure);
    u.uDim.value = dim.value;
    u.uSelected.value = blockOf(state.selected);
    u.uSwell.value.set(idle.swellHead, idle.swellAmp);
    // Where a phantom hides it the near end stands just behind the far start (src/monument.js).
    u.uSeamDepth.value = (seam.offset + SEAM_BEHIND) * stage.depthPerBeam;
    // A corner's joint line is drawn only while its two blocks touch: the seam's while it is shut.
    u.uCorner.value.set(shut(seam.tear), 1, 1);
    doorUniforms(open, doorLight, lanternPower, hold);
    lights(held, hold);
    backdrop.uniforms.uTime.value = clock;
    backdrop.uniforms.uExposure.value = 1;   // the air is there from the first frame (the canvas fades up from its tone)
    dust.uniforms.uTime.value = clock;
    dust.uniforms.uFade.value = fade;
    dust.uniforms.uLight.value.set(lightX, lightY, outside);
  }

  function noteArrival() {
    if (state.phase === 'intro') return;
    const moving = Math.abs(stone.value - voyage.position) > MOTION.arriveEps || Math.abs(stone.velocity) > MOTION.stoneRestSpeed;
    // The dock answers when the monument seats a new station.
    if (stoneMoving && !moving && !voyage.scrubbing && voyage.position !== arrivedAt) {
      arrivedAt = voyage.position;
      ui.arrive();
      sound.seat(voyage.current());
      if (!state.calm) burstAt(tribar.stations[voyage.current()].tread);
    }
    stoneMoving = moving;
    state.phase = moving && voyage.position !== arrivedAt ? 'travel' : 'idle';
  }

  const tagSide = { focus: -1, a: 1, b: 0, far: 1 };
  const tagAt = { x: 0, y: 0 }, tagSize = { w: 0, h: 0 };
  const CORNERS = [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  /** Would a tag centred here run onto stone (its centre and corners are hit-tested like a
   *  pointer), or onto the dock, the leader or the caption's head (it would read as a caption)? */
  function tagCovers(x, y) {
    if (ui.onFurniture(x, y, tagSize.w, tagSize.h)) return true;
    const hw = tagSize.w / 2 - 2, hh = tagSize.h / 2 - 2;
    for (let k = 0; k < CORNERS.length; k++) {
      if (stage.pick(x + CORNERS[k][0] * hw, y + CORNERS[k][1] * hh, lifts.now, seam, trade.active, trade.offset) >= 0) return true;
    }
    return false;
  }
  // Retreat directions, in units of the outward one: in portrait the band below the light is
  // the caption's, so the tag tries either side first.
  const RETREAT_WIDE = [[1, 0], [-1, 0], [0, 1], [0, -1]], RETREAT_TALL = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  function point() {
    if (state.phase !== 'intro' && pointer.inside && !pointer.dragging) {
      // The hit test is remade only when the pointer or the stone has moved.
      const still = stone.resting && tilt.resting && splay.resting && trade.resting && lifts.resting && idle.block < 0 && impact.age > IMPACT.life;
      if (pointer.x !== picked.x || pointer.y !== picked.y || !still || !picked.still) {
        picked.x = pointer.x; picked.y = pointer.y;
        picked.station = hooks.pickStation(pointer.x, pointer.y);
      }
      picked.still = still;
      const { station } = picked;
      if (station >= 0) hooks.setFocus(station, 'scene'); else if (state.focusSource === 'scene') hooks.setFocus(-1, '');
    }
    const { focus } = state;
    if (focus < 0 || state.focusSource !== 'scene' || !works[focus]) return;
    // The pointed-at step is named on the step itself, unless the caption already names it.
    if (focus === voyage.current()) { ui.setTag(-1); return; }
    const { tread } = tribar.stations[focus], moved = blockOf(focus) * 3;
    for (let k = 0; k < 3; k++) point3[k] = tread[k] + trade.offset[moved + k];   // where the step is drawn, splayed or home
    stage.project(point3, px);
    const { width, height, ppu } = stage.layout;
    const ox = px.x - (width / 2 + stage.base.x * ppu), oy = px.y - (height / 2 - stage.base.y * ppu);
    const len = Math.hypot(ox, oy) || 1;
    const reach = DIM.beam * ppu * UI.tagClearance + UI.tagOffset;   // clear of the block, outward
    ui.tagSize(focus, tagSize);
    // Outward from the centre, unless that runs onto stone (the step's own length, or the
    // next side's): then inward, or to either side, the first that is clear of all of it.
    const ux = ox / len, uy = oy / len;
    tagAt.x = px.x + ux * reach; tagAt.y = px.y + uy * reach;
    // While blocks move the tag keeps the side it took for as long as that is clear: it must not hop about.
    if (!trade.airborne || tagSide.focus !== focus) { tagSide.a = 1; tagSide.b = 0; tagSide.far = 1; tagSide.focus = focus; }
    else {
      const { a, b, far } = tagSide;
      tagAt.x = px.x + (a * ux - b * uy) * reach * far; tagAt.y = px.y + (a * uy + b * ux) * reach * far;
    }
    if (tagCovers(tagAt.x, tagAt.y)) {
      const order = stage.layout.portrait ? RETREAT_TALL : RETREAT_WIDE;
      let clear = false;
      search: for (const far of UI.tagRetreat) {
        for (const [a, b] of order) {
          // a along the outward direction, b across it
          const dx = a * ux - b * uy, dy = a * uy + b * ux;
          const x = px.x + dx * reach * far, y = px.y + dy * reach * far;
          if (!tagCovers(x, y)) { tagAt.x = x; tagAt.y = y; tagSide.a = a; tagSide.b = b; tagSide.far = far; clear = true; break search; }
        }
      }
      if (!clear && trade.airborne) { ui.setTag(-1); return; }   // no room beside a block in flight: the rail names it
    }
    ui.setTag(focus, tagAt.x, tagAt.y);
  }

  /** The continuous voices: how fast the stone and its steps and the light move, and the swell (src/sound.js). */
  function listen(dt) {
    if (!sound.live) { sidesWere = -1; liftWas.set(lifts.now); return; }
    const moving = !state.calm && dt > 0;
    // The arrival: the blocks coming home, measured by how far they still are.
    let sides = 0;
    if (arrival.sample) for (let j = 0; j < splay.offset.length; j++) sides += Math.abs(splay.offset[j]);
    const gathering = moving && sidesWere >= 0 ? Math.abs(sidesWere - sides) / dt / (tribar.blocks.length * 8) : 0;
    sidesWere = arrival.sample ? sides : -1;
    let shifting = 0;
    for (let i = 0; i < liftWas.length; i++) { shifting += Math.abs(lifts.now[i] - liftWas[i]); liftWas[i] = lifts.now[i]; }
    heard.rumble = moving ? Math.max(Math.abs(stone.velocity) / SOUND.rollFull, shifting / dt / SOUND.grindFull, gathering) : 0;
    heard.light = moving && departure.t < 0 ? Math.abs(light.velocity) / MOTION.trailFullSpeed : 0;
    heard.swell = idle.swellAmp; heard.swellHead = idle.swellHead;
    if (idle.swellAmp > 0) heard.swellPan = panAt(tribar.blocks[Math.floor(idle.swellHead) % tribar.blocks.length].center);
    sound.step(heard);
  }

  function tick(stamp) {
    const wasAsleep = asleep;
    asleep = false;
    if (wasAsleep && !stirred && stamp < due - EARLY) { asleep = true; raf = requestAnimationFrame(tick); return; }   // the film's next picture is not due on this one
    raf = requestAnimationFrame(tick);
    const since = lastStamp ? stamp - lastStamp : 1000 / 60;
    // ?slow=k scales the clock here, before anything integrates. (Woken by the visitor, the scene has only just begun to answer:
    // what it slept through is not motion it has missed.)
    const dt = Math.min(MOTION.maxFrame, (wasAsleep && stirred ? Math.min(since, 1000 / 60) : since) / 1000) / flags.slow;
    if (drew && !quiet && lastStamp && !wasAsleep) pace.frame(since);   // only frames in a row
    lastStamp = stamp; stirred = false;
    // The film's pictures are due on its own beat, not so long after the last: a display whose frames do not divide it still shows them all.
    const film = stamp >= due - EARLY;
    if (film) { const every = Math.max(FILM, pace.breath); due = Math.max(due + every, stamp + every / 2); }
    drew = advance(dt, film);
    if (state.settled && !state.dirty && !stirred) { cancelAnimationFrame(raf); sleep(); }
  }
  /** One step of everything, then a render when the picture can have changed.
   *  @param film whether the idle life's next picture is due  @returns whether it rendered */
  let measuring = false;     // cost() draws for itself
  function advance(dt, film = true) {
    const { calm } = state;
    if (!calm) state.clock += dt;       // reduced motion freezes every time-driven effect, grain included

    now.calm = calm; now.clock = state.clock; now.dragging = pointer.dragging;
    now.hold = now.quiet = state.phase === 'intro';
    now.seated = state.phase === 'idle';
    voyage.step(dt, now);
    advanceArrival(dt);
    // The paradox locks shut again: a jolt sized by how wide the seam was torn, and only for a
    // gesture that ends in the scene. None for a hand that merely came to rest, none for a reach
    // that ends on the rail, the caption, the name or the links (the eye is there, not on the
    // stone), and none while the light is leaving through the door.
    const tear = tilt.step(dt, calm);
    if (tear > 0 && pointer.inside && state.phase !== 'intro' && departure.t < 0) {
      const size = smoothstep(IMPACT.tearFrom, IMPACT.tearFull, tear);
      if (size > 0) strike(IMPACT.tiltLock * size);
      if (tear >= IMPACT.tearDust) burstAt(seamPoint, size);
    }
    now.currentBlock = blockOf(voyage.current()); now.focusBlock = blockOf(state.focus); now.selectedBlock = blockOf(state.selected);
    now.heldBlock = lean.value > LEAN_HOME && door.block !== now.selectedBlock ? door.block : -1;
    now.offerBlock = blockOf(trade.offer);
    now.sillBlock = now.selectedBlock >= 0 ? (now.selectedBlock + 1) % tribar.blocks.length : -1;
    now.settling = null;
    idle.step(dt, now);
    now.beatBlock = idle.block; now.beatLift = idle.lift;
    lifts.step(dt, now);
    // Contacts: a step that dropped back onto the loop raises dust, more after a long fall.
    if (!calm) {
      for (const b of lifts.landed) burstFromTread(b, Math.min(1, Math.sqrt(lifts.fallen[b] / MOTION.selectLift)));
      if (idle.landed >= 0) burstFromTread(idle.landed, 1);
    }
    // The blocks part under the hand, and at rest shut again one by one (src/splay.js).
    hand.on = pointer.inside; hand.x = (pointer.x - stage.layout.width / 2) / stage.layout.ppu; hand.y = (stage.layout.height / 2 - pointer.y) / stage.layout.ppu;
    backToStruct.copy(stage.stageRot).transpose();
    parting.calm = calm; parting.at = stone.value; parting.roll = Math.abs(stone.velocity);
    parting.still = door.open > 0 ? door.block : -1;
    parting.sample = arrival.sample && !arrival.ignited ? arrival.sample : null;
    // While blocks are away the loop holds its breath: every joint a little open, to lock once they are home.
    if (trade.airborne && !calm && state.selected < 0 && departure.t < 0) splay.breathe(TRADE.breath);
    if (departure.t >= 0) splay.release();
    splay.step(dt, parting);
    exchange(dt);
    for (const i of splay.contacts) {
      const slam = parting.sample !== null;
      sound.contact(slam ? 1 : 0.35 * splay.force[i]);
      if (slam) burstAt(treadOf(i), 0.5);
    }
    dim.target = state.selected >= 0 ? 1 : 0;
    if (calm) dim.snap(dim.target); else dim.step(dt);
    advanceDoor(dt);
    impact.age += dt;

    present();
    noteArrival();
    point();
    listen(dt);

    // Settled: every spring landed exactly, nothing in flight, nothing pending from the
    // visitor, no idle beat under way. The picture can then only change by an intent
    // (which marks it dirty) or, with motion allowed, by the slow idle life.
    const want = wantDoor();
    const doorStill = door.open === want.open && door.block === want.block && departure.t < 0 && !pinned && lean.resting;
    state.settled = state.phase !== 'intro' && !voyage.scrubbing && !pointer.dragging && doorStill
      && light.resting && stone.resting && tilt.resting && splay.resting && trade.resting && echo.resting && dim.resting && lifts.resting && idle.resting
      && impact.age > IMPACT.life && !monument.wobbling && !(!calm && (state.clock < lively || dust.bursting(state.clock)));   // a calm clock never expires a burst
    if (measuring) return false;
    const moves = !state.settled && differs();
    stillFor = moves ? 0 : stillFor + dt;
    if (!moves && !state.dirty && !(film && !calm)) return false;
    // In motion a frame has to be ready in time; once it has all come to rest (a lift hanging in the air has not) the next picture is as sharp as they come.
    quiet = calm || (!moves && !pointer.dragging && idle.block < 0 && stillFor >= MOTION.sharpAfter);
    sharpen(quiet ? pace.still : pace.moving);
    stage.render(); state.renders++; look(); sight.keep();
    // The first frame drawn into a drawing buffer just made (a load, a resize, another sharpness) is not to be trusted on some
    // cards: seen on an NVIDIA card under ANGLE, where with antialiasing the stencil marks of such a frame came out wrong in
    // places and blocks were misdrawn at the seam, or left out. The frame after it is right, so it is asked for at once: with
    // motion allowed the film's next would paint over it, but only then, and under reduced motion nothing would.
    state.dirty = fresh; fresh = false;
    if (quiet ? pace.rests : pace.asks) fence.time(quiet ? pace.rested : pace.drawn);
    if (!drawn) { drawn = true; ui.drawn(); }   // the first real frame exists: fade the canvas up
    return true;
  }
  /** Whether this frame shows anything the last one drawn did not, the slow idle life aside. */
  function differs() {
    if (arrival.sample || state.phase === 'intro' || trade.airborne || idle.swellAmp > 0 || departure.t >= 0 || pinned || state.clock < lively || monument.wobbling
      || dust.flying(state.clock) || !echo.resting) return true;
    for (let i = 0; i < trade.waves.length; i++) if (trade.waves[i][2] > 0) return true;
    look();
    return sight.changed();
  }
  /** Everything else that moves the picture, written down in what the eye can catch (src/sight.js). */
  function look() {
    const { ppu } = stage.layout, across = tribar.radius * ppu, u = monument.uniforms;
    sight.begin();
    const e = stage.stageRot.elements, q = stage.rig.quaternion, p = stage.rig.position;
    for (let k = 0; k < 9; k++) sight.px(e[k] * across);
    sight.px(q.x * 2 * across); sight.px(q.y * 2 * across); sight.px(p.x * ppu); sight.px(p.y * ppu);
    sight.px(light.value * ppu); sight.px(drawnWorld.x * ppu); sight.px(drawnWorld.y * ppu); sight.px(lean.value * ppu);
    sight.px(door.open * SHADING.doorHeight * ppu); sight.px(door.block * 1e3); sight.px(state.selected * 1e3);
    sight.beams(lifts.now, ppu); sight.beams(trade.offset, ppu); sight.beams(trade.twist, 2 * ppu);
    sight.lights(lifts.emphasis, 0.16); sight.lights(trade.heat, 1); sight.lights(faceOwn, 2);
    sight.light(dim.value * SHADING.dimSelected); sight.light(u.uExposure.value);
    // The light's power without its breath, which is the idle life's.
    sight.light(impact.scale * Math.exp(-impact.age * IMPACT.flashDecay) * IMPACT.flashLantern); sight.light(Math.exp(-impact.age * IMPACT.igniteRate));
    sight.light(Math.min(1, Math.abs(light.velocity) / MOTION.trailFullSpeed) * LANTERN.trailGain);
  }
  /** The works changing places, and what each moment of it does to the rest of the scene. */
  function exchange(dt) {
    const e = stage.stageRot.elements;   // its rows are the picture's axes
    for (let k = 0; k < 3; k++) { carry.right[k] = e[k * 3]; carry.up[k] = e[k * 3 + 1]; carry.view[k] = stage.view[k]; }
    carry.calm = state.calm;
    // Of its own accord only when the monument is seated, and never under someone aiming at the rail.
    carry.free = state.phase === 'idle' && arrival.done && departure.t < 0 && !pointer.dragging && state.focusSource !== 'rail' && ui.focusedIndex() < 0;
    carry.at = voyage.current();
    carry.pace = departure.t >= 0 ? 3 : 1;   // the light waits for no block
    carry.hand = handDepth ? handAt(pointer.x, pointer.y, handDepth) : null;
    trade.step(dt, carry);
    for (const map of trade.commits) {
      lifts.trade(Array.from(map, (to, from) => [blockOf(from), blockOf(to)]));
      hooks.traded(map);
      picked.still = false;
    }
    if (!state.calm) {
      for (const s of trade.left) sound.lift(s, panAt(tribar.blocks[blockOf(s)].center));
      for (const s of trade.struck) sound.contact(1);
      for (const { station: s, slam } of trade.landed) {
        burstAt(treadOf(blockOf(s)), slam ? 1.6 : 0.9);
        strike(slam ? TRADE.slam : TRADE.jolt);
        if (slam) sound.ignite();
        sound.land(s, panAt(tribar.blocks[blockOf(s)].center));
      }
    }
    hush += ((trade.great ? 1 : 0) - hush) * (1 - Math.exp(-dt * (trade.great ? TRADE.hushRate : 9)));
    if (!trade.great && hush < 0.002) hush = 0;
    trade.heard();
    trade.ticks(ui.driftTick);
    echo.step(dt, stage.view, stage.stageRot);
  }
  function setRunning(run) {
    cancelAnimationFrame(raf); clearTimeout(nap);
    lastStamp = raf = due = 0; drew = asleep = false;
    pace.rest();
    runs = run && started && !contextDown && !away;
    if (runs) raf = requestAnimationFrame(tick);
  }
  const onVisibility = () => { mark(); setRunning(!document.hidden); awaitContext(); };
  /** A lost context has this long to come back, counted only in view: a hidden page may get it back when shown. */
  function awaitContext() {
    clearTimeout(restoreTimer);
    if (contextDown && !document.hidden && !away) restoreTimer = setTimeout(() => { if (contextDown) hooks.abandon(); }, RECOVERY.restoreTimeout * 1000);
  }
  const onMotionPreference = () => { state.calm = reducedMotion.matches; mark(); };

  return {
    mark, strike,
    /** The theme has changed what it is made of: with a still clock nothing else would have the air painted again. */
    remade() { if (state.calm) backdrop.renew(); else lively = state.clock + MOTION.remadeFor; mark(); },
    /** The block the light is at, by its place in the loop. */
    blockAt: () => blockOf(voyage.current()),
    /** The visitor takes a body in the hand at CSS pixel (x, y). @returns whether it came */
    grab(body, x, y) {
      handDepth = body.P.slice();
      if (body.mode === 0) trade.seat(body.slot, handDepth);
      if (!trade.grab(body, handAt(x, y, handDepth))) { handDepth = null; return false; }
      mark();
      return true;
    },
    /** And lets it go, moving at (vx, vy) CSS px/s. */
    release(vx, vy) {
      handDepth = null;
      const { ppu } = stage.layout, { right, up } = carry;
      const how = trade.release([0, 1, 2].map((k) => (right[k] * vx - up[k] * vy) / ppu), carry);
      if (how === 'thrown') sound.toss(Math.min(1, Math.hypot(vx, vy) / ppu / TRADE.throwMost), 0);
      mark();
      return how;
    },
    /** Test hook: a trade now. */
    trade(size) { const made = !state.calm && arrival.done && departure.t < 0 && trade.now(carry, size); mark(); return made; },
    /** The visitor's switch (src/shuffle.js): turned on, they change places now, or as soon as they are free to. */
    shuffle(on, pressed) {
      const now = on && pressed && !state.calm && arrival.done && departure.t < 0 && trade.resting && trade.now(carry);
      trade.unasked(on, pressed && !now); mark();
    },
    /** The light leaves for the door from where it is drawn this frame. */
    depart() { departure.t = 0; tilt.release(); mark(); },
    /** The link has been followed: no more frames until the page is shown again. */
    pause() { setRunning(false); sound.hush(); },
    /** The page is here again after a departure: the loop runs on. */
    resume() { mark(); setRunning(!document.hidden); },
    /** The list is the page (src/view.js): nothing runs until the scene is asked back. */
    putAway(on) {
      away = on;
      if (on) { clearTimeout(restoreTimer); setRunning(false); sound.hush(); sound.rest(true); return; }
      sound.rest(false);
      if (started) resize();
      setRunning(!document.hidden);
      awaitContext();
    },
    /** Attach to the page and start the loop. */
    start() {
      started = true;
      resizeObserver.observe(canvas);
      resize();
      document.addEventListener('visibilitychange', onVisibility);
      reducedMotion.addEventListener('change', onMotionPreference);
      for (const type of TOUCHES) window.addEventListener(type, stir, { capture: true, passive: true });
      setRunning(!document.hidden);
    },
    // The GL context: pause while it is gone, give up if it never comes back.
    contextLost() {
      contextDown = true;
      setRunning(false);
      drawn = false; ui.drawn(false);   // a lost canvas is blank: it fades up again with its next frame
      awaitContext();
    },
    contextRestored() {
      contextDown = false; fresh = true;
      backdrop.renew(); fence.forget();
      clearTimeout(restoreTimer);
      mark();
      setRunning(!document.hidden);
    },
    /** Test hooks: drop and recover the GL context through WEBGL_lose_context. */
    loseContext: () => stage.loseContext(),
    restoreContext: () => stage.restoreContext(),
    /** CSS pixel centre of a station's tread, lift included (test hook: `locate`). */
    stepPoint(station, out) {
      const b = tribar.blocks[tribar.stations[station].block];
      point3[0] = b.center[0]; point3[1] = b.center[1]; point3[2] = b.center[2];
      point3[b.tread] += b.half[b.tread] + lifts.now[tribar.stations[station].block];
      const at = tribar.stations[station].block * 3;
      for (let k = 0; k < 3; k++) point3[k] += trade.offset[at + k];   // where it is drawn, in its slot or out of it
      return stage.project(point3, out);
    },
    /** The middle of every block as it is drawn, and half a beam, CSS px. And for the pictures that stand in for the blocks (src/carried.js):
     *  `turns`, how far round each of the three axes is from upright, and `whole`, where the picture of them all lies and how far round;
     *  degrees, clockwise. @param at_rest  as they will stand with this work at the light (only while nothing is drawn: the pose is the next frame's again) */
    blockPoints(at_rest = -1) {
      if (at_rest >= 0) stage.setPose(at_rest, 0, 0, 0, 0, 0, null);
      const { ppu, width, height, restAngle } = stage.layout, m = stage.stageRot.elements, phi = restAngle - tribar.thetaAt(at_rest >= 0 ? at_rest : stone.value);
      const at = tribar.blocks.map((b, i) => stage.project(at_rest >= 0 ? b.center : b.center.map((c, k) => c + trade.offset[i * 3 + k]), { x: 0, y: 0, bare: b.step < 0 }));
      const turns = [0, 1, 2].map((k) => Math.atan2(m[k * 3], m[k * 3 + 1]) * 180 / Math.PI);
      const whole = { x: width / 2 + stage.base.x * ppu, y: height / 2 - stage.base.y * ppu, side: acrossWhole(tribar) * ppu, turn: (LAYOUT.wide.restAngle - tribar.thetaAt(0) - phi) * 180 / Math.PI };
      return { at, half: ppu / 2, turns, whole, width, height };
    },
    /** A point on every face the true view can see, by block and axis (tests): its centre, but beside a tread's glyph. */
    facePoints() {
      const out = [];
      tribar.blocks.forEach((b, i) => {
        for (let axis = 0; axis < 3; axis++) {
          const c = b.center.slice();
          c[b.tread] += lifts.now[i];
          c[axis] += b.half[axis];
          if (axis === b.tread && b.step >= 0) c[3 - b.travel - b.tread] += 0.42;   // bare material: a glyph is cut in the middle
          out.push({ block: i, side: b.side, step: b.step, axis, ...stage.project(c, { x: 0, y: 0 }) });
        }
      });
      return out;
    },
    /** Milliseconds per frame for `frames` consecutive frames, tick and GPU together: the
     *  real cost, whatever the display's cadence. A one-pixel readback is the sync; finish()
     *  returns before the queue has drained on some drivers. */
    bench(frames = 90) {
      const { gl } = stage, pixel = new Uint8Array(4);
      const drain = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      drain();
      const t0 = performance.now();
      for (let i = 0; i < frames; i++) { if (!advance(1 / 60)) { stage.render(); state.renders++; } }
      drain();
      return (performance.now() - t0) / frames;
    },
    /** What a frame is made of, ms each: the whole of it, the blocks and the air (what the frame saves without
     *  them), the script's own share; and what it draws. The median of `rounds` runs, taken in turn, so a busy
     *  moment falls on all alike (tools/bench.mjs). */
    /** The frame as data: every draw in the order it is drawn, its state, whether its shaders built, and every
     *  problem the renderer has met (static/flint/flint.js describe). */
    drawn: () => ({ ...stage.gpu.describe(stage.draws), aside: stage.gpu.describe(stage.aside?.painted ?? []).draws }),
    /** What each draw of the frame as it stands costs the card, in ms (static/flint/flint.js profile): the blocks or
     *  bodies, the air laid down, the light, the dust. Resolves to the report. The scene holds still meanwhile.
     *  `without`: names of draws to leave out (a name covers its parts: 'light' is 'light: core' too), to see what the rest costs alone. */
    profile(frames = 8, { without = [] } = {}) {
      measuring = true;
      const draws = stage.draws.filter((d) => !without.some((name) => d.name === name || d.name.startsWith(`${name}:`)));
      return stage.gpu.profile(draws, { camera: stage.camera }, frames).finally(() => { measuring = false; stage.render(); });
    },
    cost(frames = 6, rounds = 5) {
      const { gl, gpu } = stage, pixel = new Uint8Array(4);
      const drain = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      const run = (off) => {
        const shown = off.map((o) => [o, o.visible]), { aside } = stage;
        if (off.includes(backdrop.draw)) stage.aside = null;   // (and nothing painted for it)
        let script = 0;
        drain();
        const t0 = performance.now();
        for (let i = 0; i < frames; i++) {
          const t = performance.now();
          advance(1 / 60); state.renders++;
          script += performance.now() - t;
          shown.forEach(([o]) => { o.visible = false; });
          stage.render();
          shown.forEach(([o, was]) => { o.visible = was; });
        }
        drain();
        stage.aside = aside;
        return [(performance.now() - t0) / frames, script / frames];
      };
      const others = stage.draws.filter((o) => !monument.draws.includes(o) && o !== backdrop.draw);
      const all = [], noBlocks = [], noAir = [], bare = [], middle = (a) => a.sort((x, y) => x - y)[a.length >> 1];
      measuring = true;
      run([]);
      for (let i = 0; i < rounds; i++) { all.push(run([])); noBlocks.push(run(monument.draws)[0]); noAir.push(run([backdrop.draw])[0]); bare.push(run([backdrop.draw, ...monument.draws, ...others])[0]); }
      measuring = false;
      stage.render();
      const ms = middle(all.map((r) => r[0]));
      return { ms, blocks: ms - middle(noBlocks), air: ms - middle(noAir), bare: middle(bare), script: middle(all.map((r) => r[1])), calls: gpu.stats.calls, triangles: gpu.stats.triangles, programs: gpu.programs, dpr: stage.layout.dpr };
    },
    /** Test hook: draw at so many device pixels to a CSS pixel from now on, whatever the pace would have. */
    sharpness(dpr) { pace.fix(dpr); sharpen(dpr); resize(); return stage.layout.dpr; },
    /** QA: hold the light at a door-frame point (x out of the riser, y up, z along the wall; beams),
     *  or let it go (null). Only while a door is open; the light is drawn and lights there. */
    doorPin(at) { pinned = at ? at.slice(0, 3) : null; mark(); return !!(door.block >= 0 && door.open > 0); },
    /** Test hook: the door's light transport against an independent line-of-sight test, in the
     *  model and on the GPU as drawn. `probe` is src/probe.js, which main.js loads only when a
     *  test asks: visitors never fetch it. */
    doorProbe(options, { probeDoor }) {
      if (!(door.block >= 0 && door.open === 1) || departure.t >= 0) return { error: 'no open door: present a work and let the slot open' };
      const { gl } = stage, { width, height, dpr } = stage.layout;
      const hidden = [...lantern.draws, echo.draw, dust.draw].map((o) => [o, o.visible]);
      const u = monument.uniforms, outside = u.uLantern.value, ho = SHADING.doorHeight / 2;
      const result = probeDoor({
        depth: doorAt.depth, ho, ...options,
        block: door.block, station: tribar.blocks[door.block].station,
        // Docked, the light the door sees is its station's own dock, in depth too (beams; NaN while not docked).
        dockError: docked() ? (([x, y, z]) => Math.hypot(x - doorLight[0], y - doorLight[1], z - doorLight[2]))(toDoor(doorAt, tribar.stations[tribar.blocks[door.block].station].anchor, [0, 0, 0])) : NaN,
        // The light as the door sees it, projected, against the light as drawn (CSS px).
        light: doorLight.slice(), drawnPx: stage.worldToPx(drawnWorld, { x: 0, y: 0 }),
        lightPx: stage.worldToPx(structToWorld(fromDoor(doorAt, doorLight, [0, 0, 0]), new Vec3()), { x: 0, y: 0 }),
        view: [u.uDoorView.value.x, u.uDoorView.value.y, u.uDoorView.value.z],
        /**
         * Draws the monument alone, lit only by the door's light at L (none from outside, no sprite), and reads
         * back the opening. With `classify(y, z)` (a point of the opening, door frame: 0 no line of
         * sight from what is seen there, 1 lit, -1 neither) each pixel is checked against it, its
         * neighbours too for the blind ones (the samples of an antialiased pixel spread a pixel).
         */
        render(L, { bounce = true, classify = null } = {}) {
          hidden.forEach(([o]) => { o.visible = false; });
          u.uLantern.value = 0;
          doorUniforms(1, L, 1, 1);
          if (!bounce) u.uDoorBounce.value = 0;
          stage.render();
          const [o, du, dv] = outline(ho);
          const toPx = (w) => stage.worldToPx(w, { x: 0, y: 0 });
          const p0 = toPx(o), pu = toPx(o.clone().add(du)), pv = toPx(o.clone().add(dv));
          const ox = p0.x * dpr, oy = p0.y * dpr, ux = (pu.x - p0.x) * dpr, uy = (pu.y - p0.y) * dpr, vx = (pv.x - p0.x) * dpr, vy = (pv.y - p0.y) * dpr;
          const xs = [ox, ox + ux, ox + vx, ox + ux + vx], ys = [oy, oy + uy, oy + vy, oy + uy + vy];
          const x0 = Math.max(0, Math.floor(Math.min(...xs))), x1 = Math.min(Math.round(width * dpr), Math.ceil(Math.max(...xs)));
          const y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(Math.round(height * dpr), Math.ceil(Math.max(...ys)));
          const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0), pixels = new Uint8Array(w * h * 4);
          gl.readPixels(x0, Math.round(height * dpr) - y1, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
          // Pixels whose centres lie inside the opening by at least 2 device px (clear of its antialiased edge).
          const det = ux * vy - uy * vx, lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
          const mu = 2 * lv / Math.abs(det), mv = 2 * lu / Math.abs(det);
          const hw = SHADING.doorWidth / 2;
          const at = (row, col) => {   // the pixel's centre in the opening: (a along +y, b along +z), 0..1
            const rx = x0 + col + 0.5 - ox, ry = y1 - row - 0.5 - oy;
            return [(rx * vy - ry * vx) / det, (ux * ry - uy * rx) / det];
          };
          let classes = null;
          if (classify) {
            classes = new Int8Array(w * h).fill(-1);
            for (let row = 0; row < h; row++) {
              for (let col = 0; col < w; col++) {
                const [a, b] = at(row, col);
                if (a > 0 && a < 1 && b > 0 && b < 1) classes[row * w + col] = classify(-ho + 2 * ho * a, -hw + 2 * hw * b);
              }
            }
          }
          let inside = 0, chroma = 0, maxRG = 0, sumR = 0, blindPixels = 0, blindChroma = 0, litPixels = 0, litNeutral = 0;
          for (let row = 0; row < h; row++) {
            for (let col = 0; col < w; col++) {
              const [a, b] = at(row, col);
              if (a < mu || a > 1 - mu || b < mv || b > 1 - mv) continue;
              const i = (row * w + col) * 4, r = pixels[i], g = pixels[i + 1], bl = pixels[i + 2];
              const coloured = r !== g || g !== bl;
              inside++; sumR += r;
              if (coloured) chroma++;
              maxRG = Math.max(maxRG, r - g);
              if (!classes) continue;
              const k = row * w + col;
              if (classes[k] === 1) { litPixels++; if (!(r > g)) litNeutral++; }
              if (row > 0 && col > 0 && row < h - 1 && col < w - 1 && classes[k] === 0 && classes[k - 1] === 0 && classes[k + 1] === 0 && classes[k - w] === 0 && classes[k + w] === 0) {
                blindPixels++; if (coloured) blindChroma++;
              }
            }
          }
          return { pixels: inside, chroma, maxRG, meanR: inside ? sumR / inside : 0, bounce: lit.mean, blindPixels, blindChroma, litPixels, litNeutral };
        },
      });
      hidden.forEach(([o, v]) => { o.visible = v; });
      u.uLantern.value = outside;
      mark();
      return result;
    },
    /** The air alone, for the gallery (src/probe.js skyPicture; design/homepage-demo/tools/theme-gallery.mjs). */
    skyLook(options, { skyPicture }) { advance(1 / 60); return skyPicture({ stage, monument, hide: [...lantern.draws, echo.draw, dust.draw] }, options); },
    /** The triangle alone, clear round it, for the way into a theme (src/probe.js wholePicture; the same tool; src/carried.js). */
    wholeLook(options, { wholePicture }) { advance(1 / 60); lights(false, 0); return wholePicture({ stage, monument, air: backdrop.draw, hide: [...lantern.draws, echo.draw, dust.draw] }, { across: acrossWhole(tribar), ...options }); },
    /**
     * Test hook: how the door and the step in front of it look, as drawn without the light's sprite
     * (its glare is the lens's, not the stone's). Optionally with the light held at a door-frame point
     * (`pin`, as doorPin), after `frames` frames of 1/60 s. Returns the rose pixels over both blocks
     * (src/probe.js roseIn) and the colour (5 x 5 mean, 8-bit) at each of `points` (door frame) and
     * at named points: the riser round the opening, the door's tread, the tread in front along the
     * spill's falloff.
     */
    doorLook({ pin, frames = 1, points = [] } = {}, { roseIn }) {
      if (!(door.block >= 0 && door.open === 1)) return { error: 'no open door: present a work and let the slot open' };
      if (pin !== undefined) pinned = pin ? pin.slice(0, 3) : null;
      for (let i = 0; i < frames; i++) advance(1 / 60);
      const { gl } = stage, { width, height, dpr } = stage.layout;
      const hidden = [...lantern.draws, echo.draw, dust.draw].map((o) => [o, o.visible]);
      hidden.forEach(([o]) => { o.visible = false; });
      stage.render();
      // Both blocks, lifted, on screen: the readback box. The block in front of the near end's last
      // step is the far start's first, where the carry stands it beside the door (as the spill sees it).
      const front = (door.block + 1) % tribar.blocks.length, toPx = (p) => stage.project(p, { x: 0, y: 0 });
      const carry = front === 0 ? seam.carry : [0, 0, 0];
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const i of [door.block, front]) {
        const b = tribar.blocks[i], sh = i === front ? carry : [0, 0, 0];
        for (let k = 0; k < 8; k++) {
          for (let a = 0; a < 3; a++) point3[a] = b.center[a] + sh[a] + ((k >> a) & 1 ? 1 : -1) * b.half[a] + (a === b.tread ? lifts.now[i] : 0);
          const p = toPx(point3);
          x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
        }
      }
      const W = Math.round(width * dpr), H = Math.round(height * dpr);
      const bx0 = Math.max(0, Math.floor(x0 * dpr)), bx1 = Math.min(W, Math.ceil(x1 * dpr)), by0 = Math.max(0, Math.floor(y0 * dpr)), by1 = Math.min(H, Math.ceil(y1 * dpr));
      const w = Math.max(1, bx1 - bx0), h = Math.max(1, by1 - by0), pixels = new Uint8Array(w * h * 4);
      gl.readPixels(bx0, H - by1, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      const colourAt = (q) => {
        const p = toPx(fromDoor(doorAt, q, point3)), cx = Math.round(p.x * dpr) - bx0, cy = by1 - 1 - Math.round(p.y * dpr);
        if (cx < 2 || cy < 2 || cx >= w - 2 || cy >= h - 2) return null;
        const c = [0, 0, 0];
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) for (let a = 0; a < 3; a++) c[a] += pixels[((cy + dy) * w + cx + dx) * 4 + a];
        return c.map((v) => Math.round(v / 25));
      };
      // Named points: the riser round the opening (between it and the arrises), the middle of the door's
      // tread, and down the middle of the tread in front, from the riser's foot outward.
      const H2 = SHADING.doorHeight / 2, W2 = SHADING.doorWidth / 2, fb = tribar.blocks[front];
      const frontTop = toDoor(doorAt, fb.center.map((c, a) => c + carry[a]), [0, 0, 0])[1] + fb.half[doorAt.y] + (fb.tread === doorAt.y ? lifts.now[front] : 0);
      // (Below the opening, half way down to the tread in front: at the near end the far start's first
      // block, carried beside it, stands closer under the sill than a step does.)
      const riser = [[0, H2 + 0.04, 0], [0, (Math.max(frontTop, -0.5) - H2) / 2, 0], [0, 0, W2 + 0.08], [0, 0, -W2 - 0.08]].map(colourAt);
      const tread = colourAt([-doorAt.run / 2, SHADING.doorDrop, 0]);
      const spill = Array.from({ length: 12 }, (_, k) => colourAt([0.04 + k * 0.06, frontTop, 0]));
      const rose = roseIn(pixels, w, h);
      rose.worst.forEach((p) => { p[4] = (bx0 + p[4]) / dpr; p[5] = (by1 - 1 - p[5]) / dpr; });   // CSS px
      const result = { ...rose, riser, tread, spill, points: points.map(colourAt), inside: lit.inside, light: doorLight.slice(), frontTop };
      hidden.forEach(([o, v]) => { o.visible = v; });
      mark();
      return result;
    },
    /**
     * Test hook: the light's pool against the stone as the key alone lights it (src/probe.js poolRays).
     * Reads back a box round the light as drawn three times from one frame: as drawn, the stone alone
     * as lit (no sprites: their glare is the lens's, not the stone's), and the stone with the light off
     * (no power, no hold, nothing through the door); and hands them, with each pixel's face (from the
     * line of sight), to the probe. Optionally after `frames` frames of 1/60 s.
     */
    poolLook({ frames = 0, reach = 280, rays = 120 } = {}, { poolRays }) {
      for (let i = 0; i < frames; i++) advance(1 / 60);
      const { gl } = stage, { width, height, dpr, ppu } = stage.layout, u = monument.uniforms;
      const at = stage.worldToPx(drawnWorld, { x: 0, y: 0 });
      const W = Math.round(width * dpr), H = Math.round(height * dpr), R = Math.round(reach * dpr) + 6;
      const bx0 = Math.max(0, Math.round(at.x * dpr) - R), bx1 = Math.min(W, Math.round(at.x * dpr) + R);
      const by0 = Math.max(0, Math.round(at.y * dpr) - R), by1 = Math.min(H, Math.round(at.y * dpr) + R);
      const w = bx1 - bx0, h = by1 - by0;
      const read = () => { stage.render(); const p = new Uint8Array(w * h * 4); gl.readPixels(bx0, H - by1, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
      const seen = read();
      const hidden = [...lantern.draws, echo.draw, dust.draw].map((o) => [o, o.visible]);
      hidden.forEach(([o]) => { o.visible = false; });
      const on = read();
      const kept = [u.uLantern.value, u.uDoorLight.value.w, u.uDoorHold.value];
      u.uLantern.value = 0; u.uDoorLight.value.w = 0; u.uDoorHold.value = 0;
      monument.setLights(seenLight, new Float32Array(faceOwn.length));
      const off = read();
      [u.uLantern.value, u.uDoorLight.value.w, u.uDoorHold.value] = kept;
      monument.setLights(seenLight, faceOwn);
      hidden.forEach(([o, v]) => { o.visible = v; });
      // Each pixel's face: the block the line of sight meets (as drawn, the seam's rule) and the axis it
      // enters by; the door's opening is a face of its own.
      const o = new Vec3(), d = new Vec3(), ho = easeOutCubic(door.open) * SHADING.doorHeight / 2;
      const faceAt = (x, y) => {
        const px = (bx0 + x + 0.5) / dpr, py = (by0 + y + 0.5) / dpr;
        const i = stage.pick(px, py, lifts.now, seam, true);
        if (i < 0) return -1;
        stage.sight(px, py, true, o, d);
        const b = tribar.blocks[i];
        let axis = 0, enter = -Infinity;
        for (let a = 0; a < 3; a++) {
          const t = (b.center[a] + b.half[a] + (a === b.tread ? lifts.now[i] : 0) - o.getComponent(a)) / d.getComponent(a);
          if (t > enter) { enter = t; axis = a; }
        }
        if (i === door.block && door.open > 0 && axis === b.travel) {
          for (let a = 0; a < 3; a++) point3[a] = o.getComponent(a) + enter * d.getComponent(a);
          const q = toDoor(doorAt, point3, corner3);
          if (Math.abs(q[1]) <= ho + 0.02 && Math.abs(q[2]) <= SHADING.doorWidth / 2 + 0.02) return tribar.blocks.length * 3;
        }
        return i * 3 + axis;
      };
      // Runs are trimmed clear of the worn arrises (three of their widths).
      const result = poolRays({ seen, on, off }, w, h, { cx: at.x * dpr - bx0, cy: at.y * dpr - by0, reach: R - 6, rays, faceAt,
        trim: Math.ceil(3 * SHADING.wearWidth * ppu * dpr) + 2, bloom: lantern.bloomRadius * ppu * dpr });
      mark();
      return { ...result, light: [+at.x.toFixed(1), +at.y.toFixed(1)] };
    },
    snapshot: () => ({
      current: works[voyage.current()]?.id ?? null,
      selected: state.selected >= 0 ? works[state.selected]?.id ?? null : null,
      focus: state.focus >= 0 ? works[state.focus]?.id ?? null : null,
      phase: state.phase,
      position: voyage.position,
      stone: stone.value,
      stations: tribar.stepCount,
      tilt: tilt.amount,
      settled: state.settled,
      renders: state.renders,
      context: contextDown ? 'lost' : 'ok',
      order: works.map((w) => w.id),
      trade: { airborne: trade.airborne, holding: trade.holding, away: Array.from(trade.aloft).map((a) => +a.toFixed(2)) },
      idle: { lifting: idle.block >= 0 ? idle.block : null, lift: idle.lift, swell: idle.swellAmp },
      // The door: how open, and what the light puts into it this frame (per unit of its power): the
      // cavity's mean direct irradiance and the share of its inner faces the light reaches; inside: the
      // light has gone into the opening (0..1).
      door: {
        open: door.open, block: door.block, lit: lit.mean, patch: lit.share, inside: lit.inside,
        px: door.block >= 0 ? (({ x, y }) => [x, y])(stage.project(doorAt.origin, { x: 0, y: 0 })) : null,   // the opening's centre (CSS px)
        light: door.block >= 0 ? doorLight.map((v) => +v.toFixed(4)) : null,                               // the light, door frame
        lean: lean.value,                                                                                  // leaning in at it (0..1)
        departing: departure.t >= 0 ? departure.t : null, left: departure.left, leaves: departure.leaves,
      },
      lifts: Array.from(lifts.now),
      // The light in stage space, and where it is drawn (CSS px), the tilt and the seam's
      // cross-fade included (the point the stone is lit from).
      light: { x: lightStage.x, y: lightStage.y, power: lantern.uniforms.uPower.value, px: (({ x, y }) => [x, y])(stage.worldToPx(drawnWorld, {})) },
      arrival: arrival.time,
      // The last strike: seconds since, and its size (1 is the arrival's).
      impact: { age: impact.age, scale: impact.scale },
    }),
    dispose() {
      setRunning(false); resizeObserver.disconnect(); clearTimeout(restoreTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMotion.removeEventListener('change', onMotionPreference);
      for (const type of TOUCHES) window.removeEventListener(type, stir, { capture: true });
      monument.dispose(); lantern.dispose(); echo.dispose(); dust.dispose(); backdrop.dispose(); stage.dispose();
    },
  };
}
