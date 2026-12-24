// EAR's search (templates/works/ear/index.html): takes a picture or a sound from an example, a
// file, a drop, a paste, the camera or the microphone, sends it to `query`, and draws the matches.
// The answer is always the service's own; nothing here is stored or made up.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var LISTEN = 10;                    // seconds the model hears (MAX_AUDIO_SEC in the service)
  var MAX_BYTES = 20 * 1024 * 1024;   // MAX_CONTENT_LENGTH in the service
  var MAX_DECODE = 80 * 1024 * 1024;  // a longer file is not worth opening in the browser
  var SENDS = { image: /\.(jpe?g|png)$/i, audio: /\.(wav|mp3|webm|mp4|m4a|ogg)$/i };
  var CREAM = getComputedStyle(document.querySelector('.ear')).getPropertyValue('--ear-cream').trim();
  var ROOT = location.pathname.replace(/s\/[\w-]*$/, '');   // the page itself, also from a shared link
  // A sound's colour, by its instrument, so that a list of them is told apart at a glance.
  var GROUNDS = ['#c4533a', '#7a4466', '#3f6688', '#2f7568', '#96612a', '#5a568c'], OWN = { drum: 0, drums: 0, xylophone: 1, trumpet: 2, violin: 4, cello: 3, acoustic_guitar: 5 };
  function ground(label) {
    if (label in OWN) return GROUNDS[OWN[label]];
    for (var i = 0, sum = 0; i < label.length; i++) sum += label.charCodeAt(i);
    return GROUNDS[sum % GROUNDS.length];
  }
  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var results = $('results');
  var say = function (text) { $('announce').textContent = text; };

  // ---------------------------------------------------------------- one player for the page
  var player = new Audio();
  var playing = null;   // the button whose sound it is
  player.preload = 'none';
  function release() {
    if (!playing) return;
    playing.classList.remove('is-playing', 'is-waiting');
    if (playing.wave) playing.wave(1);
    playing.setAttribute('aria-label', playing.dataset.label || 'Play ' + playing.dataset.what);
    playing = null;
    dock();
  }
  function mark(button) {
    playing = button;
    button.classList.add('is-playing');
    if (!button.dataset.label) button.setAttribute('aria-label', 'Stop ' + button.dataset.what);
    dock();
  }
  function stop() { player.pause(); release(); }
  function toggle(button) {
    if (playing === button) stop(); else start(button);
  }
  function start(button) {
    stop();
    mark(button);
    button.classList.add('is-waiting');   // until it can be heard
    player.src = button.dataset.sound;
    var started = player.play();
    if (started) started.catch(function (e) {
      if (playing !== button || e.name === 'AbortError') return;
      release();
      if (e.name === 'NotAllowedError') return;   // the browser wants a tap first
      button.disabled = true;
      say('That sound would not play.');
    });
  }
  player.addEventListener('ended', release);
  function follow() { if (playing && playing.wave && player.duration) playing.wave(player.currentTime / player.duration, player.currentTime); }
  player.addEventListener('timeupdate', follow);
  player.addEventListener('playing', function () { if (playing) { playing.classList.remove('is-waiting'); sing(playing); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  // The same sound goes on under another button: an example's, once its search is on screen.
  function hand(button) {
    var waiting = playing.classList.contains('is-waiting');
    release();
    mark(button);
    button.classList.toggle('is-waiting', waiting);
    if (!waiting) sing(button);
  }
  function hears(button, sound, what) {
    button.dataset.sound = sound;
    button.dataset.what = what;
    button.setAttribute('aria-label', 'Play ' + what);
    button.addEventListener('click', function () { toggle(button); });
  }

  // ---------------------------------------------------------------- the water
  // Still rings around the middle of each pool. A sound that plays sends its own loudness outward
  // from where it is, and whatever floats rocks as it passes; a search that waits sends slow rings.
  var SPEED = 380, STEP = 34, FINE = 11;   // pixels a second, between still rings, between moving ones
  var waits = 0, awake = false, song = null, heard = {};
  var pools = [$('start'), $('found')].map(function (el) { return { el: el, canvas: el.querySelector('canvas'), stirred: false, drops: [] }; });

  // How loud a sound is over time, 0 to 1, thirty steps a second.
  function envelope(url) {
    return heard[url] || (heard[url] = fetch(url).then(function (r) { return r.blob(); }).then(decode).then(function (s) { return s && loudness(s, Math.ceil(s.duration * 30)); }).catch(function () { return null; }));
  }
  function sing(button) {
    if (reduced.matches) return;
    var mine = song = { button: button, levels: null };
    envelope(button.dataset.sound).then(function (levels) { mine.levels = levels; });
    wake();
  }
  function source(pool, now) {
    if (playing && song && song.button === playing && song.levels && pool.el.contains(playing)) {
      var levels = song.levels, at = player.currentTime;
      return { el: playing, level: function (ago) { return levels[Math.floor((at - ago) * 30)] || 0; } };
    }
    if (waits && pool.el === $('found')) return { el: $('query-media'), level: function (ago) {
      var t = (now - waits) / 1000 - ago;
      return t < 0 ? 0 : 0.6 * Math.pow(Math.max(0, Math.sin(t * Math.PI / 0.9)), 6);
    } };
    return null;
  }
  function paint(pool, now) {
    var box = pool.el.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), c = pool.canvas;
    if (!box.width || !box.height) return false;
    var w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    var g = c.getContext('2d'), far = Math.max(box.width, box.height) * 0.72;
    var spot = function (el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top, r: Math.min(r.width, r.height) / 2 }; };
    var ring = function (at, r, alpha, width) { g.globalAlpha = alpha; g.lineWidth = width; g.beginPath(); g.arc(at.x, at.y, r, 0, 7); g.stroke(); };
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, box.width, box.height);
    g.strokeStyle = getComputedStyle(pool.el).color;
    var mid = spot(pool.el === $('found') ? $('query-media') : $('drop'));
    for (var r = mid.r + STEP; r < far; r += STEP) ring(mid, r, 0.26 * (1 - r / far), 1);
    var from = [], sung = source(pool, now);
    if (sung) { var at = spot(sung.el); from.push({ x: at.x, y: at.y, r: at.r, el: sung.el, reach: far, push: 9, level: sung.level }); }
    pool.drops = pool.drops.filter(function (d) { return now - d.t < 1500; });
    pool.drops.forEach(function (d) {
      from.push({ x: d.x, y: d.y, r: 0, reach: d.reach, push: 16, level: function (ago) { return Math.exp(-Math.pow(((now - d.t) / 1000 - ago - 0.12) / 0.09, 2)) * d.size; } });
    });
    if (!from.length && !pool.stirred) return false;
    from.forEach(function (f) {
      for (r = f.r + 4; r < f.reach; r += FINE) {
        var loud = f.level((r - f.r) / SPEED);
        if (loud > 0.03) ring(f, r, 0.75 * loud * (1 - r / f.reach), 0.6 + 2.6 * loud);
      }
    });
    pool.el.querySelectorAll('.ear-float').forEach(function (el) {
      var x = 0, y = 0, p = from.length ? spot(el) : null;
      from.forEach(function (f) {
        if (f.el && el.contains(f.el)) return;
        var dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1;
        var push = f.push * f.level(Math.max(0, d - f.r) / SPEED) * Math.max(0, 1 - d / (f.reach * 1.4));
        x += dx / d * push; y += dy / d * push;
      });
      el.style.setProperty('--rock-x', Math.max(-16, Math.min(16, x)).toFixed(1) + 'px');
      el.style.setProperty('--rock-y', Math.max(-16, Math.min(16, y)).toFixed(1) + 'px');
    });
    pool.stirred = from.length > 0;
    return true;
  }
  // A hand in the water: a pointer that moves leaves small rings behind it, a press a large one.
  function touch(pool, e, size, reach) {
    var box = pool.el.getBoundingClientRect();
    pool.drops.push({ x: e.clientX - box.left, y: e.clientY - box.top, t: performance.now(), size: size, reach: reach });
    if (pool.drops.length > 10) pool.drops.shift();
    wake();
  }
  if (!reduced.matches) pools.forEach(function (pool) {
    var x = 0, y = 0;
    pool.el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || Math.hypot(e.clientX - x, e.clientY - y) < 60) return;
      x = e.clientX; y = e.clientY;
      touch(pool, e, 0.45, 210);
    });
    pool.el.addEventListener('pointerdown', function (e) { touch(pool, e, 1, 420); });
  });
  function wake() {
    if (awake || reduced.matches) return;
    awake = true;
    requestAnimationFrame(function flow(now) {
      follow();
      var moving = pools.map(function (pool) { return paint(pool, now); }).some(Boolean);
      if (moving || playing || waits) requestAnimationFrame(flow); else awake = false;
    });
  }
  var still = function () { pools.forEach(function (pool) { paint(pool, performance.now()); }); };
  if (window.ResizeObserver) { var sizes = new ResizeObserver(still); pools.forEach(function (pool) { sizes.observe(pool.el); }); }
  still();

  // ---------------------------------------------------------------- getting a file ready
  // What the service cannot read, the browser often can: pictures of other kinds (and very large
  // ones) go as JPEG, sounds of other kinds as the ten seconds the model listens to.
  function Trouble(text) { this.text = text; }
  function kindOf(file) {
    if (/^image\//.test(file.type) || /\.(jpe?g|png|webp|gif|avif|heic|heif|bmp)$/i.test(file.name || '')) return 'image';
    if (/^(audio|video)\//.test(file.type) || SENDS.audio.test(file.name || '') || /\.(flac|aac|aiff?|opus|mov)$/i.test(file.name || '')) return 'audio';
    return null;
  }
  function loadImage(url) {
    return new Promise(function (ok, no) {
      var img = new Image();
      img.onload = function () { ok(img); };
      img.onerror = function () { no(new Trouble('Your browser could not open that picture. Try a JPEG or PNG.')); };
      img.src = url;
    });
  }
  // An iPhone's own format, which most browsers cannot open: the service turns it into a JPEG.
  var HEIC = function (file) { return /^image\/hei[cf]/.test(file.type) || /\.hei[cf]$/i.test(file.name || ''); };
  async function openHeic(file, signal) {
    if (file.size > MAX_BYTES) throw new Trouble('That photo is too large. The limit is 20 MB.');
    var form = new FormData();
    form.append('file', file, 'photo.heic');
    var res = await fetch(ROOT + 'picture', { method: 'POST', body: form, signal: signal });
    if (!res.ok) throw new Trouble(res.status === 413 ? 'That photo is too large. The limit is 20 MB.' : 'EAR could not open that photo. Try a JPEG or PNG.');
    return new File([await res.blob()], 'photo.jpg', { type: 'image/jpeg' });
  }
  async function readyImage(file, url) {
    var img = await loadImage(url);
    var side = Math.max(img.naturalWidth, img.naturalHeight);
    if (SENDS.image.test(file.name) && side <= 1600 && file.size < MAX_BYTES) return file;
    var k = Math.min(1, 1200 / side), canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * k));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * k));
    var g = canvas.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(img, 0, 0, canvas.width, canvas.height);
    return new Promise(function (ok) { canvas.toBlob(function (b) { ok(new File([b], 'picture.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', 0.92); });
  }
  async function decode(file) {
    if (!window.OfflineAudioContext || file.size > MAX_DECODE) return null;
    // Offline: phones allow only a few live contexts, and a page of matches can decode five at once.
    try { return await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await file.arrayBuffer()); }
    catch (e) { return null; }
  }
  async function toWav(sound) {
    var rate = 16000, seconds = Math.min(LISTEN, sound.duration);
    var ctx = new OfflineAudioContext(1, Math.max(1, Math.ceil(seconds * rate)), rate);
    var node = ctx.createBufferSource();
    node.buffer = sound; node.connect(ctx.destination); node.start();
    var x = (await ctx.startRendering()).getChannelData(0);
    var v = new DataView(new ArrayBuffer(44 + x.length * 2));
    var text = function (at, s) { for (var i = 0; i < s.length; i++) v.setUint8(at + i, s.charCodeAt(i)); };
    text(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); text(8, 'WAVEfmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    text(36, 'data'); v.setUint32(40, x.length * 2, true);
    for (var i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
    return new File([v.buffer], 'sound.wav', { type: 'audio/wav' });
  }

  // ---------------------------------------------------------------- the waveform
  // From its start on the left to its end on the right; `at` of the way through it is bright, the rest waits.
  function bars(canvas, levels, total, at) {
    var g = canvas.getContext('2d'), w = canvas.width, h = canvas.height, step = w / total, thick = step * 0.5;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    g.strokeStyle = CREAM; g.lineCap = 'round'; g.lineWidth = thick;
    for (var i = 0; i < total; i++) {
      var on = i < levels.length, x = (i + 0.5) * step, tall = Math.max(0.1, (on ? levels[i] : 0) * h - thick) / 2;
      g.globalAlpha = on && (at === undefined || i / total < at) ? 1 : 0.4;
      g.beginPath(); g.moveTo(x, h / 2 - tall); g.lineTo(x, h / 2 + tall); g.stroke();
    }
  }
  /** The strip on a sound's button, drawn once its loudness is known, and again as it plays. */
  function strip(button, into, seconds) {
    var canvas = document.createElement('canvas'), levels = [], length = 0, clock = seconds;
    canvas.width = 480; canvas.height = 120; into.append(canvas);
    var time = function (s) { if (clock && s) clock.textContent = '0:' + ('0' + Math.min(59, Math.round(s))).slice(-2); };
    button.wave = function (at, now) { bars(canvas, levels, levels.length || 32, at); time(now === undefined ? length : Math.max(0.6, now)); };
    button.wave(1);
    return function (known, s) { levels = known; length = s; button.wave(1); };
  }
  function loudness(sound, n, most) {
    var x = sound.getChannelData(0); if (most) x = x.subarray(0, Math.floor(most * sound.sampleRate));
    var size = Math.max(1, Math.floor(x.length / n)), out = [], top = 0;
    for (var i = 0; i < n; i++) {
      var sum = 0;
      for (var j = i * size; j < Math.min(x.length, (i + 1) * size); j++) sum += x[j] * x[j];
      out.push(Math.sqrt(sum / size)); top = Math.max(top, out[i]);
    }
    return out.map(function (v) { return top ? Math.pow(v / top, 0.8) : 0; });
  }

  // ---------------------------------------------------------------- a search
  var last = null, search = 0, abort = null, slow = 0, queryUrl = null, found = null, tell = null;

  // `from` is {file, name, picture}; name and picture come with an example or a recording.
  async function ask(from) {
    var mine = ++search;
    if (abort) abort.abort();
    abort = new AbortController();
    last = from;
    if (!from.button || playing !== from.button) stop();
    clearTimeout(slow);
    document.querySelectorAll('.ear-try').forEach(function (b) { b.setAttribute('aria-current', String(b === from.button)); });

    var file = from.file, kind = kindOf(file);
    if (queryUrl) URL.revokeObjectURL(queryUrl);
    queryUrl = URL.createObjectURL(file);
    showQuery(kind, from);
    if (!kind) return fail(new Trouble('EAR takes pictures and sounds, and that file is neither.'));
    waiting(kind);
    try {
      var sound = null;
      if (kind === 'image') {
        if (HEIC(file) && !await loadImage(queryUrl).catch(function () { return null; })) {
          file = await openHeic(file, abort.signal);
          if (mine !== search) return;
          URL.revokeObjectURL(queryUrl);
          queryUrl = URL.createObjectURL(file);
          showQuery(kind, from);
        }
        file = await readyImage(file, queryUrl);
      }
      else {
        sound = await decode(file);
        if (mine !== search) return;
        if (sound && tell) tell(loudness(sound, 32), sound.duration);
        if (!SENDS.audio.test(file.name) || file.size > MAX_BYTES) {
          if (!sound) throw new Trouble('Your browser could not open that sound. Try an MP3 or WAV under 20 MB.');
          file = await toWav(sound);
        }
      }
      if (mine !== search) return;
      var form = new FormData();
      form.append('file', file, file.name);
      var res = await fetch(ROOT + 'query', { method: 'POST', body: form, signal: abort.signal });
      var data = await res.json().catch(function () { return null; });
      if (mine !== search) return;
      if (!res.ok || !data || data.error) throw new Trouble(reason(res.status, data, kind));
      show(data, { search: mine, example: from.button && from.button.dataset.name, media: async function () { return kind === 'audio' && sound && file.size > 1.5e6 ? toWav(sound) : file; } });
    } catch (e) {
      if (mine !== search || e.name === 'AbortError') return;
      fail(e instanceof Trouble ? e : new Trouble(navigator.onLine === false ? 'You seem to be offline.' : 'The search could not be reached. Try again in a minute.'));
    }
  }
  function reason(status, data, kind) {
    if (status === 413) return 'That file is too large. The limit is 20 MB.';
    if (status === 400) return kind === 'audio' ? 'EAR could not read that sound. Try an MP3 or WAV.' : 'EAR could not read that picture. Try a JPEG or PNG.';
    if (status === 503 && data && /waking/.test(data.error)) return 'The model is taking a while to wake up. Try again in a moment.';
    if (status >= 502 && status <= 504) return 'The search is offline right now. Try again later.';
    return 'The search went wrong. Try again in a minute.';
  }

  function showQuery(kind, from) {
    var media = $('query-media');
    media.textContent = '';
    media.hidden = !kind;
    $('query-title').textContent = from.name || (kind === 'image' ? 'Your picture' : kind ? 'Your sound' : 'Your file');
    $('dock-name').textContent = $('query-title').textContent;
    $('dock-own').disabled = kind !== 'audio';
    if (!kind) return;
    var picture = kind === 'image' ? queryUrl : null;
    media.style.setProperty('--ground', ground(from.button ? from.button.dataset.name : ''));
    $('dock-disc').style.backgroundColor = ground(from.button ? from.button.dataset.name : '');
    if (picture) {
      var img = document.createElement('img');
      img.src = picture; img.alt = kind === 'image' ? 'What you searched with' : '';
      img.onerror = function () { img.remove(); };   // a photo the browser cannot open, until the service has
      media.append(img);
      $('dock-disc').style.backgroundImage = 'url("' + picture + '")';
    } else {
      $('dock-disc').style.backgroundImage = '';
    }
    if (kind !== 'audio') return;
    var button = document.createElement('button');
    button.type = 'button'; button.className = 'ear-hear';
    button.append(icon());
    tell = strip(button, button);
    hears(button, queryUrl, 'the sound you searched with');
    media.append(button);
    if (from.button && playing === from.button) hand(button);   // an example has played since its tap
  }
  // The dock's button is the query's own, moved within reach.
  function dock() {
    var on = !!playing && playing.classList.contains('ear-hear');
    $('dock-own').classList.toggle('is-playing', on);
    if (!$('dock-own').disabled) $('dock-own').setAttribute('aria-label', (on ? 'Stop' : 'Play') + ' the sound you searched with');
    else $('dock-own').removeAttribute('aria-label');
  }
  $('dock-own').addEventListener('click', function () { var b = $('query-media').querySelector('.ear-hear'); if (b) toggle(b); });
  $('again').addEventListener('click', function () {
    if (found && found.shared) { location.href = ROOT; return; }
    stop();
    scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
    $('examples-title').focus({ preventScroll: true });
  });
  // Shown only once the query itself has left the screen.
  if (window.IntersectionObserver) new IntersectionObserver(function (seen) {
    $('dock').classList.toggle('is-up', !seen[seen.length - 1].isIntersecting);
  }).observe($('query-media')); else $('dock').classList.add('is-up');
  function icon() { return $('match').content.querySelector('.ear-play').cloneNode(true); }

  function open(title, note) {
    results.hidden = false;
    $('error').hidden = $('dock').hidden = $('share-open').hidden = true;
    $('found').hidden = $('found-note').hidden = false;
    $('cross-title').textContent = $('same-title').textContent = '';
    $('col-cross').textContent = ''; $('col-same').textContent = '';
    $('results-title').textContent = title;
    $('results-note').textContent = note;
  }
  // The title is the question being asked, which depends on what was given.
  function question(image) { return image ? 'What does the image sound like?' : 'What does the sound look like?'; }
  function waiting(kind) {
    var title = kind === 'image' ? 'Finding sounds to match' : 'Finding pictures to match';
    open(question(kind === 'image'), title + '.');
    results.classList.add('is-loading');
    results.setAttribute('aria-busy', 'true');
    waits = performance.now();
    wake();
    say(title);
    slow = setTimeout(function () {
      var text = 'Waking the model, about ten seconds.';
      $('results-note').textContent = text; say(text);
    }, 2500);
    results.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
  }
  function settle() {
    clearTimeout(slow);
    waits = 0;
    results.classList.remove('is-loading');
    results.removeAttribute('aria-busy');
  }
  function fail(trouble) {
    settle();
    open('That did not work', trouble.text);
    $('found').hidden = $('found-note').hidden = true;
    $('error').hidden = false;
    say(trouble.text);
    results.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
    $('results-title').focus({ preventScroll: true });
  }
  function show(data, given) {
    settle();
    var image = data.query_type === 'image';
    var cross = list(data.cross_modality), same = list(data.same_modality);
    open(!cross.length ? 'No matches' : question(image), !cross.length ? 'Nothing came back for this one. Try another picture or sound.' :
      image ? 'Press a sound to hear it.' : 'Press a picture to hear its recording.');
    found = { search: given.search, kind: data.query_type, url: queryUrl, cross: cross, same: same, pick: given.pick || 0, example: given.example, shared: given.shared, media: given.media, root: ROOT, ground: ground, loudness: loudness };
    draw($('col-cross'), cross);
    draw($('col-same'), same);
    $('found').hidden = $('found-note').hidden = !cross.length && !same.length;
    $('dock').hidden = $('found').hidden;
    $('share-open').hidden = !cross.length || !window.earShare;
    dock();
    $('cross-title').textContent = image ? 'Sounds' : 'Pictures';
    $('same-title').textContent = image ? 'Similar pictures' : 'Similar sounds';
    say('Found ' + cross.length + (image ? ' sounds and ' : ' pictures and ') + same.length + (image ? ' pictures.' : ' sounds.'));
    $('results-title').focus({ preventScroll: true });
  }

  function list(items) { return (items || []).filter(function (m) { return !/My(%20| )Everything\.jpg/.test(m.url); }); }
  // A recording's sound is audio/<label>/<id>.wav and its frames are frames/<label>/<id>/0000n.jpg, so a picture
  // that matched can be heard too.
  function pair(match) {
    var m = match.type === 'audio' ? /^(.*)\/audio\/(.+)\.wav$/.exec(match.url) : /^(.*)\/frames\/(.+)\/[^/]+$/.exec(match.url);
    return {
      sound: match.type === 'audio' ? match.url : m && m[1] + '/audio/' + m[2] + '.wav'
    };
  }
  // A sound is shown as a sound: its waveform, its length and a play button, on its instrument's colour. The service
  // knows the waveform; without it the file itself is read.
  async function waveform(button, url) {
    var time = document.createElement('span');
    time.className = 'ear-time'; time.setAttribute('aria-hidden', 'true');
    var into = strip(button, button, time);
    button.append(time);
    try {
      var r = await fetch(url.replace(/^.*\/data\/audio\//, ROOT + 'wave/'));
      if (!r.ok) throw new Error(r.status);
      var known = await r.json();
      into(known.levels.map(function (v) { return v / 100; }), known.seconds);
    } catch (e) {
      var sounded = await fetch(url).then(function (r) { return r.ok ? r.blob().then(decode) : null; }).catch(function () { return null; });
      if (sounded) into(loudness(sounded, 48), sounded.duration);
    }
  }
  function draw(into, items) {
    items.forEach(function (match, i) {
      var tile = $('match').content.firstElementChild.cloneNode(true);
      var button = tile.querySelector('button'), img = tile.querySelector('img'), text = tile.querySelectorAll('p span');
      var name = String(match.label).replace(/_/g, ' '), both = pair(match);
      tile.style.setProperty('--n', i);
      img.onload = function () { tile.style.setProperty('--ratio', img.naturalWidth / img.naturalHeight); };   // whole, in its own shape
      tile.classList.add('ear-match--' + (match.type === 'audio' ? 'audio' : 'image'));
      if (match.type === 'audio') {
        img.remove();
        button.style.setProperty('--ground', ground(match.label));
        waveform(button, match.url);
      } else { img.onerror = function () { img.remove(); }; img.src = match.url; }
      if (match.type === 'image') img.alt = name;
      text[0].textContent = name;
      text[1].textContent = Number(match.score).toFixed(2);
      text[1].title = 'How close a match it is';
      if (both.sound) hears(button, both.sound, name + ', match ' + (i + 1)); else button.disabled = true;
      if (into === $('col-cross')) button.addEventListener('click', function () { if (found) found.pick = i; });   // the one heard last is the one to share
      into.append(tile);
    });
  }
  $('retry').addEventListener('click', function () { if (last) ask(last); });

  // ---------------------------------------------------------------- examples, files, drops, pastes
  document.querySelectorAll('.ear-try').forEach(function (button) {
    button.dataset.label = button.getAttribute('aria-label');
    if (button.dataset.kind === 'audio') button.dataset.sound = button.dataset.src;
    button.addEventListener('click', async function () {
      var d = button.dataset, title = d.name.charAt(0).toUpperCase() + d.name.slice(1);
      if (d.sound) start(button); else stop();   // at once: iOS plays only what the tap itself starts
      var mine = ++search;   // the last one tapped wins, however fast each loads
      try {
        var res = await fetch(d.src);
        if (!res.ok) throw new Error(res.status);
        var blob = await res.blob();
        if (mine !== search) return;
        ask({ file: new File([blob], d.src.split('/').pop().split('?')[0], { type: blob.type }), name: title, button: button });
      } catch (e) {
        if (mine !== search) return;
        stop();
        fail(new Trouble('That example would not load. Check your connection and tap it again.'));
        $('error').hidden = true;   // tapping it again is the retry
      }
    });
  });
  $('share-open').addEventListener('click', function () { stop(); if (found && window.earShare) window.earShare(found); });
  // A shared link's page has its result with it; a link to an example searches with it again.
  (function () {
    var told = document.querySelector('.ear').dataset.shared, ex = /[?&]try=([a-z]+)/.exec(location.search);
    if (told) {
      told = JSON.parse(told);
      queryUrl = location.pathname + '/media';
      showQuery(told.query_type, { name: told.query_type === 'image' ? 'The picture' : 'The sound' });
      if (tell) fetch(queryUrl).then(function (r) { return r.blob(); }).then(decode).then(function (s) { if (s) tell(loudness(s, 32), s.duration); }).catch(function () {});
      show({ query_type: told.query_type, cross_modality: told.cross, same_modality: told.same }, { search: 0, shared: true, pick: told.pick });
    } else if (ex) {
      var b = document.querySelector('.ear-try[data-name="' + ex[1] + '"]');
      if (b) b.click();
    }
  }());
  $('fileInput').addEventListener('change', function (e) {
    if (e.target.files[0]) ask({ file: e.target.files[0] });
    e.target.value = '';   // the same file can be chosen again
  });
  $('photoInput').addEventListener('change', function (e) {
    if (e.target.files[0]) ask({ file: e.target.files[0], name: 'Your photo' });
    e.target.value = '';
  });
  var drop = $('drop'), over = 0;
  var hasFile = function (e) { return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') >= 0; };
  addEventListener('dragenter', function (e) { if (hasFile(e)) { over++; drop.classList.add('is-over'); } });
  addEventListener('dragleave', function (e) { if (hasFile(e) && --over <= 0) { over = 0; drop.classList.remove('is-over'); } });
  addEventListener('dragover', function (e) { if (hasFile(e)) e.preventDefault(); });
  addEventListener('drop', function (e) {   // anywhere on the page: a near miss must not open the file instead
    if (!hasFile(e)) return;
    e.preventDefault();
    over = 0; drop.classList.remove('is-over');
    if (e.dataTransfer.files[0]) ask({ file: e.dataTransfer.files[0] });
  });
  addEventListener('paste', function (e) { var f = e.clipboardData && e.clipboardData.files[0]; if (f) ask({ file: f }); });

  // ---------------------------------------------------------------- the camera and the microphone
  var stream = null, session = 0;
  function quiet() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
  // Nothing to record or photograph: the dialog says why and can only be closed.
  function halt(dialog, message, text) {
    dialog.classList.add('is-blocked');
    message.textContent = text;
    dialog.querySelector('[data-close]').textContent = 'Close';
  }
  function blocked(e, thing) {
    if (e.name === 'NotAllowedError' || e.name === 'SecurityError') return 'Your browser is blocking the ' + thing + '. Allow it in the site settings, or choose a file instead.';
    if (e.name === 'NotFoundError' || e.name === 'OverconstrainedError') return 'No ' + thing + ' found on this device.';
    if (e.name === 'NotReadableError') return 'Another app is using the ' + thing + '.';
    return 'This browser cannot use the ' + thing + '. You can choose a file instead.';
  }
  async function begin(dialog, message, wants, thing) {
    var mine = ++session;
    stop();
    dialog.classList.remove('is-blocked');
    dialog.querySelector('[data-close]').textContent = 'Cancel';
    dialog.querySelector('.ear-btn--main').disabled = true;
    message.textContent = 'Waiting for permission to use the ' + thing + '.';
    dialog.showModal();
    try {
      if (!navigator.mediaDevices) throw new Error('unsupported');
      var got = await navigator.mediaDevices.getUserMedia(wants);
      if (mine !== session) { got.getTracks().forEach(function (t) { t.stop(); }); return false; }   // closed meanwhile
      stream = got;
      dialog.querySelector('.ear-btn--main').disabled = false;
      dialog.querySelector('.ear-btn--main').focus();
      return true;
    } catch (e) {
      if (mine === session) halt(dialog, message, blocked(e, thing));
      return false;
    }
  }
  document.querySelectorAll('.ear-dialog').forEach(function (dialog) {
    dialog.addEventListener('close', function () { session++; endRecording(true); quiet(); });
    dialog.querySelector('[data-close]').addEventListener('click', function () { dialog.close(); });
  });

  $('openCamera').addEventListener('click', async function () {
    var video = $('camera-stream');
    // A phone's own camera focuses, zooms and turns around, and needs no permission.
    if (matchMedia('(pointer: coarse)').matches && 'capture' in $('photoInput')) { stop(); $('photoInput').click(); return; }
    if (!await begin($('camera'), $('camera-msg'), { video: { facingMode: 'environment' } }, 'camera')) return;
    $('camera-msg').textContent = '';
    video.srcObject = stream;
  });
  $('capture').addEventListener('click', function () {
    var video = $('camera-stream'), canvas = document.createElement('canvas');
    if (!stream || !video.videoWidth) return;   // no frame yet
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob(function (blob) {
      $('camera').close();
      ask({ file: new File([blob], 'webcam_capture.jpg', { type: 'image/jpeg' }), name: 'Your photo' });
    }, 'image/jpeg', 0.92);
  });

  // Recording: the circle of bars fills once in the ten seconds the model hears, each as tall as
  // the sound was loud, and then the search starts by itself.
  var BARS = 60, take = null;
  $('openMic').addEventListener('click', async function () {
    $('mic-time').textContent = '';
    bars($('level'), [], BARS);
    // Made in the tap: iOS leaves a context made after the permission question suspended, and it hears nothing.
    var ctx = AudioCtx ? new AudioCtx() : null, shut = function () { if (ctx) ctx.close(); };
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(function () {});
    // Speech clean-up would strip the music out.
    if (!await begin($('mic'), $('mic-msg'), { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } }, 'microphone')) { shut(); return; }
    var type = window.MediaRecorder && ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/mp4;codecs=mp4a.40.2'].find(function (t) { return MediaRecorder.isTypeSupported(t); });
    if (!type) { halt($('mic'), $('mic-msg'), 'This browser cannot record sound. You can choose a file instead.'); quiet(); shut(); return; }
    var mine = take = { recorder: new MediaRecorder(stream, { mimeType: type }), chunks: [], levels: [], loudest: 0, dropped: false, timer: 0, ctx: ctx };
    mine.recorder.ondataavailable = function (e) { if (e.data.size) mine.chunks.push(e.data); };
    mine.recorder.onstop = function () {
      if (mine.dropped) return;
      var file = new File([new Blob(mine.chunks, { type: type })], type.indexOf('mp4') > 0 ? 'mic_rec.mp4' : 'mic_rec.webm', { type: type.split(';')[0] });
      $('mic').close();
      ask({ file: file, name: 'Your recording' });
    };
    var began = performance.now(), analyser = null, wave = new Uint8Array(1024);
    if (ctx) {
      analyser = mine.ctx.createAnalyser(); analyser.fftSize = 1024;
      mine.ctx.createMediaStreamSource(stream).connect(analyser);
    }
    mine.recorder.start();
    $('mic-msg').textContent = 'Recording';
    mine.timer = setInterval(function () {
      var t = (performance.now() - began) / 1000, level = 0;
      if (analyser) {
        analyser.getByteTimeDomainData(wave);
        for (var i = 0, sum = 0; i < wave.length; i++) sum += Math.pow((wave[i] - 128) / 128, 2);
        level = Math.min(1, Math.sqrt(sum / wave.length) * 4);
      }
      mine.loudest = Math.max(mine.loudest, level);
      var at = Math.min(BARS - 1, Math.floor(t / LISTEN * BARS));
      while (mine.levels.length <= at) mine.levels.push(level);
      mine.levels[at] = Math.max(mine.levels[at], level);
      bars($('level'), mine.levels, BARS);
      $('mic-time').textContent = Math.min(LISTEN, Math.floor(t)) + ' of ' + LISTEN + ' seconds';
      var hint = analyser && ctx.state === 'running' && t > 2 && mine.loudest < 0.04 ? 'It is very quiet. Is the microphone on?' : 'Recording';
      if ($('mic-msg').textContent !== hint) $('mic-msg').textContent = hint;
      if (t >= LISTEN) endRecording(false);
    }, 50);
  });
  function endRecording(drop) {
    var t = take;
    if (!t) return;
    take = null;
    t.dropped = drop;
    clearInterval(t.timer);
    if (t.ctx) t.ctx.close();
    if (t.recorder.state !== 'inactive') t.recorder.stop();
  }
  $('stop').addEventListener('click', function () { endRecording(false); });
})();
