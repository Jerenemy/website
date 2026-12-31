// Every tuning value in the prototype lives here, named. Units: one "beam" = the
// square cross-section of the tribar; seconds; radians unless stated.
//
// A theme (src/theme.js) may override any value below before the scene is built: its scene.js
// exports a `config` object laid over these (deep-merged, arrays replaced whole). The objects
// are mutated in place, so a module reading SHADING.key at evaluation time or per frame sees
// the themed value either way. What a theme should and should not touch is noted per object.

export const DIM = {
  beam: 1,            // cross-section of every block
  span: 5.2,          // centre-line length of one side when it has a single step (pure tribar)
  rise: 0.17,         // drop between consecutive steps on a side
  hover: 0.78,        // height of the light above a tread
  hop: 0.1,           // extra arc height when the light crosses from one tread to the next
  cornerInset: 0.3,   // how far before/after a corner the light leaves the straight line
  minSteps: 3,        // a tribar needs one block per side
  liftReach: 0.7,     // beams: more than any block ever stands proud (a selection 0.4 landing on
                      // a step the idle life has lifted 0.26)
  sinkReach: 0.05,    // beams: more than any block ever sinks below its bearing (the idle lift's
                      // settle); the seam's phantom set is proven complete over both ranges
};

export const PALETTE = {
  // Linear-light values. Stone and air are strictly neutral (R = G = B).
  stoneAlbedo: 0.78,
  // Vermilion #ff4a1c: the one hue, and it means exactly one thing, "you are here".
  accentDisplay: [1.0, 0.29, 0.11],   // sRGB-encoded, for additive glows composited in display space
  accentLinear: [1.0, 0.0685, 0.0116], // the same colour in linear light, for lighting the stone
  coreDisplay: [1.0, 0.9, 0.82],       // sRGB-encoded: the light's burning core (src/lantern.js), white-hot
};

// The light is the theme's --accent (static/site/tokens.css), when there is a page to read it
// from and it is a #rrggbb colour; otherwise (Node, the proofs, an odd value) the vermilion above.
{
  const hex = typeof document === 'undefined' ? ''
    : getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (m) {
    const display = m.slice(1).map((h) => parseInt(h, 16) / 255);
    const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    PALETTE.accentDisplay = display;
    PALETTE.accentLinear = display.map(linear);
  }
}

export const PLACE = {
  // The air of the hall, in linear light. For scale: the monument's darkest lit family is
  // about 0.05 (67/255), so even the brightest air here sits far below the stone.
  airDeep: 0.0009,     // top of the frame (4/255): near-black, the ceiling is beyond sight
  airLift: 0.0105,     // bottom of the frame (27/255): charcoal, the air thick with mist
  rampDrift: 0.22,     // fraction of the frame height the ramp wanders under the noise
  noiseScale: 2.2,     // noise cells across the frame's height
  drift: [0.02, 0.03], // cells per second the mist moves, sideways and down: slow enough to be felt, not watched
  pocket: 0.0032,      // extra lift behind the monument so its darkest faces still read as silhouette
  pocketReach: 1.25,   // radius of that pocket, in monument radii
  mist: 0.0085,        // ground mist pooling under the monument, at its thickest (adds ~15/255)
  mistReach: 1.7,      // its horizontal reach, in monument radii
  footDepth: 0.9,      // radii below the centre where the monument's foot is: the mist starts there
  vignette: 0.22,      // how far the corners fall away
  grain: 0.014,        // display units; also the dither that keeps the ramp from banding
};

export const SHADING = {
  // The works' glyphs (src/glyphs.js), cut into the treads.
  glyphShade: 0.34,       // how much of the stone's lightness is left in a cut
  glyphLean: 0.7,         // how steep its walls are
  glyphRim: 0.16,         // how much lighter the worn edge round it is
  // Light directions are in STRUCTURE space, fixed to the stone, so the three visible face
  // families (+x, +y, +z) keep three fixed tones at every roll: with a screen-fixed key two
  // families must tie somewhere in every 120 degrees of turn. Chosen so that at the first
  // station of ten works the key reads as upper left, toward the viewer, and the family
  // tones come out 0.15 / 0.51 / 0.86 (x / z / y): a guaranteed gap of 0.35 in linear light.
  keyDir: [-0.3856, 0.7711, 0.5067],
  fillDir: [0.4219, 0.7264, -0.5426], // ~105 degrees round from the key; lifts +x and +y a little
  ambient: 0.014,
  key: 1.0,
  fill: 0.15,
  fillWrapPower: 1.6,
  keyWrapPower: 2.6,             // >1 steepens the three-tone separation between face families
  topLight: 0.09,                // a weak SCREEN-fixed light from straight above (stage +y): treads keep a
                                 // slight lift at every roll, so no station reads as lit from below; it is
                                 // a function of face orientation only, and far weaker than the key
  aoStrength: 0.85,
  aoBias: 0.006,
  cast: 0.6,                     // how much of the key a loop neighbour's cast shadow takes (the hall is lit, not a stage)...
  castSoft: [0.035, 0.55],        // ...and its edge, in beams: at the block that throws it, and wider by this much a beam away
  jointDarken: 0.55,
  bevelGain: 0.3,
  lineWidthPx: 1.1,
  jointOpen: 0.03,               // beams: a joint between two sides opens into two free edges (bright
                                 // bevels) over this much separation, and closes the instant they touch
  grainAmount: 0.018,
  mottling: 0.11,
  blockVariance: 0.045,          // each block is its own piece of stone
  speckle: 0.035,
  wearWidth: 0.045,               // beams: soft lightening toward free edges, like a worn arris
  wearGain: 0.07,
  mistFloor: 0.07,                // brightness multiplier far from the focus
  mistInner: 0.3,               // radii as a fraction of the monument's bounding radius
  mistOuter: 1.75,
  mistFocus: 0.55,               // where the stone's mist is brightest: this fraction of the way from the
                                 // dock to the monument's centre, so the lit end sits in the clearest air
  // The light (src/monument.js, src/hold.js) lights every surface by one law, its door's recess
  // included: power x cosine x falloff of the distance from the light as that block sees it.
  glowRadius: 1.35,              // beams: the falloff's scale (src/door.js falloff)
  glowPower: 2.0,                // so right under it, resting over a tread, a held face is just into the shoulder
  dimSelected: 0.42,             // how far the rest of the monument recedes when a work is selected
  lanternWhite: [0.17, 0.15, 0.14], // linear, per unit of the light's red: what it adds to a face it does not hold, a
                                 // warm white (sRGB saturation 0.09, under any tint that reads as a colour)
  heldKeep: 0,                   // share of the key's grey a face the light holds keeps (0: lit by the light alone,
                                 // falling to deep red; a theme with a bright hall keeps some, or white stone goes black)
  lanternEdge: 0.35,             // a free arris or worn edge catches this much more of the light
  lanternHold: [0.11, 0.16],     // beams: it holds a face while its foot on the face's plane lies within the first of
                                 // the face, and lets it go by the second (src/hold.js)...
  lanternReach: 0.03,            // ...if it reaches all of it: resting over the face's step, at the face's farthest
                                 // point it still gives this share of what it gives right under itself...
  lanternLetGo: [0.012, 0.02],   // ...and from wherever it is, it lets such a face go as that share falls through this
  moteRed: [1.0, 1.8],           // beams from the light on screen: a mote of dust carries its hue within the first and
                                 // none beyond the second (src/dust.js)
  jointGlow: 0.9,                // the light runs inside the loop: a joint the splay opens shows it, strongest beside the
                                 // light and gone jointReach blocks round (0: the joints open dark)
  jointReach: 4.5,
  // The door (src/door.js, src/monument.js): a slot in the presented step's riser, its leading face,
  // with a box cavity behind it. The slot sits low enough that a seated step hides it behind the
  // next step; the selection lift (0.4) reveals it. Its inside is lit by the light alone, and only
  // where the light can reach through the opening (or from inside): no glow is painted.
  doorWidth: 0.34,               // beams, along the wall axis
  doorHeight: 0.26,              // beams, down the riser
  doorDrop: 0.2,                 // beams: the slot's centre below the nosing
  doorDepth: 0.14,               // beams: how deep the cavity runs behind the riser...
  doorDepthMax: 0.3,             // ...and never more than this share of a short step's length
  lightRadius: 0.058,            // beams: the light's burning core (src/lantern.js), the source the cavity's
                                 // penumbrae are sized by
  doorAmbient: 0.05,             // linear light of the hall's neutral air as the recess sees it through the
                                 // opening: times the opening's form factor, near-black, darkest at the back
  doorKeySoft: 0.02,             // rad: the key's apparent radius as the recess sees it, so the patch it lets fall
                                 // inside is crisp but antialiased (about a device pixel at the cavity's depth)
  doorOwn: 0.01,                 // irradiance (per unit of the light) by which its light owns the recess's stone where it
                                 // lands: under 0.01 linear of red, too dark to read against even the darkest grey, so
                                 // wherever red is seen in the recess the key's patch has gone (the face-by-face rule of
                                 // src/hold.js, at the scale of the patch: its edge is the opening's shadow)
  doorKnee: 0.6,                 // linear: above this the flooded recess rolls off with its hue kept (no orange clip)
  doorPorch: 0.3,                // beams: where the light lines up in front of the opening before it goes in
  doorLean: 0.1,                 // beams in front of the riser the light leans out to while the way in is pointed at:
                                 // just past the nosing, its own radius clear of the riser's plane, so its beam
                                 // reaches down into the opening and lights the sill
  doorArc: 0.12,                 // beams: how high it rises over the nosing on its way there
};

export const MOTION = {
  lightOmega: 11,         // rad/s, critically damped: the light is weightless
  // The roll is a planned journey (src/mover.js): minimum-jerk, so it builds speed
  // quadratically from rest, the launch of a heavy thing, and lands at rest. Its length is
  // set by the ANGLE the monument turns through, the same visual law at every scale.
  rollLaunch: 0.525,      // s: a journey of no distance still takes this long: the mass of
                          // the thing; one station at ten works (36 degrees) comes out at 0.7 s
  rollHalfLap: 0.875,     // s added per half lap of roll: a half lap, the longest shortest-way
                          // journey, takes 1.4 s at any n
  rollBeyond: 0.2,        // s per further half lap: the lap shift (src/voyage.js) leaves about one lap at
                          // most to roll (it keeps the input's direction and the stone's room to stop)...
  rollLongest: 1.5,       // s: ...and no roll is planned longer than this: a held key seats within 1.6 s
  trailSeconds: 0.17,     // how far back in time the light's comet reaches
  trailFullSpeed: 3.5,    // stations/s at which the comet is fully visible
  passLift: 0.07,         // steps rise a touch as the light passes over them
  passReach: 0.9,         // stations either side of the light that feel it
  passSpeed: 5,           // light speed (stations/s) at which the effect is full
  passRate: 14,           // 1/s: the pass follows the light's position this quickly, no spring
  // Step grammar (src/lifts.js): a step rises fast and stops dead, falls faster and stops
  // dead, and after each stop sinks once into its bearing by a few percent of the travel.
  hoverLift: 0.11,        // beams: the pointed-at step
  selectLift: 0.4,        // beams: the presented step rises to meet the light
  stepRise: 0.17,         // s: a step answers the pointer at once
  stepFall: 0.14,         // s: and drops back faster, under its own weight
  stepSink: 0.04,         // fraction of the travel the step sinks after a stop...
  stepSinkRate: 24,       // 1/s: ...peaking at 1/rate and gone by 6/rate (250 ms)
  tiltMax: 0.125,         // ~7 degrees: enough to open the seam by about one beam
  tiltGain: 0.0004,       // radians per CSS pixel of pointer travel: a sweep opens the seam, careful aiming barely does
  tiltHold: 0.3,          // time constant with which the requested tilt bleeds away at rest,
                          // and while the pointer is on a step (the request is frozen then, so
                          // the target holds still while the visitor aims)
  tiltOmega: 9,
  tiltLockOmega: 19,      // stiffer once the pointer rests: the paradox "snaps" shut
  tiltLockBelow: 0.012,   // a request this small is dropped, once the pointer has rested (a moving
                          // pointer may build it up from nothing: an ordinary sweep must open the seam)
  tiltRest: 0.06,         // s without a pointer move before the pointer counts as resting: pointer events
                          // are not synced to frames (a 90 Hz trackpad on a 120 Hz display skips some)
  tiltZeta: 0.82,
  // The splay (src/splay.js): the pointer parts the blocks, and at rest they pull shut.
  splayGap: 0.3,          // beams: a joint wide open, right under the hand...
  splayFar: 0.4,          // ...and this share of it on the far side of the loop
  splayReach: 2.4,        // beams from the pointer over which that falls off
  splayGain: 0.0022,      // share of a full splay per CSS px of pointer travel: a slow hand parts them, a sweep opens them wide
  splayHold: 0.5,         // s: the request fades over this, so how far they part follows how fast the hand goes
  splayRest: 0.14,        // s without a pointer move before they let go
  splayOmega: 9,          // rad/s: how eagerly a joint opens...
  splayZeta: 0.6,         // ...a little past its mark and back: they float
  splayPull: 26,          // beams/s²: what shuts a joint: 0.15 s from wide open, fastest at the contact
  splayCascade: 0.24,     // s: along a side, the last joint lets go this much before the first
  splayTurn: 0.34,        // radians per beam of opening: how far a loose block turns (0.71 would touch: tools/check-splay.mjs)
  splayAskew: 0.9,        // how much of that is the block's own way of hanging, not the hand's
  splayTurnOmega: 6.5,    // rad/s, a different one per block round this, under-damped: no two swing together
  splayTurnZeta: 0.42,
  splayRoll: 0.45,        // the stone turning at splayRollFull throws its blocks out this share of a full splay
  splayRollFull: 5,       // stations/s
  // Wheel and trackpad (src/input.js). A notched mouse is one station per notch; a trackpad
  // scrubs the light in proportion to the finger and snaps to a station on release.
  wheelPerStation: 170,   // trackpad deltaY (CSS px) per station
  wheelNotchMin: 50,      // CSS px: a lone delta at least this large is a mouse notch, not a finger
  wheelNotchHold: 0.03,   // s: a lone large delta is held this long for a follow-up before it counts as a notch
  wheelNotchGap: 0.025,   // s: two equal large deltas closer than this are one gesture (a trackpad flick
                          // arrives frame-synced at 8-17 ms); a physical detent cannot repeat faster
  wheelStreamGap: 0.1,    // s of silence that ends a trackpad stream
  wheelSnapDelay: 0.14,   // seconds of wheel silence before the position snaps to a station
  wheelGestureMax: 2,     // stations: one stream, fling included, moves at most this far (soft, tanh)
  snapBias: 0.22,         // a gesture that travels at least this far past a station commits to the next
  dragPerStation: 110,    // CSS px of swipe that count as a full station...
  swipeMax: 1,            // ...and one swipe moves exactly this many, however long (soft, tanh)...
  swipeFor: 0.45,         // s: ...as long as it is over within this: a finger that stays down is turning the loop by hand...
  dragMax: 4,             // ...and takes it this many at most (soft, tanh)
  dragSnap: 0.5,          // past the first station, let go by hand, it settles at the nearer one
  // Idle life, timed from the visitor's last touch while the monument is seated (src/idle.js).
  liftFirst: 9,           // idle seconds before the first step lifts on its own...
  liftEvery: 12,          // ...and between lifts
  liftRise: 0.55,         // s: the step leaves its bearing, easing out: slower than a step
                          // answering the visitor, this one moves of its own accord
  liftHang: 0.9,          // s: hangs
  liftFall: 0.32,         // s: drops, accelerating, to a dead stop
  liftHeight: 0.26,       // beams: clear of the hover (0.11), well under a selection (0.4)
  swellFirst: 3.5,        // idle seconds before the first lap swell: early, it is the hint that teaches the scroll direction
  swellEvery: 16,
  swellSpeed: 8,          // blocks per second
  swellMinLap: 1.4,       // s: a short loop still gets a readable lap
  swellWidth: 1.3,        // blocks: width of the crest
  swellGain: 1.0,         // brightening at the crest: with swellFace, about +25/255 on a lit face, far more on an arris
  swellFace: 0.4,         // the crest's share on a plain face (arrises and worn edges add their own)
  swellCentre: 0.5,       // the crest starts half a block past the visitor's own, so it leaves from under the light
  swellEnvelope: 8,       // the crest fades in and out over an eighth of the lap
  restHz: 24,             // pictures a second while nothing moves: the grain's own rate (src/glsl.js); the rest of the
                          // idle life is slower still (src/frame.js sleeps between them)
  sharpAfter: 0.2,        // s without motion before a machine that draws motion in fewer pixels gives the picture all of them
  remadeFor: 2.5,         // s a theme that changes what it is made of (src/theme.js choose) is drawn at full rate for
  breatheHz: 0.21,
  breatheDepth: 0.07,
  arriveEps: 0.012,       // stations: closer than this to its target the stone counts as there...
  stoneRestSpeed: 0.05,   // stations/s: ...and slower than this as seated (the dock answers, dust leaves the tread)
  dimOmega: 7,            // rad/s, critically damped: the rest of the monument recedes behind a presented work
  maxFrame: 1 / 20,       // s: never integrate more than this in one frame (a stall must not become a leap)
  // A door is a link (src/main.js, src/door.js): the presented step's riser opens a slot; the
  // second action sends the light through it.
  doorOpen: 0.28,         // s: the slot opens as the light arrives, after the step has begun to rise
  doorReach: 0.6,         // stations: the slot opens only once the light is this close to the presented step
  doorDocked: 0.02,       // stations: the light leaves for the door only from this close to its dock
  doorSlide: 0.26,        // s: the light hops off the dock, over the nosing, down to the opening and in
  doorLineUp: 0.62,       // share of the slide spent reaching the porch, slowing as it lines up...
  doorEnter: 1.5,         // ...and its speed there, in units of the glide in's mean (an ease to rest inside)
  doorFade: 0.16,         // s: the canvas fades to the void from the moment the light is in...
  doorTotal: 0.42,        // s: ...and the link follows the fade, by this long after the slide began at the latest
  doorClose: 0.12,        // s: the slot shuts faster than the step drops (stepFall 0.14), so a seated
                          // step never shows an open door
  leanHome: 2.5,          // the light leaning in at a door (SHADING.doorLean) returns this many times brisker
                          // than it leaned when the presentation ends or moves on; its step stays up till it is home
  seamFade: 0.36,         // fraction of the seam segment over which the light cross-fades from the
                          // near end to the far start, so a tilt never makes it jump across the gap
};

export const TRADE = {
  // The works changing places (src/trade.js): all at once, now and then, on their own (src/shuffle.js turns that off); and when one is thrown.
  first: 8,               // s of the loop at rest before the whole of it trades, so that every visitor sees it...
  every: [60, 100],       // ...and before it does so again, at least and at most
  ripple: 0.075,          // s between one block and the next leaving, on round the loop from the light...
  aloft: 1.5,             // s from the last one leaving its slot to the first one over its new one
  locks: 1.75,            // s: they drop in one after another round the loop, over this...
  hurry: 0.62,            // ...faster and faster (1: evenly)
  last: 0.42,             // s the last one hangs over the last gap before it falls
  hush: 0.3, hushRate: 2.4,   // the picture darkens by this share while they are up, 1/s: the last contact brings it back
  slam: 1.15,             // the last contact, as a share of the arrival's strike
  stagger: 0.11,          // s between the blocks of one trade setting off
  // The rise, out of the slot along its tread.
  rise: 0.62,             // s
  height: 1.3,            // beams: clear of both neighbours (1.17) before it goes anywhere else
  gather: 2.6,            // the power of time it rises by: it hangs in its slot, glowing, then goes
  // The cruise.
  cruise: 1.15,           // s, and...
  cruisePerBeam: 0.045,   // ...this much more per beam of way
  returns: 0.55,          // s: one let go near nothing goes back this fast
  swing: 0.3,             // how far to the side it swings, as a share of its way...
  swingMin: 0.95, swingMax: 2.3,   // ...and in beams, at least and at most
  near: 0.13,             // it grows by this much as it comes past: an orthographic world's only nearness
  depth: 12, layer: 2.4,  // beams toward the eye (unseen): beyond the seam's gap (9), each flight on its own layer
  // The drop, and the lock.
  hover: 1.1,             // beams over its new slot it comes to rest for an instant
  drop: 0.2,              // s from there into it, fastest at the contact
  sink: 0.045, sinkRate: 22,   // beams, 1/s: once into its bearing
  jolt: 0.1,              // the contact, as a share of the arrival's strike
  breath: 0.42,           // the joints stand this open (share of a splay) while blocks are away, and lock behind them
  // How it glows.
  warm: 7, cool: 3.2,     // 1/s: its edges catch light as it leaves, and lose it once it is home
  waveSpeed: 13, waveFade: 2.1,   // blocks/s, 1/s: the light a landing sends both ways round the loop
  echoes: 9, echoEvery: 0.045, echoGain: 0.34,   // the outlines it leaves in the air: how many, how far apart (s), how bright
  // In the hand.
  handOmega: 27, handZeta: 0.78,   // it follows the hand tautly, a little behind and a little past
  lean: 0.045, leanMost: 0.6, leanOmega: 13,   // radians per beam/s it leans into its way, at most, and on what spring
  offerWithin: 0.75,      // beams (on screen): let go this near another's slot, it takes it
  // Thrown.
  throwFrom: 5,           // beams/s: let go slower than this it is put down, not thrown
  throwMost: 24,
  drag: 2.3,              // 1/s
  roll: 0.55, tumble: 9,  // radians per beam it rolls as it flies; rad/s at most
  loose: 0.62,            // s it flies free before it is called to a slot...
  strikes: 0.5,           // ...and for how much of that it knocks others loose
  touch: 0.95,            // beams (on screen) from another's centre: struck
  passOn: 0.4, keep: 0.86, kick: 4.2,   // the share of its speed the other takes, the share it keeps, beams/s straight out
  loosen: 13,             // 1/s: how fast one that is pulled or knocked out counts as clear of its slot
  beamsPerJoin: 6,        // a throw stirs up one more block for every so many beams/s...
  most: 7,                // ...up to this many in all
};

export const INTRO = {
  // The arrival (src/intro.js). The visitor starts inside: real perspective, blocks coming past from
  // behind them, tumbling, and falling into a loose ring; the lens lengthens until depth is gone;
  // the joints slam shut round the loop, faster and faster; the seam is the last.
  duration: 2.6,          // s: the whole arrival
  hurry: 8,               // time scale when the visitor acts during the intro
  fadeIn: [0.0, 0.45],   // the stone comes up out of the dark (the air is there from the first frame)
  flight: [-0.35, 1.6],   // the first block set off a moment before the eyes open, the last one is in the ring...
  flightSpan: 1.55,       // ...each taking this long, braking all the way
  brake: 2.6,             // how hard: much higher, and the ring hangs all but still before the first joint shuts, which reads as a stall
  farAcross: [1.6, 4.2],  // beams: how far out from its place a block starts, the least and the most...
  farNear: [6, 13],       // ...and how far toward the viewer (they stand 1 / lens beams away: most start behind them)
  farDeep: [7, 16],       // or away from them: every other one comes up out of the distance, in view from the first frame
  tumble: 2.4,            // radians a block turns through on the way in, at most
  lens: 0.115,            // 1/beams: the viewer stands 8.7 beams from the monument, among the blocks...
  lensOut: [0.2, 1.5],    // ...and draws back to infinity over this: done before a joint has shut, while the ends still stand apart on screen
  ringGap: 0.34,          // beams: how far apart the joints hang in the ring
  lock: [1.36, 2.36],      // the first joint is shut, the seam is shut...
  lockSpan: 0.2,          // s: ...each falling shut over this, fastest at the contact
  lockHurry: 0.6,         // the contacts come faster and faster (1: evenly)
  swing: [0.0, 2.36],     // camera swings toward the true angle...
  snap: [2.24, 2.36],     // ...and the last three degrees fall shut with the seam
  snapFrom: 0.055,
  // The swing, as seen landing on the first work docked at the left. It is a line of sight fixed
  // to the monument (src/intro.js). Landing elsewhere it is turned about the true axis, by at most
  // turnRange, so the tear lies along the screen's long side; tools/check-splay.mjs covers the range.
  startYaw: 0.46,
  startPitch: -0.2,
  turnRange: [-0.873, 0.175],   // radians, -50 to +10 degrees: beyond, the ends would share pixels before the lens is out
  startRoll: -0.55,
  ignite: 2.36,           // the seam shuts: the light is struck, input is accepted, ready resolves
  breath: 0.42,           // the blow goes through the stone: the joints jump open this share of a splay, and lock
  uiIn: 2.52,             // the interface fades in (and stops being inert)
  startZoom: 1.3,         // the view starts close and draws back
};

export const LAYOUT = {
  maxDpr: 2,
  liteDpr: 1.5,        // where a phone starts: up to maxDpr once its frames have proved quick (src/pace.js)
  liteAir: 0.7,        // on a phone the air, all of it slow and most of it soft, is painted at this share of that
  portraitBelow: 1.05,    // aspect ratio under which the portrait layout is used
  // Landscape: the light rests left of the monument, on the caption's baseline.
  wide: {
    restAngle: Math.PI, restX: 0.325, right: 96, top: 56, bottom: 40,
    restMinX: 344,        // px: the light never rests closer to the left edge than this (the caption's room)...
    restMinXNarrow: 400,  // ...and under narrowBelow a little further, so the longest title keeps a real leader
    narrowBelow: 1200,
    capReach: 480,        // px: the caption never sits further left of the light than this: on a wide monitor
                          // caption, light and rail stay one reading span instead of spreading to the corners
    railReach: 320,       // px: nor the rail further right of the monument's edge than this
  },
  // A phone on its side (is-low, styles.css): the words keep to a column at the left, the links under the name,
  // and the monument takes the rest, running off the top and the bottom by `bleed`.
  low: {
    heightBelow: 500, widthBelow: 1000,   // px: what counts as one
    restX: 0.43, restMinX: 320, right: 56, bleed: 1.2,
    margin: 20,           // px: the words' left margin; what a notch adds to it moves the light too
  },
  // Portrait: the light rests below the monument, plumb above the caption, and the monument is as
  // tall as the room between the masthead and what must stay free below the light. Its sides run
  // off the screen's: a phone stands close to it, and the loop turns the rest into view. `bleed` is
  // how many times the width it would fit in it may take, so a tall phone still sees a triangle; `rise` is
  // the same for the height, on a short one: the far corner goes up behind the masthead, where the
  // picture thins to air (styles.css) and the words stay clear.
  // `below` is the least height kept free under the dock for caption, index and links; the
  // interface measures what they really need (the head clear of the strip at rest; while a work is
  // presented, the tallest caption clear of the links, the strip stepping aside on a phone too
  // short for both) and the layout keeps that much when it is more (src/frame.js resize). The top
  // is measured too: the monument's farthest reach stays topGap under the masthead's lowest row
  // (the theme switcher).
  // Height left over (a tall phone, the site saved to the home screen) goes `slack` above the
  // monument and the rest below the caption.
  tall: { restAngle: -Math.PI / 2, topMin: 64, topGap: 4, slack: 0.4, below: 200, side: 6, bleed: 1.9, rise: 1.2 },
  roamPad: 0.25,
};

export const IMPACT = {
  // A strike: the seam locking shut (the arrival, and every tilt that springs shut again)
  // shakes the picture and flashes the exposure and the light, all decaying from the contact.
  shakeHz: 17,            // Hz: the shake's frequency, fast enough to read as a jolt, not a wobble
  shakeDecay: 13,         // 1/s: gone within a quarter second
  shakeAmount: 0.035,     // beams: the first swing (about 2 px at 1440 wide)
  flashDecay: 5.5,        // 1/s
  flashExposure: 0.5,     // the whole picture brightens by this fraction at the strike
  flashLantern: 1.6,      // the light flares by this fraction
  igniteRate: 7,          // 1/s: the struck light comes up to full power in about half a second
  tiltLock: 0.3,          // a tilt springing shut is at most this fraction of the arrival's strike...
  tearFrom: 0.04,         // rad: ...sized by the widest tear since the last lock: none below this (a hand
  tearFull: 0.1,          // coming to rest after an ordinary move), full from this (a real reveal)...
  tearDust: 0.06,         // ...and the seam raises dust only for a tear at least this wide
  shakeX: 0.6,            // the shake is mostly vertical: this much of it sideways
  life: 2.5,              // s after a strike by which its shake and flash have died away (settled test)
};

export const LANTERN = {
  // The light as drawn (src/lantern.js): a halo in the air under the stone, a core and bloom over
  // everything, and the comet it leaves while it moves. Its influence on the stone is SHADING.
  blend: 'screen',        // how the light's two parts are laid on the frame: 'screen' (they can only
                          // brighten: a glow) or 'over' (premultiplied colour and coverage: a thing
                          // that can be opaque and darker than the air behind it; src/theme.js)
  haloSize: 3.4,          // beams: full width of the halo's quad
  haloGain: 0.42,         // the halo's brightness, per unit of the light's power
  haloGrain: 0.012,       // display units: the grain within the halo
  bloom: 0.012,           // beams squared: the bloom's spread (exp(-r^2 / bloom)); under 3% beyond 0.2 beams
  bloomGain: 0.9,         // the bloom's brightness, per unit of power
  trailPoints: 36,        // afterimages laid back along the path while the light is moving
  trailSize: 0.36,        // beams: diameter of the newest afterimage
  trailGain: 0.2,         // the comet's brightness
};

export const DUST = {
  // Motes (src/dust.js): the only thing that gives the void a volume. Positions are computed in
  // the vertex shader from a seed and the time; a theme may change the counts and the motion,
  // and draws each mote with its `mote` hook (src/theme.js).
  ambientCount: 150,
  burstCount: 90,         // thrown from a point whenever something heavy locks into place
  burstLife: 2.2,         // s
  fall: [0.012, 0.02],    // view heights per second an ambient mote sinks: the least, plus up to this much more (negative: rises)
  wander: 0.03,           // view widths of sideways drift
  size: [1.0, 1.6],       // device px: the least, plus up to this much more (squared weight toward small)
  alpha: [0.015, 0.075],  // an ambient mote's weight: the least, plus up to this much more
  twinkle: 0.4,           // how deep an ambient mote's slow twinkle goes (0: steady)
  depth: 16,              // beams: how deep the ambient motes are spread along the view
};

export const UI = {
  // The desktop rail: one tick per work, right edge. Tick spacing follows the height and the
  // count; the hit row does not fall below 24 px (WCAG 2.5.8): when the spacing does, the
  // anchors overlap and the nearest tick to the pointer wins (src/interface.js).
  rowMax: 24,             // px: tick spacing at most...
  rowMin: 12,             // px: ...and at least (24 works at 900 px tall still get 24 px)
  hitRow: 24,             // px: the least height of a rail anchor
  railReserve: 220,       // px: height kept clear of the rail for the masthead and the bottom margin...
  railReserveLow: 120,    // px: ...and on a phone on its side
  hitRadius: 22,          // px: on the rail a pointer reaches the nearest tick this far away (or half
                          // the spacing, whichever is more); the portrait strip's tap fallback
  tapSlop: 6,             // px: a pointer may wander this far and still count as a tap...
  touchSlop: 10,          // px: ...and a finger this far; past it nothing it started on is pressed
  tornReach: [3, 6],      // px: while the seam is torn a click on void takes a step drawn this close instead
  tapAfterDrag: 0.5,      // s: a click arriving this soon after a rail drag is the drag's own, ignored
  leaderGap: 16,          // px: between the caption and the leader line
  dockGap: 20,            // px: between the leader's end and the dock ring
  swapEvery: 140,         // ms: the caption changes at most this often while input repeats
  detailDip: 110,         // ms: the descriptor dips while its text changes under a moving selection
  tagOffset: 30,          // px: the hover tag sits this far outward from the block's edge
  tagClearance: 0.75,     // beams: how far outward from the tread's centre the tag sits (with tagOffset)
  tagRetreat: [1, 1.5, 2.1], // multiples of that reach tried, in four directions each, when the tag would run onto stone
                          // or onto the dock, the leader or the caption's head
  stripGap: 8,            // px: in portrait, OPEN (its whole 44 px target) stays this far above the strip's numeral zone
  grabHold: 0.35,         // s: a finger rests on a block this long before it takes it (a swipe that starts slowly is still a swipe)
  throwOver: 0.07,        // s: the hand's speed when it lets go is measured over this
  fence: 46,              // px: a thrown block turns back this far from the screen's edge
  tickOut: 14,            // px: a tick trading places swings this far out of the rail
  armDelay: 350,          // ms: the second action (through the door) is accepted once the presentation is
                          // readable; a second click or Enter sooner is the first one's own double
  hashDelay: 250,         // ms: the station is written to the URL's hash this long after it last changed
  // Published to CSS (src/interface.js) so the stylesheet shares the timings it mirrors.
  capFade: 180,           // ms: the caption's cross-fade (swapEvery is tuned against it)
};

export const RECOVERY = {
  restoreTimeout: 4,      // seconds, in view, to wait for a lost WebGL context to come back before
                          // the page is loaded afresh (or, if that was just done, the DOM index stands alone)
  contextWaits: [0.15, 0.35, 0.7],   // seconds between asking again for a context the browser refused
  warmLimit: 6,           // seconds at most for the shaders to be built before the arrival starts
  // A followed link has no timeout: a page still here after its navigation was stopped comes
  // back at the visitor's next click, key or wheel (src/intents.js), never while it may be loading.
};


export const SOUND = {
  // The scene's sound (src/sound.js): off until the visitor turns it on, synthesized, never a file.
  // Soft music and rumbling: the light plays notes and a drone, the stone rumbles and thuds softly.
  master: 0.5,            // overall level
  fade: 0.25,             // s: time constant of the master turning on and off
  follow: 0.08,           // s: time constant with which the continuous voices follow the scene
  updateHz: 20,           // the continuous voices are retuned at most this often
  rumble: 0.22,           // the stone rolling and its steps rising and falling, full at rollFull / grindFull
  rollFull: 3,            // stations/s
  grindFull: 5,           // beams/s, summed over every block
  air: 0.035,             // a breath of air while the light moves, full at MOTION.trailFullSpeed
  drone: 0.03,            // the drone at rest (it doubles while the light moves)
  droneFade: 0.4,         // s: the drone opens and closes this slowly
  thud: 0.16,             // the strike: 1 is the arrival's
  contact: 0.07,          // a step landing on the loop, sized by how far it fell
  seat: 0.045,            // the note of the work the light settles on
  ignite: 0.03,           // each note of the chord the struck light blooms with
  swell: 0.03,            // each note of the swell's run round the loop
  lift: 0.03,             // a block leaving its slot: a rising breath and a note
  land: 0.05,             // and locking into another: that place's note, and a knock
  door: 0.05,             // the slot's soft slide
  enter: 0.05,            // the falling pair as the light goes in
  noteAttack: 0.03,       // s
  noteDecay: 0.5,         // s: time constant of a note's fade
  echo: 0.35,             // how much of every note goes to the echo...
  echoTime: 0.31,         // s
  echoFeedback: 0.38,
};
