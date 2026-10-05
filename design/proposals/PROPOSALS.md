# Jeremy Zay — Five design directions

Updated October 5, 2026. Open `index.html` in a browser to compare the interactive sketches, or open `liminal.html` for the latest proposal. Each sketch is a local, standalone demo with no network dependencies for its presentation. Outbound résumé, contact, and project links open existing destinations.

The design objective is quiet confidence at first glance and surprising precision on interaction. The homepage should contain almost no prose. Its complexity becomes visible when someone chooses to inspect the work.

## 05 — Liminal

**Recommended for the latest brief.** Suspended brutalist stair architecture, a Penrose gate in an empty courtyard, and one vermilion doorway. A pale concrete palette, fine construction lines, and layered shadows establish an oddly familiar, slightly dystopian dreamscape. The homepage keeps text to the name, project titles, and controls; there is no tagline.

The architecture is generated directly in SVG. Dragging shifts the perspective; **Unfold space** separates the construction into floating sections. Hovering or focusing a project lifts its section. Four project dialogs reveal Polydiff, Curve Explorer, KArchive, and Zaychess, each with a short source-backed description and an existing destination. Their geometric illustrations are original visual studies, not research outputs.

Slow ambient motion keeps the space unsettled. A pause control and reduced-motion support provide a still alternative. Opening a dialog or hiding the tab suspends the ambient motion. Keyboard controls and the visible project index keep the work accessible without manipulating the architecture.

**Hiring argument:** the interaction itself demonstrates care in geometry, rendering, and interface behavior; the project reveals supply the evidence behind it. The scene is an original architectural illusion, not a physically consistent building or a full 3D environment.

**Main tradeoff:** the atmosphere must leave room for the portfolio. This demo keeps all four project titles visible and gives résumé and contact direct destinations. It adds a fifth standalone proposal without changing production templates or publishing the site.

## 01 — The Instrument

**Recommended for direct technical storytelling.** Warm ivory, graphite rules, one vermilion marker. Your name and direct links frame an instrument for examining selected work. A polygon sits above a fine graduated scale; a small index names the projects.

The signature gesture is scrubbing. A visitor moves from noise toward geometry and can reverse the transformation with equal precision. In production, Polydiff would replay authentic saved sampling trajectories. Selecting Curve Explorer changes the same stage into an inspectable curve comparison. Each project has its own meaningful behavior while sharing the instrument's typography, scale, and motion.

The details matter: the active marker, vertex, and current project share the single accent; labels stay steady as geometry changes; pointer, touch, and keyboard input produce the same result. The page is still at rest. The visitor controls the complexity.

**Hiring argument:** the site demonstrates the ability to explain and build complex systems through a simple interface. One action reveals a short contribution statement, a supported result, and the artifact. Curve Explorer offers concrete product evidence; Polydiff and molecular research offer technical depth.

**Main tradeoff:** each project needs a carefully selected, authentic demonstration. Allocate engineering effort to those demonstrations before decorative polish. The current sketches use illustrative diagrams, not model outputs.

## 02 — The Margin

Paper, ink, and one cobalt detail. Large, deliberately placed typography gives the name presence; a narrow index of projects balances the empty page. It should feel like an unusually well-composed technical monograph.

On focus or hover, a project's rule extends across the page and opens a narrow slice of its artifact. Activate it and the slice expands into a case study. The index remains a navigational anchor; the typography and rules move together. Closing follows the same spatial path in reverse.

The signature is the continuity between the apparently flat page and its hidden depth. Line lengths, clipping boundaries, and text baselines are coordinated. There is no mandatory introduction and no delay before visitors can select work.

**Hiring argument:** disciplined judgment and exceptional interface craft. Almost nothing is on the page, so every alignment and transition must earn its place.

**Main tradeoff:** a quiet editorial site can become too familiar. Its identity depends on the distinctive margin-to-case-study transformation and excellent project artifacts. On mobile, the index stays visible in the reading flow and content opens directly below it.

## 03 — Section

A carbon-black field, a pale stack of four thin plates, and one ice-blue exposed edge. The object is small enough to leave generous space. Project names and essential links are immediately legible beside it.

Choosing a project separates its plate from the stack. Opening rotates it toward the reader to expose the work. An explicit Inside control separates result, method, and personal contribution into aligned layers. Returning reassembles the same object.

The signature is a finite sequence of spatial transformations with consistent perspective, lighting, and restrained inertia. The first version can use CSS 3D and SVG; any more elaborate rendering should be justified by visible improvement. It should respond deliberately, then come to rest.

**Hiring argument:** the viewer can literally inspect the construction behind the result. That is an apt expression of systems engineering, made tangible through the interface.

**Main tradeoff:** this carries the greatest rendering and motion-design burden. The work must remain easier to access than the object is entertaining to manipulate. Small screens use a flatter composition; reduced-motion mode presents the same evidence directly.

## 04 — Resonance

**An earlier direction for memorable exploration.** Warm white, fine graphite lines, one cobalt dial. A harmonic sculpture hangs in generous space. The first impression is almost empty; the depth appears under your hand.

The signature gesture is tuning. Drag the dial to change the sculpture's winding ratio. Near a resonance, a gentle magnetic pull brings the line into a stable, coherent form. Six forms can be discovered; each leaves a small clickable glyph in a collection retained in this browser. Tune, discover, recall. The reward is the geometry itself.

Drag the sculpture to rotate it. Click to pluck a wave through the line. Sound is optional and starts only after an explicit choice. These gestures make the mathematics tactile without adding scores, a tutorial sequence, or distracting game controls.

**Hiring argument:** the experience demonstrates mathematical intuition and meticulous interaction engineering through something visitors can actually manipulate. A visible Work control opens four real projects; résumé and contact stay immediately available. The sculpture is procedural mathematical art, not a visualization of model outputs or research results.

**Main tradeoff:** an absorbing interaction can overshadow the portfolio. Keep project access obvious, discovery forgiving, and returning to a saved form immediate. Keyboard and touch controls must offer the same discoveries; reduced motion must preserve tuning and collection.

Choose Liminal for the latest brief: impossible architecture, ambient motion, and a memorable spatial encounter with the work. The Instrument offers direct technical storytelling; Resonance offers quieter mathematical exploration.

## Standards shared by all five

- Near-monochrome canvas with one accent tied to selection or action.
- Name, project titles, résumé, and contact accessible without exploring the scene.
- Short, source-backed case studies: contribution, outcome, artifact.
- Normal scrolling, native pointer, visible focus, touch parity, and reduced-motion support.
- No compulsory entrance sequence. Content remains understandable without animation.
- Direct case-study URLs in the finished site. Deeper writing and older projects live behind the primary index.
- The earlier directions favor animation that settles after interaction. Liminal deliberately adds slow ambient motion, with pause and reduced-motion controls, plus suspension while a dialog is open or the tab is hidden.

## Content grounded in this repository

- `app/blog_posts/polydiff.md`: polygon-generation DDPM with an MLP denoiser. A real saved trajectory would be needed for a faithful production replay.
- `app/blog_posts/chatham-financial-internship.md`: Curve Explorer at Chatham Financial; React/TypeScript frontend and C#/.NET API integration; more than ten manual steps eliminated. The source also reports 90% test coverage of new code.
- `app/data/portfolio.json`: molecular diffusion and reinforcement-learning research, KArchive, Zaychess, and Asteroids. The selected-project order in the sketches is an editorial proposal.
- `app/blog_posts/zaychess.md`: Java chess application, rule validation, and Node.js relay. Serendipity is an integrated engine; the proposals do not attribute its authorship to Jeremy.

The artwork in these proposals is illustrative rather than measured project output. Existing destinations are grounded in `app/portfolio/presentation.py` and `app/blueprints/public/routes.py`. The production redesign can retain those Flask routes and the content store. These proposal files do not change the application or publish anything.
