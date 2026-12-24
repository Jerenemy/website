// What moves on /zaychess (templates/works/zaychess/zaychess.html): the board to play on, ZayBot's search
// over it, and the home screen's loose pieces. The page reads whole without it.
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// ---------------------------------------------------------------- a hand
// Picks things up without ever taking a scroll for it. A finger must rest on a thing (HOLD ms) before it
// lifts; one that moves first is scrolling, and one that lands on a page still gliding only stops it.
// `on` has find(x, y) -> the thing there, lift(it, touch), move(it, dx, dy, x, y), drop(it, x, y) (with no
// x: put it back) and tap(it, x, y).
const HOLD = 200, SLOP = 10;
let scrolled = -1e9;
addEventListener('scroll', () => { scrolled = performance.now(); }, { passive: true, capture: true });
const gliding = () => performance.now() - scrolled < 150;
function hand(area, on) {
  let t = null, tapped = 0;
  const dead = () => { if (!t) return; clearTimeout(t.timer); if (t.held) on.drop(t.it); t = null; };
  const end = (x, y) => {
    const { it, held, far } = t;
    clearTimeout(t.timer); t = null;
    if (held) on.drop(it, ...(far ? [x, y] : []));
    if (!far) on.tap(it, x, y);
    tapped = performance.now();
  };
  area.addEventListener('touchstart', (e) => {
    dead();
    if (e.touches.length > 1 || gliding()) return;
    const { clientX: x, clientY: y } = e.touches[0], it = on.find(x, y), own = { it, x, y, at: scrolled };
    if (it) own.timer = setTimeout(() => { if (t === own && own.at === scrolled) { own.held = true; on.lift(it, true); } }, HOLD);
    t = own;
  }, { passive: true });
  area.addEventListener('touchmove', (e) => {
    if (!t) return;
    const { clientX: x, clientY: y } = e.touches[0], dx = x - t.x, dy = y - t.y, far = Math.hypot(dx, dy) >= SLOP;
    if (!t.held) { if (far) dead(); return; }
    if (!e.cancelable) return dead();   // the browser is already scrolling
    e.preventDefault();
    t.far ||= far;
    on.move(t.it, dx, dy, x, y);
  }, { passive: false });
  area.addEventListener('touchend', (e) => {
    if (!t) return;
    if (!t.held && t.at !== scrolled) return dead();
    e.preventDefault();                 // it is dealt with: no click follows
    end(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
  });
  area.addEventListener('touchcancel', dead);
  area.addEventListener('contextmenu', (e) => { if (t) e.preventDefault(); });

  area.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    t = { it: on.find(e.clientX, e.clientY), x: e.clientX, y: e.clientY };
    area.setPointerCapture(e.pointerId);
  });
  area.addEventListener('pointermove', (e) => {
    if (!t || e.pointerType !== 'mouse') return;
    const dx = e.clientX - t.x, dy = e.clientY - t.y;
    if (!t.far && Math.hypot(dx, dy) < 5) return;
    t.far = true;
    if (!t.it) return;
    if (!t.held) { t.held = true; on.lift(t.it, false); }
    on.move(t.it, dx, dy, e.clientX, e.clientY);
  });
  area.addEventListener('pointerup', (e) => { if (t && e.pointerType === 'mouse') end(e.clientX, e.clientY); });
  area.addEventListener('lostpointercapture', (e) => { if (e.pointerType === 'mouse') dead(); });
  return () => performance.now() - tapped < 500;   // whether a click now is one already dealt with
}

// The page's own buttons and labels: not from a touch that scrolled, or that stopped a glide.
for (const part of document.querySelectorAll('.zc-panel, .zc-picks')) {
  let from = null, stray = false;
  part.addEventListener('touchstart', (e) => { from = [e.touches[0].clientX, e.touches[0].clientY]; stray = gliding(); }, { passive: true });
  part.addEventListener('touchmove', (e) => { if (from && Math.hypot(e.touches[0].clientX - from[0], e.touches[0].clientY - from[1]) >= SLOP) stray = true; }, { passive: true });
  part.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') stray = false; });
  part.addEventListener('click', (e) => { if (stray && e.detail) { e.preventDefault(); e.stopPropagation(); } }, true);
}

// ---------------------------------------------------------------- the loose pieces, as in the app:
// drag one and it springs back, tap it and it changes colour.
for (const toy of document.querySelectorAll('.zc-toy')) {
  const put = (x, y, s) => { toy.style.setProperty('--x', `${x}px`); toy.style.setProperty('--y', `${y}px`); toy.style.setProperty('--s', s); };
  let up = 0;
  toy.disabled = false;
  const dealt = hand(toy, {
    find: () => toy,
    lift: (_, touch) => { up = touch ? 24 : 0; toy.classList.remove('is-back'); toy.classList.add('is-held'); put(0, -up, touch ? 1.5 : 1.12); },
    move: (_, dx, dy) => put(dx, dy - up, up ? 1.5 : 1.12),
    drop: () => { toy.classList.remove('is-held'); toy.classList.add('is-back'); put(0, 0, 1); },
    tap: () => toy.classList.toggle('is-white'),
  });
  toy.addEventListener('transitionend', () => toy.classList.remove('is-back'));
  toy.addEventListener('click', () => { if (!dealt()) toy.classList.toggle('is-white'); });   // a key, a screen reader
}

// ---------------------------------------------------------------- the App Store link, to a Mac (AirDrop, a message)
const send = document.querySelector('.zc-send');
if (send && navigator.share && matchMedia('(pointer: coarse)').matches) {
  send.hidden = false;
  send.addEventListener('click', () => navigator.share({ title: 'Zaychess', url: send.dataset.url }).catch(() => {}));
}

// ---------------------------------------------------------------- the search
const search = document.querySelector('.zc-search');
if (search) {
  const { moves, playouts, visits } = JSON.parse(search.querySelector('[data-search]').textContent);
  const LINE = [   // the forced mate it finds, played out after the last playout: piece, dx, dy, taken
    ['c4', 4, -4, null, 'ZayBot plays Qg8+ and gives its queen away.'],
    ['f8', 1, 0, 'c4', 'The rook has to take.'],
    ['h6', -2, -1, null, "Nf7, checkmate. The king is boxed in by his own pieces."],
  ];
  const $ = (selector) => search.querySelector(selector);
  const piece = (square) => $(`.zc-piece[data-sq="${square}"]`);
  const lines = moves.map((move) => $(`.zc-lines [data-move="${move}"]`));
  const bars = [...search.querySelectorAll('.zc-bars li')].map((li) => ({ i: moves.indexOf(li.dataset.move), fill: li.querySelector('b'), n: li.querySelector('.n') }));
  const slider = $('.zc-scrub input'), step = $('.zc-step'), play = $('.zc-play'), verdict = $('.zc-verdict');
  const swap = $('.zc-swap'), board = $('.zc-board');
  const best = moves.indexOf('c4g8'), end = playouts.length - 1, last = end + LINE.length;
  let at = 0, playing = false, seen = false, raf = 0, due = 0;

  const words = (playout, now) => {
    if (playout < 1338) return now[best] < 2 ? 'Qxc6 takes a knight, so it looks good. Qg8+ gives the queen away, so it looks terrible.'
      : `Qg8+ still looks terrible. The search has only tried it ${now[best] === 2 ? 'twice' : `${now[best]} times`}.`;
    if (now[best] < Math.max(...now)) return 'It tries Qg8+ again and sees one move further: Nf7 is checkmate.';
    return 'Qg8+ is now the move it comes back to most, and that is the one ZayBot plays.';
  };
  // The pieces after the first `plies` moves of the mate.
  function place(plies) {
    LINE.forEach(([square, dx, dy, taken], i) => {
      const p = piece(square), on = i < plies;
      p.style.setProperty('--dx', on ? dx : 0); p.style.setProperty('--dy', on ? dy : 0); p.style.zIndex = on ? 2 : '';
      if (taken) piece(taken).style.opacity = on ? 0 : 1;
    });
  }
  function show(frame) {
    at = frame;
    const f = Math.min(at, end), now = visits[f], top = Math.max(20, ...now), plies = Math.max(0, at - end);
    lines.forEach((g, i) => { g.style.opacity = now[i] ? Math.sqrt(now[i] / top).toFixed(2) : 0; });
    for (const bar of bars) { bar.fill.style.transform = `scaleX(${now[bar.i] / top})`; bar.n.textContent = now[bar.i]; }
    search.classList.toggle('is-played', plies > 0);
    place(plies);
    const count = playouts[f].toLocaleString('en-US');
    slider.value = at; step.textContent = count;
    verdict.textContent = plies ? LINE[plies - 1][4] : words(playouts[f], now);
    slider.setAttribute('aria-valuetext', plies ? verdict.textContent : `${count} steps`);
  }
  const label = () => { play.textContent = playing ? 'Pause' : at === last ? 'Replay' : 'Play'; };
  function tick(t) {
    if (t >= due) {
      if (due) show(at + 1);
      due = t + (at >= end ? 1100 : 85);
      if (at === last) { playing = false; label(); }
    }
    raf = playing && seen ? requestAnimationFrame(tick) : 0;
  }
  const run = () => { cancelAnimationFrame(raf); due = 0; raf = playing && seen && !document.hidden ? requestAnimationFrame(tick) : 0; };
  const set = (on) => { playing = on; label(); run(); };

  slider.max = last;
  $('.zc-scrub').hidden = false;
  play.addEventListener('click', () => { if (!playing && at === last) show(0); set(!playing); });
  slider.addEventListener('input', () => { set(false); show(+slider.value); label(); });
  // A slider moves the moment it is touched: when that touch turns out to be a scroll, it goes back.
  let before = null;
  const undo = () => { if (!before) return; const [frame, was] = before; before = null; show(frame); set(was); };
  slider.addEventListener('touchstart', () => { before = [at, playing, gliding()]; }, { passive: true });
  for (const kind of ['pointercancel', 'touchcancel']) slider.addEventListener(kind, undo);
  slider.addEventListener('touchend', () => { if (before?.[2]) setTimeout(undo); else before = null; });
  document.addEventListener('visibilitychange', run);
  // It stops off screen.
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; run(); }).observe(board);

  // ---------------------------------------------------------------- the same mate, for the visitor to find
  const START = matchMedia('(pointer: coarse)').matches ? 'Your move. Tap a piece and then a square, or hold it and drag.'
    : 'Your move. Drag a piece, or click it and then a square.';
  const tried = visits[end], squares = $('.zc-squares');
  const xy = (square) => ['abcdefgh'.indexOf(square[0]), 8 - square[1]], at88 = (f, r) => 'abcdefgh'[f] + (8 - r);
  const NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
  let ply = 0, busy = false, picked = null, marks = [], timer = 0, cursor = [2, 4];
  const mark = (square, kind) => {
    const i = document.createElement('i'), [f, r] = xy(square);
    i.className = kind; i.dataset.sq = square; i.style.setProperty('--f', f); i.style.setProperty('--r', r);
    squares.prepend(i); marks.push(i);
    return i;
  };
  const clear = () => { marks.forEach((i) => i.remove()); marks = []; picked = null; };
  // White's moves: the search's own list. Once the queen is gone, the same list without hers.
  const legal = (from) => moves.filter((m) => m.startsWith(from) && !(ply && from === 'c4')).map((m) => m.slice(2));
  const under = (x, y) => {
    const b = board.getBoundingClientRect(), f = Math.floor((x - b.left) / b.width * 8), r = Math.floor((y - b.top) / b.height * 8);
    return f < 0 || r < 0 || f > 7 || r > 7 ? null : at88(f, r);
  };
  const yours = () => !search.classList.contains('is-search') && !busy;
  const pick = (square) => { clear(); picked = square; mark(square, 'zc-from'); for (const to of legal(square)) mark(to, 'zc-legal'); };
  const nudge = (square, dx, dy) => { const p = piece(square); p.style.setProperty('--dx', dx); p.style.setProperty('--dy', dy); };
  const later = (ms, then) => { timer = setTimeout(then, ms); };

  function move(from, to) {
    const [f, r] = xy(from), [f2, r2] = xy(to), taken = ply && to === 'g8' ? piece('f8') : piece(to);
    clear(); busy = true;
    nudge(from, f2 - f, r2 - r);
    piece(from).style.zIndex = 3;
    mark(from, 'zc-from'); mark(to, 'zc-from');
    if (!ply && from + to === 'c4g8') {
      verdict.textContent = 'Check. The rook has to take your queen.';
      later(900, () => { clear(); place(2); mark('f8', 'zc-from'); mark('g8', 'zc-from'); ply = 1; busy = false; later(500, () => { verdict.textContent = 'The rook took your queen. Now finish it.'; }); });
    } else if (ply && from + to === 'h6f7') {
      place(3); mark('h8', 'zc-from is-mate');
      verdict.textContent = 'Checkmate. The king is boxed in by his own pieces.';
      swap.textContent = 'Now watch ZayBot find it';
    } else {
      if (taken) taken.style.opacity = 0;
      const n = tried[moves.indexOf(from + to)];
      verdict.textContent = ply ? "Not mate. Look at the king: his own pieces have boxed him in."
        : `Not that one. ZayBot tried it ${n === 1 ? 'once' : `${n} times`} in 2,000 steps, then chose another move.`;
      later(1100, () => { clear(); if (taken) taken.style.opacity = 1; piece(from).style.zIndex = ''; place(ply * 2); busy = false; });
    }
  }
  const tap = (square) => {
    if (!yours()) return;
    if (picked && picked !== square && legal(picked).includes(square)) return move(picked, square);
    if (picked !== square && legal(square).length) pick(square); else clear();
  };
  function puzzle() {
    clearTimeout(timer); set(false); clear();
    for (const p of search.querySelectorAll('.zc-piece')) { p.style.opacity = ''; p.style.zIndex = ''; }
    place(0); ply = 0; busy = false;
    search.classList.remove('is-search', 'is-played');
    verdict.textContent = START;
    swap.textContent = 'Watch ZayBot find it';
  }

  let raise = 0;
  const over = (x, y) => { const to = under(x, y); for (const i of marks) i.classList.toggle('is-over', i.dataset.sq === to); };
  hand(board, {
    find: (x, y) => { const square = under(x, y); return yours() && square && legal(square).length ? square : null; },
    lift(square, touch) {
      pick(square);
      const p = piece(square);
      raise = touch ? 0.9 : 0;                       // above the finger, where it can be seen
      p.style.setProperty('--lift', touch ? 1.6 : 1.15);
      p.classList.add('is-held'); nudge(square, 0, -raise);
    },
    move(square, dx, dy, x, y) { const cell = board.clientWidth / 8; nudge(square, dx / cell, dy / cell - raise); over(x, y); },
    drop(square, x, y) {
      const to = x === undefined ? null : under(x, y);
      piece(square).classList.remove('is-held');
      if (to && legal(square).includes(to)) return move(square, to);
      nudge(square, 0, 0);
      clear();
    },
    tap: (it, x, y) => { const square = under(x, y); if (square) tap(square); },
  });

  // The keyboard: arrows move a square about, Enter picks up and puts down.
  const spot = document.createElement('i');
  spot.className = 'zc-cursor';
  const aim = () => { spot.style.setProperty('--f', cursor[0]); spot.style.setProperty('--r', cursor[1]); };
  aim(); squares.append(spot);
  board.classList.add('zc-board--play');
  board.tabIndex = 0;
  board.setAttribute('role', 'application');
  board.setAttribute('aria-label', 'Chess board. Arrow keys choose a square, Enter picks up a piece and puts it down.');
  board.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (step) { cursor = cursor.map((v, i) => Math.min(7, Math.max(0, v + step[i]))); aim(); }
    else if (e.key === 'Enter' || e.key === ' ') tap(at88(...cursor));
    else if (e.key === 'Escape') clear();
    else return;
    e.preventDefault();
    // Where the pieces stand now: the queen is gone and the rook on g8 once they have been played.
    const square = at88(...cursor), stands = ply ? { f8: null, c4: null, g8: 'f8' } : {}, from = square in stands ? stands[square] : square;
    const [, side, kind] = (from && piece(from)?.src.match(/([wb])(.)\.webp/)) || [];
    board.setAttribute('aria-label', side ? `${square}, ${side === 'w' ? 'white' : 'black'} ${NAMES[kind]}` : `${square}, empty`);
  });

  swap.hidden = false;
  swap.addEventListener('click', () => {
    if (search.classList.contains('is-search')) return puzzle();
    puzzle();
    search.classList.add('is-search');
    swap.textContent = 'Play it yourself';
    show(calm.matches ? end : 0);
    set(!calm.matches);
    // On a phone the whole of it, controls and all, just fits: bring the board to the top.
    if (innerWidth <= 640) board.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
  });
  puzzle();
}
