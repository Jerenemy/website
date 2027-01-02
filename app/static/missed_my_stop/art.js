// Icons and the person who is waiting. Mood: 0 happy, 1 watching the clock, 2 cross, 3 gone.
{
const svg = (p, f) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${f || 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
self.ICON = {
  heart: svg('<path d="M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20Z" fill="currentColor"/>'),
  key: svg('<circle cx="8" cy="15.500" r="4"/><path d="m11 12.500 8.500-8.500M16 7.500l3 3M13.500 10l2 2"/>'),
  case: svg('<rect x="3.500" y="8" width="17" height="11" rx="2"/><path d="M9 8V5.500h6V8M3.500 13h17"/>'),
  ball: svg('<circle cx="12" cy="12" r="8.500"/><path d="M6.500 6c2.500 3.500 2.500 8.500 0 12M17.500 6c-2.500 3.500-2.500 8.500 0 12"/>'),
  dice: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M12 12h.01M15 9h.01M9 15h.01" stroke-width="3"/>'),
  walk: svg('<circle cx="13" cy="4" r="2" fill="currentColor" stroke="none"/><path d="M12.500 8.500 11 14.500l3.500 2L15.500 21.500M11 14.500l-3 7M12.500 8.500l-4 2-.5 3.500M12.500 8.500l2.500 3 3 .8"/>', 2.3),
  car: svg('<path d="M4 16.500v-4l2-5.500h12l2 5.500v4ZM4 12.500h16" /><path d="M4.500 16.500v2.500h3v-2.500M16.500 16.500v2.500h3v-2.500M7.500 14.500h.01M16.500 14.500h.01"/>'),
  clock: svg('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>'),
  coin: svg('<circle cx="12" cy="12" r="8.500"/><path d="M14.800 9c-.5-1.200-1.600-1.600-2.800-1.600-1.600 0-2.800.8-2.800 2.200 0 3.200 5.800 1.500 5.800 4.700 0 1.500-1.300 2.300-3 2.300-1.400 0-2.600-.5-3-1.800M12 5.800v1.500M12 16.700v1.500"/>'),
  bolt: svg('<path d="M13 3 5.500 13.500H11L10 21l8-11h-5.500Z" fill="currentColor"/>'),
  card: svg('<rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="M3 10h18M6.500 15h4"/>'),
  train: svg('<rect x="5.500" y="3.500" width="13" height="14" rx="3.500"/><path d="M5.500 11h13M9 14.300h.01M15 14.300h.01M8.500 17.500 6.500 21M15.500 17.500l2 3.500"/>'),
  bus: svg('<rect x="4" y="4.500" width="16" height="13" rx="2.500"/><path d="M4 12h16M8 15h.01M16 15h.01M7 17.500V20M17 17.500V20"/>'),
  crown: svg('<path d="M4 8l4 4 4-7 4 7 4-4-1.500 10h-13Z" fill="currentColor"/>'),
  me: svg('<circle cx="12" cy="12" r="6.500" fill="#0a6cff" stroke="#fff" stroke-width="3"/>'),
  door: svg('<path d="M13 4H5v16h8M10 12h11M17.500 8l4 4-4 4"/>', 2.4),
  check: svg('<path d="m5 12.500 4.500 4.500L19 7"/>', 2.8),
  go: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 2.8), x: svg('<path d="M6 6l12 12M18 6 6 18"/>', 2.4),
  bulb: svg('<path d="M9 17.500h6M10 21h4M8.500 15A6.300 6.300 0 1 1 15.500 15c-.6.600-.8 1.400-.8 2.500H9.300c0-1.100-.2-1.900-.8-2.500Z"/>'),
  sound: svg('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'), mute: svg('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM16 9.500l5 5M21 9.500l-5 5"/>'),
  seat: svg('<path d="M7 4v9h10V4M5 13h14v4H5ZM7 17v3.500M17 17v3.500"/>'),
  bang: svg('<path d="M12 4v10M12 19.500h.01"/>', 4), pins: svg('<circle cx="6" cy="18" r="2.800" fill="currentColor"/><path d="M16.500 13.500s-4.500-3.800-4.500-7a4.500 4.500 0 0 1 9 0c0 3.200-4.500 7-4.500 7Z" fill="currentColor"/><path d="M10.500 18h.01M14.500 18.300h.01M18 17h.01" stroke-width="2.600"/>'),
  finger: '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M17 26V9a5 5 0 0 1 10 0v13l11 3c4 1 6 4 5 8l-2 11c-1 5-4 8-9 8h-7c-4 0-7-2-9-5L6 33c-2-3 2-7 5-5Z" fill="#fff" stroke="#14181b" stroke-width="3" stroke-linejoin="round"/></svg>', plane: svg('<path d="M21 4 3 11l6 2.500L12 20l3-5 4 2Z" fill="currentColor"/>'), sunny: svg('<circle cx="12" cy="12" r="4.500" fill="currentColor"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>'), star: svg('<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8Z" fill="currentColor"/>'), fish: svg('<path d="M3 7.500c4 1 4 8 0 9 2 0 4-1.500 5-2.500 5 5 11 1.500 13-2-2-3.500-8-7-13-2-1-1-3-2.500-5-2.500Z" fill="currentColor"/>'),
  again: svg('<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500v4.500H15"/>', 2.4), home: svg('<path d="M4 4h6.500v6.500H4ZM13.500 4H20v6.500h-6.500ZM4 13.500h6.500V20H4ZM13.500 13.500H20V20h-6.500Z" fill="currentColor"/>'),
  sun: svg('<path d="M3 18h18M6.500 18a5.500 5.500 0 0 1 11 0M12 5v3M4.500 9.500l2 1.500M19.500 9.500l-2 1.500M7 21.500h10"/>'),
  map: svg('<path d="m4 6 5-2 6 2 5-2v14l-5 2-6-2-5 2ZM9 4v14M15 6v14"/>'), aim: svg('<path d="m4.500 11 15-6.500L13 19.500l-2-6.500Z"/>'),
  ff: svg('<path d="m4 6 7 6-7 6ZM13 6l7 6-7 6Z" fill="currentColor"/>'), arrow: svg('<path d="M12 20V5M6 10.500 12 4.500l6 6"/>', 3)
};
self.FACE = (f, mood = 0, bg = '#ffd24d', icon) => {
  if (f.cat) { // a hungry cat, then a cat that will not look at you
    if (mood === 3) return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#7f8b99"/><path d="M28 100c0-26 8-34 22-34s22 8 22 34ZM31 52l2-26 14 11h6l14-11 2 26c0 12-8 20-19 20s-19-8-19-20Z" fill="${f.hair}"/><path d="M70 92c18 2 20-14 12-22" fill="none" stroke="${f.hair}" stroke-width="8" stroke-linecap="round"/></svg>`;
    const e = mood === 2 ? '<path d="M33 47l11 5M67 47l-11 5" stroke="#1d1715" stroke-width="4" stroke-linecap="round"/>' : `<ellipse cx="39" cy="50" rx="${mood ? 6 : 4.500}" ry="6" fill="#1d1715"/><ellipse cx="61" cy="50" rx="${mood ? 6 : 4.500}" ry="6" fill="#1d1715"/><circle cx="41" cy="48" r="1.800" fill="#fff"/><circle cx="63" cy="48" r="1.800" fill="#fff"/>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="${mood === 2 ? '#ff8f7d' : bg}"/><path d="M26 54l-2-34 18 13h16l18-13-2 34c0 16-10 27-24 27S26 70 26 54Z" fill="${f.hair}"/><path d="M29 27l9 7-8 7ZM71 27l-9 7 8 7Z" fill="#f4a6a0"/><ellipse cx="50" cy="64" rx="12" ry="9" fill="#fff6ea"/>${e}<path d="M47 59h6l-3 4Z" fill="#e5776f"/><path d="${mood ? 'M43 69c4-4 10-4 14 0' : 'M42 65c2 5 7 4 8 0 1 4 6 5 8 0'}" fill="none" stroke="#1d1715" stroke-width="2.500" stroke-linecap="round"/><path d="M20 60l14 2M20 69l14-3M80 60l-14 2M80 69l-14-3" stroke="#1d171580" stroke-width="2"/></svg>`;
  }
  if (mood === 3 && (icon === 'plane' || f.pilot)) return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#8fb4cc"/><path d="M4 72c12-10 22-4 26 0 8-9 22-6 26 2 8-8 20-5 24 2 6-4 12-3 18 0v24H4Z" fill="#ffffffb0"/><g transform="rotate(-22 52 40)"><path d="M16 38c0-4 4-6 8-6h46c10 0 16 5 16 9s-6 7-16 7H26c-6 0-10-4-10-10Z" fill="#fff"/><path d="M18 36l-6-18h8l12 14ZM46 44l-14 22h9l24-22Z" fill="#d6455d"/><path d="M34 39h34" stroke="#3b5566" stroke-width="3" stroke-dasharray="3 4"/></g></svg>`;
  if (mood === 3) return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#7f8b99"/><path d="M26 84V46a24 24 0 0 1 48 0v38l-8-7-8 7-8-7-8 7-8-7Z" fill="#fff"/><circle cx="42" cy="46" r="4" fill="#3b4550"/><circle cx="58" cy="46" r="4" fill="#3b4550"/><ellipse cx="50" cy="58" rx="4" ry="5" fill="#3b4550"/></svg>`;
  const H = f.hair, dark = '#2a211f', id = 'f' + Math.random().toString(36).slice(2, 8);
  const back = { bob: `<path d="M21 74V46a29 29 0 0 1 58 0v28Z" fill="${H}"/>`, bun: `<circle cx="50" cy="13" r="11" fill="${H}"/>`, short: '', cap: '' }[f.style];
  const top = { bob: `<path d="M27 48c0-20 11-26 23-26s23 6 23 26c-9-2-15-7-18-13-5 8-16 12-28 13Z" fill="${H}"/>`, bun: `<path d="M27 46c0-19 11-25 23-25s23 6 23 25c-6-9-13-13-23-13s-17 4-23 13Z" fill="${H}"/>`,
    short: `<path d="M26 47c-2-20 9-28 25-28 15 0 25 8 23 28-2-7-5-11-9-13-10 3-22 3-30 0-4 2-7 6-9 13Z" fill="${H}"/>`, cap: `<path d="M26 42c0-17 11-24 24-24s24 7 24 24Z" fill="${H}"/><path d="M24 40h58a5 5 0 0 1 0 7H24Z" fill="${H}"/><path d="M24 44.500h62v2.500H24Z" fill="#0003"/>` }[f.style];
  const brow = mood === 2 ? `<path d="M35 42l10 5M65 42l-10 5" stroke="${dark}" stroke-width="3.500" stroke-linecap="round"/>` : mood === 1 ? `<path d="M35 43l9-3M65 43l-9-3" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>` : '';
  const eyes = mood === 1 ? `<circle cx="43" cy="51" r="3.600" fill="${dark}"/><circle cx="62" cy="51" r="3.600" fill="${dark}"/>` : `<circle cx="41" cy="51" r="3.600" fill="${dark}"/><circle cx="59" cy="51" r="3.600" fill="${dark}"/>`;
  const mouth = [`<path d="M39 61c4 9 18 9 22 0Z" fill="#fff" stroke="${dark}" stroke-width="2.500" stroke-linejoin="round"/>`, `<path d="M43 65h13" stroke="${dark}" stroke-width="3.200" stroke-linecap="round"/>`, `<path d="M41 68c4-7 14-7 18 0" fill="none" stroke="${dark}" stroke-width="3.200" stroke-linecap="round"/>`][mood];
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><clipPath id="${id}"><circle cx="50" cy="50" r="50"/></clipPath><g clip-path="url(#${id})"><rect width="100" height="100" fill="${mood === 2 ? '#ff8f7d' : bg}"/>${back}<path d="M18 104c0-18 14-24 32-24s32 6 32 24Z" fill="#26485c"/><rect x="42" y="70" width="16" height="15" rx="7" fill="${f.skin}"/><path d="M42 76c5 4 11 4 16 0v4c-5 4-11 4-16 0Z" fill="#0002"/><ellipse cx="50" cy="50" rx="23" ry="26" fill="${f.skin}"/>${f.beard ? `<path d="M27 54c1 18 11 24 23 24s22-6 23-24c-4 5-9 5-13 4-6-2-14-2-20 0-4 1-9 1-13-4Z" fill="${H}"/>` : ''}${top}${brow}${eyes}${mouth}${f.specs ? `<g fill="none" stroke="${dark}" stroke-width="2.500"><circle cx="41" cy="51" r="8"/><circle cx="59" cy="51" r="8"/><path d="M49 51h2"/></g>` : ''}</g></svg>`;
};
}
