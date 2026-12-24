// The Minecraft sky's clock: the visitor's own time of day, the season where they are, and weather to suit it.
// Nothing is asked for or sent: the clock and the time zone are the browser's, and the weather is drawn by lot, by
// season, the same for everyone in a zone for three hours at a time. A browser that hides its zone gets New York's.
// Runs in the head, before first paint, so that no page flashes a noon sky at midnight. It sets the homepage's
// colours (--world-*), kept readable on whatever the sky is; scene.js draws the sky from window.__sky.
// To look at another hour: ?sky=21.5 or ?sky=8,snow (clear, cloud, rain, snow).
(function () {
  const SOUTH = /^(Australia|Antarctica)\/|^Pacific\/(Auckland|Chatham)|^America\/(Argentina|Buenos_Aires|Sao_Paulo|Santiago|Montevideo|Asuncion|Punta_Arenas)|^Africa\/(Johannesburg|Maputo|Harare|Windhoek|Gaborone|Maseru|Mbabane)/;
  const TROPIC = /^Asia\/(Singapore|Kolkata|Calcutta|Bangkok|Jakarta|Manila|Kuala_Lumpur|Ho_Chi_Minh|Saigon|Colombo|Dhaka|Dubai|Muscat|Riyadh|Qatar|Yangon|Hong_Kong|Taipei|Makassar)|^Africa\/(Lagos|Nairobi|Accra|Abidjan|Addis_Ababa|Dakar|Kampala|Kinshasa|Luanda|Khartoum|Dar_es_Salaam)|^America\/(Bogota|Lima|Caracas|Panama|Puerto_Rico|Guatemala|Costa_Rica|Managua|El_Salvador|Tegucigalpa|Jamaica|Santo_Domingo|Havana|Guayaquil|La_Paz|Manaus|Fortaleza|Recife|Bahia|Cancun)|^Pacific\/(Honolulu|Guam|Fiji)|^Australia\/Darwin/;
  // Where a winter's snow is rain.
  const MILD = /^America\/(Los_Angeles|Phoenix|Tijuana|Mexico_City)|^Europe\/(Lisbon|Madrid|Athens|Rome|Malta)|^Africa\/|^Atlantic\//;
  // Chances of clear, cloud, rain and snow, by season: New York's, near enough.
  const ODDS = { winter: [50, 25, 8, 17], spring: [46, 25, 29, 0], summer: [62, 20, 18, 0], autumn: [52, 26, 22, 0] };
  const KINDS = ['clear', 'cloud', 'rain', 'snow'], RAD = Math.PI / 180;
  const clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const css = (c) => '#' + c.map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('');
  const linear = (c) => c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const light = (c) => linear(c).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const [x, y] = [light(a), light(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

  /** The visitor's date and hour, and how far north they are taken to be. */
  function here(date) {
    let zone = '';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* none told */ }
    let at = date;
    if (!zone || /^(Etc\/|UTC|GMT)/.test(zone)) {
      zone = 'America/New_York';
      try { at = new Date(date.toLocaleString('en-US', { timeZone: zone })); } catch (e) { /* its own clock, then */ }
    }
    const year = at.getFullYear(), usual = Math.max(new Date(year, 0, 1).getTimezoneOffset(), new Date(year, 6, 1).getTimezoneOffset());
    return {
      zone, hour: at.getHours() + at.getMinutes() / 60, day: Math.floor((Date.UTC(year, at.getMonth(), at.getDate()) - Date.UTC(year, 0, 0)) / 864e5), year,
      noon: at === date && at.getTimezoneOffset() < usual ? 13 : 12, north: TROPIC.test(zone) ? 10 : SOUTH.test(zone) ? -34 : 40.7,
    };
  }
  /** A number 0..1 from a text, always the same one. */
  function lot(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // The sky by the sun's height in degrees: its top, its foot, and what the blocks are lit by. Between the last of the
  // day and the first of the dusk it steps, so that it is never a middling grey on which no ink can be read.
  const DAY = [[8, '#78a7ff', '#a9c8ff', '#ffffff'], [2, '#7f9fe6', '#f3c79a', '#ffeeda'], [-1, '#8f9ad0', '#ffb27a', '#f6d3b8']];
  const NIGHT = [[-1, '#27305e', '#7e4433', '#b9a3ac'], [-6, '#121735', '#2f2740', '#8a8ea8'], [-12, '#04060f', '#0d1322', '#747c9c']];
  const WET = { day: ['#66738d', '#8b96a8', '#c4cad4'], snow: ['#8b99b3', '#b9c4d6', '#dde3ec'], night: ['#0a0d15', '#161b26', '#666c80'] };
  function tones(high, kind) {
    const keys = high > -1 ? DAY : NIGHT;
    let i = 0;
    while (i < keys.length - 2 && high < keys[i + 1][0]) i++;
    const [a, b] = [keys[i], keys[i + 1]], t = clamp((a[0] - high) / (a[0] - b[0])), own = [1, 2, 3].map((k) => mix(rgb(a[k]), rgb(b[k]), t));
    if (kind === 'clear' || kind === 'cloud') return own;
    const wet = WET[high > -1 ? (kind === 'snow' ? 'snow' : 'day') : 'night'].map(rgb);
    if (high > -1 && kind === 'rain') wet[0] = mix(wet[0], wet[1], 0.6);
    return own.map((c, k) => mix(c, wet[k], 0.9));
  }

  function state(date, asked) {
    const at = here(date), [hour, weather] = asked || [];
    if (hour >= 0 && hour < 24) at.hour = hour;
    const tilt = -23.44 * Math.cos(2 * Math.PI * (at.day + 10) / 365) * RAD, lat = at.north * RAD;
    const high = Math.asin(Math.sin(lat) * Math.sin(tilt) + Math.cos(lat) * Math.cos(tilt) * Math.cos((at.hour - at.noon) * 15 * RAD)) / RAD;
    const half = Math.acos(Math.max(-1, Math.min(1, -Math.tan(lat) * Math.tan(tilt)))) / RAD / 15;   // hours from noon to sunset
    const past = ((at.hour - at.noon + 36) % 24) - 12, up = Math.abs(past) <= half;                 // hours past noon, -12..12
    const across = up ? 0.5 + past / half / 2 : (((at.hour - at.noon - half + 48) % 24) / (24 - 2 * half));   // 0 rising .. 1 setting
    // The season: from the day of the year, half a year on in the south, and always summer in the tropics.
    const turn = (at.day + (at.north < 0 ? 182 : 0)) % 365;
    const season = at.north === 10 ? 'summer' : turn < 60 || turn >= 335 ? 'winter' : turn < 152 ? 'spring' : turn < 244 ? 'summer' : 'autumn';
    let kind = KINDS.includes(weather) ? weather : '', draw = 100 * lot(`${at.zone} ${at.year} ${at.day} ${Math.floor(at.hour / 3)}`);
    for (let i = 0; !kind; i++) if ((draw -= ODDS[season][i]) < 0 || i === 3) kind = KINDS[i];
    if (kind === 'snow' && !weather && (at.north < 0 || MILD.test(at.zone))) kind = 'rain';
    const [top, low, lit] = tones(high, kind);
    // The moon's own age: 29.53 days, from the new moon of 6 January 2000.
    const moon = ((((date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) / 29.530588) % 1 + 1) % 1;
    return { hour: at.hour, zone: at.zone, season, kind, high, up, across, moon, top, low, lit, dark: high <= -1 };
  }

  /** The interface's colours on that sky: one ink, and quieter ones as near the sky as can still be read. */
  function inks(s) {
    const ink = rgb(s.dark ? '#ffffff' : '#10182a'), worst = (c) => Math.min(contrast(c, s.top), contrast(c, s.low));
    const quiet = (least, most) => { let c = ink; for (let t = 0; t <= most; t += 0.02) { const next = mix(ink, mix(s.top, s.low, 0.5), t); if (worst(next) < least) break; c = next; } return css(c); };
    const [r, g, b] = ink.map((v) => Math.round(v * 255));
    return {
      '--world-bg': css(mix(s.top, s.low, 0.35)), '--world-ink': css(ink), '--world-ink-2': quiet(5.5, 0.25), '--world-ink-3': quiet(4.6, 0.4), '--world-tick': quiet(3.2, 0.55),
      '--world-hair': `rgba(${r}, ${g}, ${b}, 0.45)`, '--world-rule': `rgba(${r}, ${g}, ${b}, 0.2)`,
    };
  }

  const root = document.documentElement, ask = /[?&]sky=([\d.]*)(?:(?:,|%2C)([a-z]+))?/i.exec(location.search);
  const asked = ask && [ask[1] === '' ? NaN : +ask[1], ask[2]];
  function now() {
    const s = state(new Date(), asked), set = inks(s);
    for (const name in set) root.style.setProperty(name, set[name]);
    if (root.dataset.scene) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', set['--world-bg']);
    return s;
  }
  window.__sky = { now, state, inks, linear };
  now();
}());
