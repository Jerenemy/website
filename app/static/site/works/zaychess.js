// What moves on /zaychess (templates/works/zaychess/zaychess.html): the home screen's loose pieces and
// the playback of ZayBot's search. The page reads whole without it.
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// ---------------------------------------------------------------- the loose pieces, as in the app:
// drag one and it springs back, click it and it changes colour.
for (const toy of document.querySelectorAll('.zc-toy')) {
  let from = null, dragged = false;
  const put = (x, y, s) => { toy.style.setProperty('--x', `${x}px`); toy.style.setProperty('--y', `${y}px`); toy.style.setProperty('--s', s); };
  const drop = () => { if (!from) return; from = null; toy.classList.remove('is-held'); if (dragged) toy.classList.add('is-back'); put(0, 0, 1); };
  toy.disabled = false;
  toy.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    from = [e.clientX, e.clientY]; dragged = false;
    toy.setPointerCapture(e.pointerId);
  });
  toy.addEventListener('pointermove', (e) => {
    if (!from) return;
    const x = e.clientX - from[0], y = e.clientY - from[1];
    if (!dragged && Math.hypot(x, y) < 5) return;
    dragged = true;
    toy.classList.remove('is-back'); toy.classList.add('is-held');
    put(x, y, 1.12);
  });
  toy.addEventListener('pointerup', drop);
  toy.addEventListener('pointercancel', drop);
  toy.addEventListener('lostpointercapture', drop);
  toy.addEventListener('transitionend', () => toy.classList.remove('is-back'));
  toy.addEventListener('click', (e) => {
    if (dragged && e.detail) { dragged = false; return; }   // the end of a drag; a key press has no detail
    toy.classList.toggle('is-white');
  });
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
  const best = moves.indexOf('c4g8'), end = playouts.length - 1, last = end + LINE.length;
  let at = 0, playing = false, seen = false, raf = 0, due = 0;

  const words = (playout, now) => {
    if (playout < 1338) return now[best] < 2 ? 'Qxc6 takes a knight, so it looks good. Qg8+ gives the queen away, so it looks terrible.'
      : `Qg8+ still looks terrible. The search has only tried it ${now[best] === 2 ? 'twice' : `${now[best]} times`}.`;
    if (now[best] < Math.max(...now)) return 'It tries Qg8+ again and sees one move further: Nf7 is checkmate.';
    return 'Qg8+ is now the move it comes back to most, and that is the one ZayBot plays.';
  };
  function show(frame) {
    at = frame;
    const f = Math.min(at, end), now = visits[f], top = Math.max(20, ...now), plies = Math.max(0, at - end);
    lines.forEach((g, i) => { g.style.opacity = now[i] ? Math.sqrt(now[i] / top).toFixed(2) : 0; });
    for (const bar of bars) { bar.fill.style.transform = `scaleX(${now[bar.i] / top})`; bar.n.textContent = now[bar.i]; }
    search.classList.toggle('is-played', plies > 0);
    LINE.forEach(([square, dx, dy, taken], i) => {
      const p = piece(square), on = i < plies;
      p.style.setProperty('--dx', on ? dx : 0); p.style.setProperty('--dy', on ? dy : 0); p.style.zIndex = on ? 2 : '';
      if (taken) piece(taken).style.opacity = on ? 0 : 1;
    });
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
  document.addEventListener('visibilitychange', run);
  // Plays once when the board is in view (never by itself under reduced motion), and stops off screen.
  show(calm.matches ? end : 0);
  let started = calm.matches;
  label();
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (entry.intersectionRatio > 0.6 && !started) { started = true; set(true); } else run();
  }, { threshold: [0, 0.6, 0.7] }).observe($('.zc-board'));
}
