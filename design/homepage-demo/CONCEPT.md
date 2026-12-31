# TRIBAR

**Idea.** A Penrose tribar of real blocks that never meet in 3D: each work a step, one light (the visitor) walking an endless loop.

## Decisions

Decision | Why
---|---
Air, mist and piers from screen x, y, time | Scale, paradox-safe
Open chain, gap `span·(1,1,1)`, seen along (1,1,1); no depth cues | Closes on screen only; honest torn open
Far start shifted forward along the view, never cut; tones keyed to the stone | Solid blocks at any angle; faces never tie
One step per work; sides grow with the count | Index and building are one
Vermilion once, as the light, alone on faces it reaches whole; DOM grey | One colour, one meaning: here; light only adds
The current step rolls to a fixed dock | Light, leader and caption share one line
Pointer motion tilts about the light and splays the blocks: every joint opens along its own axis, most near the hand, the light inside showing; at rest the joints fall shut round the loop, dead; picking as drawn | Solid blocks parting, never through one another; the step under the light stays put; targets hold
Light fast, stone heavy: minimum-jerk, sized by angle | Weight at every scale
Steps rise, stop dead, sink, raise dust | Every step seats itself
Rarely (after 45 s at rest, then every three to five minutes) all the works trade slots at once: they lift out in a ripple from the light, cross in the air, and lock in one after another, faster and faster, the last one alone with a slam. A slot is fixed, a trade only reorders the works, and rail, caption, hash and picking read the new order from one frame, in mid-air | Alive, never lost: the index and the building are still one
A block can be dragged and thrown: put down on another it takes its slot, thrown it knocks others loose. The presented work stays put unless it is the one taken, and then the light follows it | Organised chaos; every slot has one block again within seconds
Idle: a step lifts; a crest laps the loop | Intent and scroll direction, wordlessly
Door: a real recess lit only where rays reach; pointed at, light leans in | The second action, physical, previewed
The second action arms once the caption is readable | A double-click is one click
One history entry per departure; Back returns to the work left; no timers | Leaving is reversible
Only Escape, the void, the name or the door end a presentation | What you reach for stays
Wheel read by shape and timing; one station per swipe; a finger that stays down turns the loop, and what moves is never a tap | No runaway flings or false notches
The stone skips whole laps, never backwards | Held keys never leave it cruising
Caption on the dock's line, cross-faded | Where you are, never blank
Each work's glyph on its block's tread, by id, in the block's own stuff; upright at the light; numbers stay in the caption and the rail | A block says which work it is wherever it goes
Rail: bare ticks, current numbered, pointed-at named; 24 px rows, 44 px phone strip | No words at rest, no missed clicks
Phone: the monument fills the width, sized by its true reach; on short phones the strip steps aside for a presented work | Every step a finger target; the world, not the chrome
Server markup adopted; normal-case names; one live region | Real links first
Arrival starts inside it: true perspective, blocks tumbling past into a loose ring; the lens lengthens to none; the joints slam shut round the loop, the seam last | How the figure is really made, seen from within
Usable at 2.5 s, inert until seen, untiltable; acting early hurries it, early taps count | No lost gesture
Reduced motion: no intro, tilt, splay, travel, beats, trades; no WebGL: the list | Degrades to its own index

## Interaction

Scrub: wheel, swipe, rail. Step: arrows, Home, End. Click presents, a block in flight too; Enter, Open or a second click enters. Drag a block (touch: rest on it first) to carry or throw it; a drag from the void scrubs. Proofs: `tools/check-geometry.mjs`, `tools/check-splay.mjs`, `tools/check-trade.mjs`, `tools/regress.sh`. Speed: `tools/bench.mjs`, against `tools/speed-budget.json`.

## Known gaps

- Far jumps take 1.4 s; 24 phone ticks sit 15 px apart.
- Mid-tear, far blocks drawn off their place can mis-pick.
- Some rolls read lit from below (stone-fixed tones).
- Few works: long steps get a lift, not red.
- Images unused.
- Work pages behind the door still wear the old site (base.html); they only rise out of the void.
