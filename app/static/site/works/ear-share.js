// EAR's results to keep or pass on (opened by ear.js, `Share`): a card with the picture, the sound's waveform and what
// EAR heard or saw, saved as a video with the sound in it or as a picture, or put behind a link.
// The video is recorded here, in the browser, while the card plays: no server sees it. A link does store the picture
// or sound (projects/ear/ear_shares.py), so nothing is sent until "Copy link" is pressed.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var CREAM = '#fff3dc', TALL = [1080, 1440], WIDE = [1200, 630], LONGEST = 10, BARS = 54;
  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  var dialog = $('share'), canvas = $('card'), say = function (t) { $('share-msg').textContent = t; };
  var phone = matchMedia('(pointer: coarse)'), now = null, run = 0, film = null, link = null, live = null;

  function cover(g, img, x, y, w, h, round) {
    var iw = img.naturalWidth, ih = img.naturalHeight, k = Math.max(w / iw, h / ih);
    g.save();
    g.beginPath(); if (round && g.roundRect) g.roundRect(x, y, w, h, round); else g.rect(x, y, w, h); g.clip();
    // Faces and instruments sit above the middle more often than below it.
    g.drawImage(img, x + (w - iw * k) / 2, y + (h - ih * k) * 0.4, iw * k, ih * k);
    g.restore();
  }
  function strip(g, levels, x, y, w, h, at) {
    var step = w / levels.length, thick = step * 0.5;
    g.strokeStyle = CREAM; g.lineCap = 'round'; g.lineWidth = thick;
    levels.forEach(function (v, i) {
      var tall = Math.max(0.1, h * v - thick) / 2, cx = x + (i + 0.5) * step;
      g.globalAlpha = i / levels.length <= at ? 1 : 0.38;
      g.beginPath(); g.moveTo(cx, y - tall); g.lineTo(cx, y + tall); g.stroke();
    });
    g.globalAlpha = 1;
  }
  /** The card, `at` of the way through its sound. */
  function draw(g, w, h, card, at) {
    var tall = h > w, face = getComputedStyle(document.body).fontFamily, pad = tall ? 72 : 64, side = tall ? w - 2 * pad : h, left = tall ? pad : side + pad, room = w - left - pad;
    var text = function (t, size, x, y, align, alpha, weight) {
      g.textAlign = align; g.globalAlpha = alpha || 1; g.fillStyle = CREAM;
      do { g.font = (weight || 400) + ' ' + size + 'px ' + face; size -= 2; } while (g.measureText(t).width > room && size > 20);
      g.fillText(t, x, y); g.globalAlpha = 1;
    };
    g.fillStyle = card.ground; g.fillRect(0, 0, w, h);
    if (tall) cover(g, card.img, pad, pad, side, side, 36); else cover(g, card.img, 0, 0, side, side);
    strip(g, card.levels, left, tall ? side + pad + 104 : h - 190, room, tall ? 120 : 130, at);
    text(card.asks, tall ? 34 : 32, left, tall ? 1258 : 128, 'left', 0.8);
    text(card.name, tall ? 84 : 76, left, tall ? 1346 : 212, 'left', 1, 500);
    if (tall) { text('EAR', 34, w - pad, 1300, 'right', 1, 500); text('jeremyzay.com/ear', 28, w - pad, 1342, 'right', 0.8); }
    else text('EAR · jeremyzay.com/ear', 26, left, h - 56, 'left', 0.8);
  }

  /** What the chosen match makes: its picture, its sound and the words between them. */
  async function make(found) {
    var match = found.cross[found.pick], image = found.kind === 'image', name = match.label.replace(/_/g, ' ');
    var get = function (url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }); };
    var got = await Promise.all([image ? found.url : match.url, image ? match.url : found.url].map(get));
    var img = new Image(); img.src = URL.createObjectURL(got[0]);
    await img.decode();
    var sound = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await got[1].arrayBuffer());
    return { img: img, sound: sound, seconds: Math.min(LONGEST, sound.duration), levels: found.loudness(sound, BARS, LONGEST), ground: found.ground(match.label),
      asks: image ? 'sounds like' : 'looks like', name: name.charAt(0).toUpperCase() + name.slice(1) };
  }
  function kind() {
    if (!window.MediaRecorder || !AudioCtx || !canvas.captureStream) return null;
    return ['video/mp4;codecs=avc1.42E028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(function (t) { return MediaRecorder.isTypeSupported(t); }) || null;
  }
  function halt() {
    run++;
    if (!live) return;
    try { live.node.stop(); } catch (e) { /* not begun */ }
    if (live.recorder && live.recorder.state !== 'inactive') live.recorder.stop();
    live.ctx.close(); live = null;
  }
  /** Plays the card once, aloud, and records it as it goes. */
  function play(card, ctx) {
    var mine = run, g = canvas.getContext('2d'), type = kind(), node = ctx.createBufferSource(), gain = ctx.createGain(), chunks = [], recorder = null;
    node.buffer = card.sound; node.connect(gain); gain.connect(ctx.destination);
    if (type) {
      var into = ctx.createMediaStreamDestination(); gain.connect(into);
      var stream = canvas.captureStream(30); stream.addTrack(into.stream.getAudioTracks()[0]);
      recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 5e6, audioBitsPerSecond: 128e3 });
      recorder.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = function () {
        if (mine !== run) return;
        film = new File(chunks, file('.' + (type.indexOf('mp4') > 0 ? 'mp4' : 'webm')), { type: type.split(';')[0] });
        $('save-film').disabled = false; say('Your video is ready.');
      };
      recorder.start();
    }
    live = { ctx: ctx, node: node, recorder: recorder };
    var began = ctx.currentTime + 0.05, end = began + card.seconds;
    gain.gain.setValueAtTime(1, Math.max(began, end - 0.4)); gain.gain.linearRampToValueAtTime(0, end);
    node.start(began, 0, card.seconds);
    if (type) say('Making the video as it plays.'); else say('This browser cannot make the video. You can still save a picture or copy a link.');
    (function step() {
      if (mine !== run) return;
      var at = Math.max(0, ctx.currentTime - began) / card.seconds;
      draw(g, TALL[0], TALL[1], card, at);
      if (at < 1) return requestAnimationFrame(step);
      if (recorder && recorder.state !== 'inactive') recorder.stop();
      setTimeout(function () { if (mine === run && live) { live.ctx.close(); live = null; } }, 300);
    }());
  }
  function file(end) { return 'ear-' + now.card.name.toLowerCase().replace(/[^a-z]+/g, '-') + end; }

  async function begin(ctx) {
    halt();
    var mine = run;
    film = null; now.card = null;
    ['save-film', 'save-still', 'copy-link'].forEach(function (id) { $(id).disabled = true; });
    say('Getting the sound.');
    try { var card = await make(now); } catch (e) { ctx.close(); if (mine === run) say('That match would not load. Try another one.'); return; }
    if (mine !== run) { ctx.close(); return; }
    now.card = card;
    canvas.setAttribute('aria-label', 'A picture that ' + card.asks + ' ' + card.name);
    $('save-still').disabled = $('copy-link').disabled = false;
    draw(canvas.getContext('2d'), TALL[0], TALL[1], card, 0);
    play(card, ctx);
  }
  // In the tap itself: a context made later starts silent on an iPhone.
  function context() { var ctx = new AudioCtx(); if (ctx.state === 'suspended') ctx.resume().catch(function () {}); return ctx; }

  /** To the share sheet on a phone, where "Save Video" puts it among the photos; a download elsewhere. */
  async function hand(f) {
    if (phone.matches && navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(f); a.download = f.name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }
  function jpeg(size, at) {
    var c = document.createElement('canvas'); c.width = size[0]; c.height = size[1];
    draw(c.getContext('2d'), size[0], size[1], now.card, at);
    return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.92); });
  }
  $('save-film').addEventListener('click', function () { if (film) hand(film); });
  $('save-still').addEventListener('click', async function () { hand(new File([await jpeg(TALL, 1)], file('.jpg'), { type: 'image/jpeg' })); });
  $('other').addEventListener('click', function () { now.pick = (now.pick + 1) % now.cross.length; unlink(); begin(context()); });

  function unlink() { link = null; $('link').hidden = true; }
  async function address() {
    if (now.example) return location.origin + now.root + '?try=' + now.example;   // nothing to store: the link searches again
    if (now.shared) return location.origin + location.pathname;
    var form = new FormData(), sent = await now.media();
    form.append('file', sent, sent.name);
    form.append('card', await jpeg(WIDE, 1), 'card.jpg');
    form.append('result', JSON.stringify({ query_type: now.kind, cross: now.cross, same: now.same, pick: now.pick }));
    var res = await fetch(now.root + 'share', { method: 'POST', body: form }), told = await res.json().catch(function () { return null; });
    if (!res.ok || !told || !told.id) throw new Error(told && told.error || 'The link could not be made. Try again in a minute.');
    link = { id: told.id, key: told.key };
    return location.origin + now.root + 's/' + told.id;
  }
  $('copy-link').addEventListener('click', async function () {
    var button = this; button.disabled = true;
    try {
      var copied = false;
      if ($('link').hidden) {
        say('Making the link.');
        var made = address();
        // Promised to the clipboard within the tap: an iPhone refuses one that comes after the wait.
        if (navigator.clipboard && window.ClipboardItem) {
          try { copied = navigator.clipboard.write([new ClipboardItem({ 'text/plain': made.then(function (u) { return new Blob([u], { type: 'text/plain' }); }) })]).then(function () { return true; }, function () { return false; }); } catch (e) { /* by hand, below */ }
        }
        $('link-url').value = await made;
        $('link').hidden = false;
        $('unlink').hidden = !link;
        $('link-note').textContent = link ? 'Anyone with this link can see your ' + (now.kind === 'image' ? 'picture' : 'sound') + ' and its matches.' : 'Anyone with this link can see these matches.';
      }
      if (await copied) say('Link copied.');
      else try { await navigator.clipboard.writeText($('link-url').value); say('Link copied.'); } catch (e) { $('link-url').focus(); $('link-url').select(); say('Here is the link.'); }
    } catch (e) { say(e instanceof TypeError ? 'The link could not be made. Check your connection.' : e.message); }
    button.disabled = false;
  });
  $('unlink').addEventListener('click', async function () {
    var form = new FormData(); form.append('key', link.key); this.disabled = true;
    var res = await fetch(now.root + 's/' + link.id + '/delete', { method: 'POST', body: form }).catch(function () { return null; });
    this.disabled = false;
    if (res && res.ok) { unlink(); say('Link deleted.'); } else say('The link could not be deleted. Try again in a minute.');
  });
  dialog.addEventListener('close', halt);
  document.addEventListener('visibilitychange', function () {   // a hidden page draws nothing, so its video would stand still
    if (document.hidden && live) { halt(); say('The video stopped when you left the page. Press "Play again" to make it.'); }
  });
  $('again-film').addEventListener('click', function () { if (now) begin(context()); });

  window.earShare = function (found) {
    if (!now || now.search !== found.search) unlink();
    now = found;
    $('other').hidden = found.cross.length < 2;
    $('share-note').hidden = !!(found.example || found.shared);
    $('share-note').textContent = 'A link keeps your ' + (found.kind === 'image' ? 'picture' : 'sound') + ' on this site for 90 days. Saving sends it nowhere.';
    dialog.showModal();
    begin(context());
  };
})();
