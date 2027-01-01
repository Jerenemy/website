// The semantic layer. Everything a visitor can reach in the scene is a real anchor here
// first; the canvas is a second way of pointing at the same anchors. The markup is the
// server's: index.html (in production the Flask template, from the same data) carries the
// name, the rail, the caption and the links, and this module ADOPTS it, binding behaviour
// to what is there; only when the rail is missing or does not match the works (the ?n=
// scale test) is it built here, from the same data (src/content.js). Without JavaScript or
// WebGL that markup, styled as a list, is the whole site.
//
// The rail is one pointer target, not many: wherever the pointer is on it the nearest tick
// wins, so a hit row is never under 24 px however close the ticks are (they overlap then),
// a finger can scrub along the portrait strip, and a tap between two ticks lands on the
// nearer. Keyboard focus is per anchor, as always.
//
// Assistive technology hears normal case: the visible uppercase is CSS on aria-hidden spans,
// each anchor's accessible name is its visually hidden "Title, Kind, line", and one live
// region in the caption says where the visitor is and what the second action does.
//
// The caption is never blank: its number and title live on two stacked layers that
// cross-fade on every station change, and while changes come faster than a swap (a key
// held down) the visible layer keeps the last text until the next swap is due; the rail's
// numeral changes through the same gate, so the two never name different stations.
//
// The station is kept in the URL's hash (replaced, never pushed), so a reload or a return
// without the page kept alive lands where the visitor was. Every DOM write of the scene
// (cursor, the canvas classes, the departure) goes through here.
import { UI, MOTION } from './config.js';
import { permute } from './trade.js';

const pad2 = (n) => String(n).padStart(2, '0');
const KIND = { about: 'About', research: 'Research', engineering: 'Engineering', product: 'Product', play: 'Play' };
const kindLabel = (k) => KIND[k] ?? (k ? k[0].toUpperCase() + k.slice(1) : '');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * @param scaled                       the ?n= test is on: the server's rail is expected not to match
 * @param onFocus(i)                   a work is pointed at (-1: none)
 * @param onActivate(i, viaKeyboard)   present a work
 * @param onTravel(i)                  go to a work without presenting it (the rail scrubbed)
 * @param onOpen(viaKeyboard)          follow the presented work's link, through the door
 * @param onPeek(on)                   OPEN is pointed at or focused (false: no longer)
 * @param onHome()                     the name: dismiss and return to the first station
 */
export function createInterface({ person, works, scaled, onFocus, onActivate, onTravel, onOpen, onPeek = () => {}, onHome }) {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const canvas = $('stage');
  const masthead = $('masthead'), rail = $('rail'), links = $('links'), caption = $('caption'), head = $('head');
  const themes = $('themes');   // the theme switcher (templates/partials/_themes.html), when the page has one
  const soundToggle = $('sound');   // the speaker (src/sound.js), when the page has one
  const leader = $('leader'), dock = $('dock'), tag = $('tag'), tagTitle = $('tag-title');
  const layers = [$('cap-a'), $('cap-b')].map((el) => ({ el, no: el.querySelector('.no'), title: el.querySelector('.title') }));
  const detail = $('detail'), capKind = $('cap-kind'), capLine = $('cap-line'), capOpen = $('cap-open'), capMore = $('cap-more'), announcer = $('announce');
  const home = $('home');
  const n = works.length;
  const aside = (e) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
  const live = () => root.classList.contains('gl');   // with the scene; otherwise every anchor is a plain link
  const tall = () => root.classList.contains('is-tall');
  const close = () => root.classList.contains('is-close');   // portrait, or a phone on its side: the descriptor always shows

  // ---- the markup: adopt it, or build the same ----------------------------------------------
  const el = (tagName, className, text) => {
    const node = document.createElement(tagName);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  function anchorFor(work, i) {
    const a = el('a');
    a.href = work.href; a.dataset.index = String(i); a.dataset.id = work.id;
    const label = el('span', 'label'); label.setAttribute('aria-hidden', 'true');
    label.append(el('span', 'no', pad2(i + 1)), el('span', 't', work.title));
    a.append(label, el('span', 'sr', `${work.title}, ${kindLabel(work.kind)}, `), el('span', 'line', work.line));
    return a;
  }
  let anchors = [...rail.querySelectorAll('a[data-index]')];
  // Adopted only when it is the contract: every work, in order, each with its spoken name.
  const adopted = anchors.length === n && anchors.every((a, i) => a.dataset.id === works[i].id && a.querySelector('.sr') && a.querySelector('.line'));
  if (!adopted) {
    if (anchors.length && !scaled) console.warn('rail rebuilt: the server markup differs from the works data');   // drift, made visible in development
    rail.replaceChildren(...works.map((w, i) => { const li = el('li'); li.append(anchorFor(w, i)); return li; }));
    anchors = [...rail.querySelectorAll('a[data-index]')];
  }
  // The stylesheet mirrors three timings; they are published from the one place they are set.
  root.style.setProperty('--door-fade', `${MOTION.doorFade}s`);
  root.style.setProperty('--detail-dip', `${UI.detailDip}ms`);
  root.style.setProperty('--cap-fade', `${UI.capFade}ms`);
  if (!links.querySelector('a')) {
    links.replaceChildren(...person.links.map((l) => {
      const li = el('li'), a = el('a', null, l.label);
      a.href = l.href; a.rel = 'noopener'; a.setAttribute('aria-label', l.label);
      li.append(a);
      return li;
    }));
  }
  if (!home.textContent) home.textContent = person.name;

  home.addEventListener('click', (e) => {
    if (aside(e) || !live()) return;    // a modified click, or the plain index: a link
    e.preventDefault();
    onHome();
  });
  capOpen.addEventListener('click', (e) => {
    if (aside(e)) return;
    e.preventDefault();
    onOpen(e.detail === 0);   // detail 0: Enter on OPEN
  });
  // Pointing at OPEN, or reaching it by keyboard, shows the way in: the light leans in at the door.
  capOpen.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') onPeek(true); });
  capOpen.addEventListener('pointerleave', () => onPeek(false));
  capOpen.addEventListener('focus', () => { if (capOpen.matches(':focus-visible')) onPeek(true); });
  capOpen.addEventListener('blur', () => onPeek(false));
  // The caption is a thing, not a hole: its head presents the work it names (like Enter), the
  // descriptor is inert and selectable, and only the void beyond it dismisses.
  // Where the descriptor shows at rest it presents too, and what is presented opens at the second tap, as on a step.
  const present = (e) => {
    if (!live() || aside(e)) return;
    if (close() && selected >= 0 && selected === current) onOpen(false); else onActivate(current, false);
  };
  head.addEventListener('click', present);
  capLine.addEventListener('click', (e) => { if (close()) present(e); });

  // ---- the rail as one pointer target --------------------------------------------------------
  let centres = null;     // tick centres along the rail's axis; measured when first needed after a layout change
  let stripRoom = Infinity;   // portrait: CSS px a presented caption needs below the light to keep the strip (portraitReserve)
  const drift = new Float32Array(n), drawnTick = new Array(n).fill('');   // per station: rows its tick stands from its own (src/trade.js), and its style as written
  /** The ticks' rows (layout, whatever their transforms). @returns the way from one to the next, px */
  function measureTicks() {
    if (!centres) {
      const r = rail.getBoundingClientRect(), first = anchors[0].parentElement;
      centres = anchors.map((a) => {
        const li = a.parentElement;
        return tall() ? r.left + li.offsetLeft - first.offsetLeft + li.offsetWidth / 2 : r.top + li.offsetTop - first.offsetTop + li.offsetHeight / 2;
      });
    }
    return centres.length > 1 ? Math.abs(centres[1] - centres[0]) : 0;
  }
  function nearest(x, y) {
    const v = tall() ? x : y, spacing = measureTicks();
    let best = -1, bd = Math.max(UI.hitRadius, spacing / 2);
    // A tick on its way to another row is where it is drawn.
    for (let i = 0; i < centres.length; i++) { const d = Math.abs(centres[i] + drift[i] * spacing - v); if (d < bd) { bd = d; best = i; } }
    return best;
  }
  const down = { id: -1, x: 0, y: 0, moved: false, endedAt: -1e9 };
  rail.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !live()) return;
    down.id = e.pointerId; down.x = e.clientX; down.y = e.clientY; down.moved = false;
  });
  rail.addEventListener('pointermove', (e) => {
    if (!live()) return;
    if (down.id === e.pointerId) {
      if (!down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > UI.tapSlop) down.moved = true;
      if (down.moved) {
        // A drag along the rail scrubs: the station under the pointer is travelled to.
        const i = nearest(e.clientX, e.clientY);
        if (i >= 0) { onFocus(i); onTravel(i); }
        return;
      }
    }
    if (e.pointerType !== 'touch') onFocus(nearest(e.clientX, e.clientY));   // a finger does not hover
  });
  const release = (e) => {
    if (down.id !== e.pointerId) return;
    down.id = -1;
    if (down.moved) down.endedAt = e.timeStamp;
    if (e.pointerType !== 'mouse') onFocus(-1);
  };
  rail.addEventListener('pointerup', release);
  rail.addEventListener('pointercancel', release);
  rail.addEventListener('pointerleave', () => { down.id = -1; onFocus(-1); });
  rail.addEventListener('dragstart', (e) => { if (live()) e.preventDefault(); });   // a drag scrubs; it does not lift the link
  rail.addEventListener('click', (e) => {
    // A plain click presents the nearest work; a second plain click, on the work already
    // presented, follows the link through the door. A modified click is left alone so it
    // behaves like the link it is, and the click that ends a drag is the drag's own.
    if (aside(e) || !live()) return;
    e.preventDefault();
    if (e.timeStamp - down.endedAt < UI.tapAfterDrag * 1000) return;
    const a = e.target.closest('a[data-index]');
    const i = e.detail === 0 && a ? +a.dataset.index : nearest(e.clientX, e.clientY);   // detail 0: the keyboard
    if (i < 0) return;
    if (anchors[i].dataset.selected === '1') onOpen(e.detail === 0); else onActivate(i, e.detail === 0);
  });
  // Only keyboard focus points at a work; the focus a click leaves behind does not.
  rail.addEventListener('focusin', (e) => { const a = e.target.closest('a[data-index]'); if (a && a.matches(':focus-visible')) onFocus(+a.dataset.index); });
  rail.addEventListener('focusout', () => onFocus(-1));

  // ---- the caption ---------------------------------------------------------------------------
  let current = -1, shown = -1, pending = -1, swapTimer = 0, front = 0, hashTimer = 0;
  let selected = -1, dipTimer = 0;
  const say = (text) => { announcer.textContent = text; };
  /** The station in the URL (the hash of the first is empty), and the work presented in the
   *  history entry's state (so Back to this page, kept alive or not, finds it presented), written
   *  after the changes stop. */
  function writeHash(i) {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(() => {
      const hash = i > 0 && works[i] ? `#${works[i].id}` : '';
      const kept = history.state && typeof history.state === 'object' ? history.state : {};
      const presented = selected >= 0 && works[selected] ? works[selected].id : null;
      if (location.hash === hash && (kept.presented ?? null) === presented) return;
      try { history.replaceState({ ...kept, presented }, '', location.pathname + location.search + hash); } catch { /* rate-limited: the next change writes it */ }
    }, UI.hashDelay);
  }

  // The furniture a hover tag must not land on (the dock, the leader, the caption's head, and, now that
  // a block may be anywhere, the rail and the page's own links), as
  // rects, measured when first asked for after a change of layout or caption.
  let furniture = null;
  const PAD = 6;   // px of air kept round the furniture
  function measureFurniture() {
    furniture = [dock, leader, layers[front].el, ...document.querySelectorAll('.masthead, .links, .themes, .sound, .view')].map((node) => {
      const r = node.getBoundingClientRect();
      return [r.left - PAD, r.top - PAD, r.right + PAD, r.bottom + PAD];
    });
    const spacing = measureTicks(), r = rail.getBoundingClientRect(), half = spacing / 2 + PAD;   // the ticks' own rows, whatever each is doing
    if (centres.length) furniture.push(tall() ? [centres[0] - half, r.top - PAD, centres[n - 1] + half, r.bottom + PAD]
      : [r.right - 44 - PAD, centres[0] - half, r.right + PAD, centres[n - 1] + half]);
  }
  let furnitureTimer = 0;
  function measureLeader() {
    // Measured again once the leader's own transition (0.45 s) has landed.
    furniture = null; clearTimeout(furnitureTimer); furnitureTimer = setTimeout(() => { furniture = null; }, 500);
    root.style.setProperty('--cap-no', `${layers[front].no.getBoundingClientRect().width}px`);
    if (tall()) return;
    const right = head.getBoundingClientRect().right;
    const end = parseFloat(getComputedStyle(root).getPropertyValue('--rest-x')) - UI.dockGap;
    leader.style.left = `${Math.round(right + UI.leaderGap)}px`;
    leader.style.width = `${Math.max(0, Math.round(end - right - UI.leaderGap))}px`;
  }
  /** Put station `i` on the back layer and bring it to the front: the old text fades under it. */
  function swap(i, instant) {
    // One mark, one meaning: whatever carried it before (the server marks work 01) gives it up.
    for (const a of anchors) if (a !== anchors[i]) a.removeAttribute('aria-current');
    shown = i;
    const work = works[i];
    if (anchors[i]) anchors[i].setAttribute('aria-current', 'true');
    front = 1 - front;
    const inLayer = layers[front], outLayer = layers[1 - front];
    inLayer.no.textContent = work ? `${pad2(i + 1)} / ${pad2(n)}` : '';
    inLayer.title.textContent = work ? work.title : '';
    if (instant) { head.classList.add('is-still'); void head.offsetWidth; }
    inLayer.el.classList.add('is-on');
    outLayer.el.classList.remove('is-on');
    if (instant) head.classList.remove('is-still');
    if (work && i !== selected) say(`${i + 1} of ${n}, ${work.title}`);
    if (work && selected < 0 && close()) retell(work, instant);
    measureLeader();
  }
  /** Changes the descriptor in view: it dips while its text changes. */
  function retell(work, instant = false) {
    clearTimeout(dipTimer);
    if (instant || reduced.matches || capLine.textContent === work.line) { writeDetail(work); detail.classList.remove('is-dipped'); return; }
    detail.classList.add('is-dipped');
    dipTimer = setTimeout(() => { writeDetail(work); detail.classList.remove('is-dipped'); }, UI.detailDip);
  }
  function writeDetail(work) {
    capKind.textContent = kindLabel(work.kind);
    capLine.textContent = work.line;
    capOpen.href = work.href;
    capOpen.setAttribute('aria-label', `Open ${work.title}`);
    // The second way in (SCIC's Reviews) is an ordinary link to its page; most works have none.
    if (!capMore) return;
    capMore.hidden = !(work.more_label && work.more_href);
    if (capMore.hidden) return;
    capMore.href = work.more_href;
    capMore.firstElementChild.textContent = work.more_label;
    capMore.setAttribute('aria-label', `${work.title} ${work.more_label}`);
  }

  // A presented work's page is fetched while its door is still shut, so it is there when the light
  // has gone through (this site's pages only; browsers without speculation rules do nothing).
  const fetched = new Set();
  function prefetch(href) {
    if (!/^\/(?!\/|static\/)/.test(href) || fetched.has(href) || !HTMLScriptElement.supports?.('speculationrules')) return;
    fetched.add(href);
    const rules = el('script');
    rules.type = 'speculationrules';
    rules.textContent = JSON.stringify({ prefetch: [{ urls: [href], eagerness: 'immediate' }] });
    document.head.append(rules);
  }

  return {
    anchors,
    /** True when index.html's markup was taken as is (false: rebuilt from the data). */
    adopted,
    setLayout(layout) {
      root.classList.toggle('is-tall', layout.portrait);
      root.classList.toggle('is-low', layout.low);
      root.classList.toggle('is-close', layout.portrait || layout.low);
      root.classList.toggle('is-snug', layout.portrait && layout.height - layout.restPx.y < stripRoom);
      root.style.setProperty('--rest-x', `${layout.restPx.x}px`);
      root.style.setProperty('--rest-y', `${layout.restPx.y}px`);
      // On a wide monitor the caption and the rail close in on the light and the monument,
      // so the three stay one reading span while the name and the links keep the corners.
      const margin = parseFloat(getComputedStyle(root).getPropertyValue('--margin')) || 40;
      root.style.setProperty('--cap-x', `${Math.round(Math.max(margin, layout.restPx.x - layout.capReach))}px`);
      root.style.setProperty('--rail-right', `${Math.round(Math.max(margin, layout.width - layout.railEdge))}px`);
      const row = Math.max(UI.rowMin, Math.min(UI.rowMax, Math.floor((layout.height - (layout.low ? UI.railReserveLow : UI.railReserve)) / n)));
      root.style.setProperty('--row', `${row}px`);
      root.style.setProperty('--hit', `${Math.max(UI.hitRow, row)}px`);   // the anchor: never under the hit row, overlapping if it must
      centres = null;
      if (close() && selected < 0 && shown >= 0) retell(works[shown], true);
      measureLeader();
    },
    /** A phone on its side: where the words start, CSS px from the left (the margin, or a notch's inset). */
    landscapeEdge: () => masthead.getBoundingClientRect().left,
    /**
     * The works have changed places: the one at station i now stands at map[i] (src/intents.js traded, which has
     * put `works` in the new order). The rail's anchors go with their works, in the document too, renumbered;
     * the caption names whichever work now stands at the light, or stays with the presented one.
     */
    reorder(map) {
      const focused = document.activeElement, was = current >= 0 ? anchors[current] : null;
      permute(anchors, map);
      permute(drawnTick, map);
      if (selected >= 0) selected = map[selected];
      anchors.forEach((a, i) => {
        a.dataset.index = String(i);
        a.querySelector('.no').textContent = pad2(i + 1);
        if (rail.children[i] !== a.parentElement) rail.insertBefore(a.parentElement, rail.children[i] ?? null);
      });
      if (focused !== document.activeElement && anchors.includes(focused)) focused.focus({ preventScroll: true });
      delete tag.dataset.index;   // the tag names another work now
      if (current < 0) return;
      const now = anchors.indexOf(was);
      if (now === current) return;
      if (selected === now) current = pending = now;
      clearTimeout(swapTimer); swapTimer = 0;
      pending = current;
      writeHash(current);
      swap(current, false);
    },
    /** A tick on its way: station i's stands `rows` from its row and `out` (0..1) out of the rail; `heat`: how it glows. */
    driftTick(i, rows, out, heat) {
      const li = anchors[i]?.parentElement;
      if (!li) return;
      drift[i] = rows;
      let style = '';
      if (rows || out > 0.001) {
        const along = rows * measureTicks(), aside = -out * UI.tickOut * (rows < 0 ? 1 : 0.55);
        style = tall() ? `translate(${along.toFixed(1)}px, ${aside.toFixed(1)}px)` : `translate(${aside.toFixed(1)}px, ${along.toFixed(1)}px)`;
      }
      if (style !== drawnTick[i]) { drawnTick[i] = style; li.style.transform = style; }
      li.classList.toggle('is-trading', heat > 0.35);
    },
    setCurrent(i, instant) {
      if (i === current) return;
      current = i;
      pending = i;
      writeHash(i);
      if (instant) { clearTimeout(swapTimer); swapTimer = 0; swap(i, true); return; }
      if (swapTimer) return;                         // a swap is recent: this one waits its turn
      swap(i, false);
      const later = () => {
        swapTimer = 0;
        if (pending !== shown) { swap(pending, false); swapTimer = setTimeout(later, UI.swapEvery); }
      };
      swapTimer = setTimeout(later, UI.swapEvery);
    },
    /**
     * Portrait: the height the caption and the strip need below the light, in CSS px. At rest the
     * caption is its head and the descriptor's line, clear of the strip. While a work is
     * presented, on a phone too short to hold the monument, the caption and the strip at once,
     * the strip steps aside (is-snug, styles.css), so the caption, with the tallest descriptor of
     * any work at this width, only has to keep OPEN clear of the links. Measured from the
     * laid-out page (call after setLayout, and setLayout again after it). It does not depend on
     * where the light rests, so one correction settles the layout.
     */
    portraitReserve(height) {
      const restY = parseFloat(root.style.getPropertyValue('--rest-y')) || 0;
      const drop = caption.getBoundingClientRect().top - restY;
      const keep = [capKind.textContent, capLine.textContent];
      let tallest = 0, line = 0;
      for (const w of works) {
        capKind.textContent = kindLabel(w.kind); capLine.textContent = w.line;
        tallest = Math.max(tallest, detail.offsetTop + capOpen.offsetTop + capOpen.offsetHeight);   // layout, not transforms
        line = Math.max(line, detail.offsetTop + capLine.offsetTop + capLine.offsetHeight);
      }
      [capKind.textContent, capLine.textContent] = keep;
      let strip = height;
      for (const a of anchors) strip = Math.min(strip, a.getBoundingClientRect().top);
      const resting = drop + line + UI.stripGap + (height - strip);
      const presented = drop + tallest + UI.stripGap;
      stripRoom = Math.ceil(presented + (height - strip));   // presented with the strip kept
      return Math.ceil(Math.max(resting, presented + (height - links.getBoundingClientRect().top)));
    },
    /** Portrait: the bottom of the masthead's lowest row (the name, the speaker), in CSS px. */
    portraitCeiling() {
      let bottom = 0;
      for (const node of [masthead, soundToggle]) if (node) bottom = Math.max(bottom, node.getBoundingClientRect().bottom);
      return Math.ceil(bottom);
    },
    /** @param moveFocus keyboard: focus goes to Open on presenting, back to the rail on dismissing */
    setSelected(i, moveFocus) {
      const was = selected;
      if (was >= 0 && anchors[was]) { delete anchors[was].dataset.selected; anchors[was].removeAttribute('aria-describedby'); }
      const wasOpenFocused = document.activeElement === capOpen;
      selected = i;
      if (current >= 0) writeHash(current);
      const work = works[i];
      caption.classList.toggle('is-selected', !!work);
      capOpen.tabIndex = work ? 0 : -1;
      if (capMore) capMore.tabIndex = work ? 0 : -1;
      if (work) {
        anchors[i].dataset.selected = '1';
        anchors[i].setAttribute('aria-describedby', 'cap-hint');
        retell(work, was < 0 && !close());   // hidden until now: written at once
        prefetch(work.href);
        say(`${work.title} selected. ${kindLabel(work.kind)}: ${work.line}. Press Enter to open.`);
        if (moveFocus) capOpen.focus({ preventScroll: true });
      } else {
        if (was >= 0 && works[was]) say(`${works[was].title} closed.`);
        // The keyboard journey (focus went to Open on presenting) returns to the work's anchor;
        // a mouse user's Escape leaves no focus ring behind on the rail.
        const back = anchors[was >= 0 ? was : current];
        if (wasOpenFocused && back) back.focus({ preventScroll: true });
        else if (anchors.includes(document.activeElement)) document.activeElement.blur();
      }
    },
    /** @param source 'rail' when the rail itself is pointed at: its titles show then */
    setFocus(i, source) {
      const hot = i >= 0 && source === 'rail';
      // The anchor the rail is pointed at reaches exactly as far as its own label (styles.css).
      if (hot) anchors[i].style.setProperty('--reach', `${anchors[i].querySelector('.label').offsetWidth}px`);
      anchors.forEach((a, k) => a.classList.toggle('is-focus', k === i));
      rail.classList.toggle('is-hot', hot);
    },
    /** A work's title pinned to its block (the block carries its glyph, the caption its number); x, y in CSS pixels, or index = -1 to hide. */
    setTag(index, x, y) {
      if (index < 0) { tag.classList.remove('is-on'); return; }
      this.tagSize(index);
      tag.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) translate(-50%, -50%)`;
      tag.classList.add('is-on');
    },
    /** Would a box of w x h centred at (x, y) lie on the dock, the leader or the caption's head? */
    onFurniture(x, y, w, h) {
      if (!furniture) measureFurniture();
      const l = x - w / 2, t = y - h / 2, r = x + w / 2, b = y + h / 2;
      if (l < PAD || t < PAD || r > innerWidth - PAD || b > innerHeight - PAD) return true;
      for (const f of furniture) if (l < f[2] && r > f[0] && t < f[3] && b > f[1]) return true;
      return false;
    },
    /** The tag's size for a work, in CSS px (measured once per work, when its text is set). */
    tagSize(index, out = {}) {
      if (tag.dataset.index !== String(index)) {
        tag.dataset.index = String(index);
        tagTitle.textContent = works[index].title;
        tag.dataset.w = tag.offsetWidth; tag.dataset.h = tag.offsetHeight;
      }
      out.w = +tag.dataset.w; out.h = +tag.dataset.h;
      return out;
    },
    /** The scene's DOM effects, from one place: the pointer's cursor, a cut under reduced
     *  motion (one short fade of the canvas), the first drawn frame, and the departure. */
    cursor(kind) { canvas.style.cursor = kind; },
    cut() {
      if (!reduced.matches) return;
      canvas.classList.remove('is-cut'); void canvas.offsetWidth; canvas.classList.add('is-cut');
    },
    drawn(on = true) { root.classList.toggle('is-drawn', on); },
    leaving(on) { root.classList.toggle('is-leaving', on); },
    arrive() {
      dock.classList.remove('is-arrived');
      void dock.offsetWidth; // restart the keyframes
      dock.classList.add('is-arrived');
    },
    /** The presented work's link, or null. */
    href: () => (selected >= 0 ? works[selected].href : null),
    /** Index of the rail anchor holding keyboard focus, or -1. */
    focusedIndex: () => anchors.indexOf(document.activeElement),
    /** CSS-pixel centre of a work's rail anchor (test hook: `locate`). */
    tickPoint(i) {
      const r = anchors[i].getBoundingClientRect();
      return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 };
    },
    /** The arrival: the interface is invisible, so nothing in it may take focus. */
    /** @param all  or only what works the scene: on a page whose triangle is there from the start the rest is, too (src/carried.js) */
    withhold(all = true) { for (const node of [rail, caption, soundToggle, ...(all ? [masthead, links, themes] : [])]) if (node) node.inert = true; },
    reveal() {
      if (live()) root.classList.add('is-live');
      for (const node of [masthead, rail, caption, links, themes, soundToggle]) if (node) node.inert = false;
      measureLeader();
    },
  };
}
