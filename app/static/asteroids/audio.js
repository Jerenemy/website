// Sound: the original's seven recordings, each with synthesized weight under it (a sub drop, a
// noise tail), placed left to right where it happens, through a little shared reverb. Browsers
// only let sound start after a key or a click, so nothing is made until unlock().
const FILES = { fire: 'fire', bangLarge: 'bangLarge', bangMedium: 'bangMedium', bangSmall: 'bangSmall', thrust: 'thrust1', beat1: 'beat1', beat2: 'beat2' };

export function createAudio(muted) {
  let ctx = null, out, room, hush, noise, engine, drone;
  const clips = {};
  const raw = Object.entries(FILES).map(([k, f]) => [k, fetch(new URL(`sounds/${f}.wav`, import.meta.url)).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)]);

  function unlock() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    out = ctx.createGain(); out.gain.value = muted ? 0 : 0.8;
    hush = ctx.createBiquadFilter(); hush.type = 'lowpass'; hush.frequency.value = 20000;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -14; limit.ratio.value = 6; limit.attack.value = 0.002; limit.release.value = 0.18;
    out.connect(hush); hush.connect(limit); limit.connect(ctx.destination);

    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const tail = ctx.createBuffer(2, ctx.sampleRate * 1.8, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const t = tail.getChannelData(c);
      for (let i = 0; i < t.length; i++) t[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / t.length, 3.2);
    }
    const reverb = ctx.createConvolver(); reverb.buffer = tail;
    room = ctx.createGain(); room.gain.value = 0.32; room.connect(reverb); reverb.connect(out);

    // The engine and the deep-space drone run all the time; only their loudness changes.
    engine = loop(180, 0); drone = [];
    const deep = ctx.createGain(); deep.gain.value = 0.05; deep.connect(out);
    for (const [f, detune] of [[41.2, -4], [41.2, 5], [61.8, 0]]) {
      const o = ctx.createOscillator(), lp = ctx.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = detune; lp.type = 'lowpass'; lp.frequency.value = 150;
      o.connect(lp); lp.connect(deep); o.start(); drone.push(lp);
    }
    for (const [k, bytes] of raw) bytes.then(b => b && ctx.decodeAudioData(b)).then(b => { if (b) clips[k] = b; }).catch(() => {});
  }

  function loop(freq, gain) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = 3; g.gain.value = gain;
    s.connect(f); f.connect(g); g.connect(out); s.start();
    return { f, g };
  }
  function place(pan, wet) {
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
    if (p.pan) p.pan.value = Math.max(-0.8, Math.min(0.8, pan));
    p.connect(out); if (wet) p.connect(room);
    return p;
  }
  function clip(name, { gain = 1, rate = 1, pan = 0, wet = true } = {}) {
    if (!clips[name]) return;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = clips[name]; s.playbackRate.value = rate; g.gain.value = gain;
    s.connect(g); g.connect(place(pan, wet)); s.start();
  }
  function tone(type, from, to, length, gain, { pan = 0, wait = 0, wet = false } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + wait;
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + length);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g); g.connect(place(pan, wet)); o.start(t); o.stop(t + length + 0.02);
  }
  function hiss(freq, length, gain, pan) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    s.buffer = noise; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(60, t + length);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    s.connect(f); f.connect(g); g.connect(place(pan, true)); s.start(t, Math.random()); s.stop(t + length);
  }
  const live = f => (...a) => { if (ctx && ctx.state === 'running') f(...a); };
  const vary = () => 0.94 + Math.random() * 0.12;

  return {
    unlock,
    wake() { if (ctx) ctx.resume().catch(() => {}); },
    suspend() { if (ctx) ctx.suspend().catch(() => {}); },
    get muted() { return muted; },
    setMuted(m) { muted = m; if (ctx) out.gain.setTargetAtTime(m ? 0 : 0.8, ctx.currentTime, 0.02); },
    // 0 is clear, 1 is under water: pausing and dying close the filter.
    muffle: live(k => hush.frequency.setTargetAtTime(20000 * Math.pow(0.018, k), ctx.currentTime, 0.08)),
    engine: live((on, speed) => {
      engine.g.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, on ? 0.03 : 0.09);
      engine.f.frequency.setTargetAtTime(170 + speed * 26, ctx.currentTime, 0.1);
    }),
    tension: live(k => { for (const f of drone) f.frequency.setTargetAtTime(130 + k * 420, ctx.currentTime, 0.5); }),
    thrust: live(pan => clip('thrust', { gain: 0.35, rate: vary(), pan, wet: false })),
    fire: live(pan => { clip('fire', { gain: 0.38, rate: vary(), pan }); tone('square', 880, 160, 0.09, 0.05, { pan }); }),
    enemyFire: live(pan => tone('sawtooth', 520, 90, 0.22, 0.1, { pan, wet: true })),
    // k: how big the rock was, 0 to 1. A chain of hits climbs a pentatonic scale.
    rock: live((pan, k, chain) => {
      clip(k > 0.45 ? 'bangLarge' : k > 0.2 ? 'bangMedium' : 'bangSmall', { gain: 0.6 + k * 0.4, rate: vary(), pan });
      tone('sine', 150 - k * 60, 30, 0.22 + k * 0.4, 0.45 + k * 0.4, { pan });
      hiss(1400 + k * 1800, 0.25 + k * 0.7, 0.16 + k * 0.2, pan);
      if (chain > 1) {
        const n = Math.min(chain, 20) - 2, f = 330 * Math.pow(2, ([0, 2, 4, 7, 9][n % 5] + 12 * Math.floor(n / 5)) / 12);
        tone('triangle', f, f * 0.995, 0.3, 0.1, { pan, wet: true });
      }
    }),
    enemy: live((small, pan) => { for (let i = 0; i < 4; i++) tone('square', small ? 640 : 330, small ? 860 : 440, 0.1, 0.035, { pan, wait: i * 0.12, wet: true }); }),
    enemyHit: live(pan => { clip('bangSmall', { gain: 1, rate: vary(), pan }); tone('sawtooth', 900, 50, 0.5, 0.16, { pan, wet: true }); tone('sine', 120, 28, 0.6, 0.7, { pan }); }),
    death: live(pan => {
      clip('bangMedium', { gain: 1.1, rate: 0.8, pan }); clip('bangLarge', { gain: 1, rate: 0.55, pan });
      tone('sine', 110, 20, 1.5, 0.95); hiss(5000, 1.7, 0.4, pan);
    }),
    beat: live((n, k) => { clip(n ? 'beat2' : 'beat1', { gain: 0.8 + k * 0.4, wet: false }); tone('sine', n ? 58 : 66, 34, 0.18, 0.4 + k * 0.25); }),
    level: live(() => { [0, 7, 12, 16].forEach((n, i) => tone('triangle', 220 * 2 ** (n / 12), 220 * 2 ** (n / 12), 0.6, 0.1, { wait: i * 0.09, wet: true })); }),
    mult: live(m => { [0, 4, 7].forEach((n, i) => tone('square', 440 * 2 ** ((n + m * 2) / 12), 440 * 2 ** ((n + m * 2) / 12), 0.12, 0.05, { wait: i * 0.05, wet: true })); }),
    life: live(() => { for (let i = 0; i < 6; i++) tone('square', i % 2 ? 1320 : 990, i % 2 ? 1320 : 990, 0.1, 0.06, { wait: i * 0.09, wet: true }); }),
    start: live(() => { tone('sawtooth', 60, 420, 0.7, 0.14, { wet: true }); hiss(3000, 0.9, 0.2, 0); }),
    key: live(() => tone('square', 660, 660, 0.05, 0.05)),
  };
}
