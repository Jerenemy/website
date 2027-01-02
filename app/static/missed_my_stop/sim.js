// Transit simulation: real GTFS timetables, boards, and a route planner.
// Plain script: exposes window.Sim (and module.exports for tests).
(function (root) {
  const WALK = 1.05;            // seconds per straight-line metre (about 80 m/min with street detours)
  const ENTER = [60, 15];       // getting to the platform from the street: [rail, bus]
  const CHANGE = [120, 30];     // changing line inside a station or at a corner
  const CROSS = 20;             // same colour, same direction: across the platform
  const ORIGIN = { nyc: [-74, 40.7], sf: [-122.45, 37.76] };

  function decoder([ox, oy]) {
    return e => { const o = []; let x = 0, y = 0; for (let i = 0; i < e.length; i += 2) { x += e[i]; y += e[i + 1]; o.push([x / 1e5 + ox, y / 1e5 + oy]); } return o; };
  }
  function metres(a, b) {
    const k = Math.cos(a[1] * Math.PI / 180); return Math.hypot((a[0] - b[0]) * k, a[1] - b[1]) * 111320;
  }

  function build(net, city) {
    const dec = decoder(ORIGIN[city]);
    const nodes = net.nodes.map(([x, y, kind, name], id) => ({ id, pos: [x, y], kind, name, deps: [], routes: new Set() }));
    const stops = net.stops.map(([x, y, node, name]) => ({ pos: [x, y], node, name }));
    const routes = net.routes.map(([name, color, kind, long], id) => ({ id, name, color, kind, long }));
    const segs = net.segs;
    const pats = net.pats.map(([r, head, dir, s, g, prof, z], id) => {
      const P = { id, route: routes[r], head, dir, stops: s, segs: g, prof: prof.map(d => { let a = 0; return d.map(v => (a += v) * 10); }) };
      P.trips = []; let t = 0;
      for (let i = 0; i < z.length; i += 2) { t += z[i] * 10; P.trips.push({ P, t0: t, off: P.prof[z[i + 1]] }); }
      return P;
    });
    for (const P of pats) for (const T of P.trips) for (let i = 0; i < P.stops.length - 1; i++) {
      const n = nodes[stops[P.stops[i]].node];
      if (stops[P.stops[i + 1]].node === n.id && i + 1 === P.stops.length - 1) continue;
      n.deps.push({ T, i, t: T.t0 + T.off[i] }); n.routes.add(P.route.id);
    }
    for (const n of nodes) n.deps.sort((a, b) => a.t - b.t);
    // neighbours within a short walk
    const grid = new Map(), key = (x, y) => Math.floor(x / .008) + ':' + Math.floor(y / .006);
    const live = nodes.filter(n => n.deps.length);
    for (const n of live) { const k = key(...n.pos); grid.has(k) ? grid.get(k).push(n) : grid.set(k, [n]); }
    function near(p, max) {
      const o = [], r = Math.ceil(max / 650);
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++)
        for (const n of grid.get(key(p[0] + i * .008, p[1] + j * .006)) || []) { const d = metres(p, n.pos); if (d <= max) o.push({ n, d, s: Math.round(d * WALK) }); }
      return o.sort((a, b) => a.d - b.d);
    }
    for (const n of live) n.foot = near(n.pos, 500).filter(x => x.n !== n);
    const all = []; for (const P of pats) for (const T of P.trips) for (let i = 0; i < P.stops.length - 1; i++) all.push({ T, i, t: T.t0 + T.off[i], a: T.t0 + T.off[i + 1] });
    all.sort((a, b) => a.t - b.t || a.a - b.a);

    const group = R => R.kind + R.color;
    // When could someone step onto this departure, given how they reached the node?
    function need(node, dep, via) {
      if (!via) return ENTER[node.kind];
      if (via.route === dep.T.P.route && via.dir === dep.T.P.dir) return 0;
      if (group(via.route) === group(dep.T.P.route) && via.dir === dep.T.P.dir) return CROSS;
      return CHANGE[node.kind];
    }

    // Earliest arrival by connection scan. from: {pos} or {node, via}
    function plan(from, t0, dest, allow = () => true, horizon = 3 * 3600) {
      const ready = new Float64Array(nodes.length).fill(Infinity), back = new Array(nodes.length);
      const quick = new Map(), onTrip = new Map(); let best = Infinity, end = null;
      const reach = (id, t, b) => { if (t < ready[id]) { ready[id] = t; back[id] = b; } };
      if (from.pos) { for (const x of near(from.pos, 1500)) reach(x.n.id, t0 + x.s + ENTER[x.n.kind], { walk: x.s, t: t0 }); }
      else {
        const n = nodes[from.node];
        reach(n.id, from.ready === undefined ? t0 + CHANGE[n.kind] : Math.max(t0, from.ready), { start: 1, t: t0 }); // ready: already on the way to the platform
        if (from.via) quick.set(n.id + group(from.via.route) + from.via.dir, { t: t0, b: { start: 1, t: t0 } });
        for (const x of n.foot || []) reach(x.n.id, t0 + x.s + ENTER[x.n.kind], { walk: x.s, from: n.id, t: t0, b: { start: 1, t: t0 } });
      }
      const exit = new Map(near(dest, 1300).map(x => [x.n.id, x.s]));
      const direct = from.pos ? metres(from.pos, dest) * WALK : metres(nodes[from.node].pos, dest) * WALK;
      if (direct < 2000) { best = t0 + direct; end = { walkOnly: direct }; }
      let lo = 0, hi = all.length; while (lo < hi) { const m = lo + hi >> 1; all[m].t < t0 ? lo = m + 1 : hi = m; }
      for (let k = lo; k < all.length; k++) {
        const c = all[k]; if (c.t > best || c.t > t0 + horizon) break;
        const P = c.T.P; if (!allow(P.route)) continue;
        let on = onTrip.get(c.T);
        if (!on) {
          const n = stops[P.stops[c.i]].node, q = quick.get(n + group(P.route) + P.dir);
          let b = null;
          if (ready[n] <= c.t) b = back[n];
          if (q && q.t <= c.t) b = q.b;
          if (!b) continue;
          on = { T: c.T, i: c.i, node: n, prev: b }; onTrip.set(c.T, on);
        }
        const id = stops[P.stops[c.i + 1]].node, n = nodes[id], b = { ride: on, to: c.i + 1, node: id, t: c.a };
        const qk = id + group(P.route) + P.dir, q = quick.get(qk);
        if (!q || q.t > c.a + CROSS) quick.set(qk, { t: c.a + CROSS, b });
        if (c.a + CHANGE[n.kind] < ready[id]) {
          reach(id, c.a + CHANGE[n.kind], b);
          for (const x of n.foot || []) reach(x.n.id, c.a + x.s + ENTER[x.n.kind], { walk: x.s, from: id, t: c.a, b });
        }
        if (exit.has(id) && c.a + exit.get(id) < best) { best = c.a + exit.get(id); end = { b, walk: exit.get(id) }; }
      }
      if (!end) return null;
      const legs = [];
      if (end.walkOnly) legs.push({ walk: Math.round(end.walkOnly), toDest: true });
      else {
        legs.push({ walk: end.walk, toDest: true });
        for (let b = end.b; b && !b.start;) {
          if (b.ride) {
            const r = b.ride; legs.push({ T: r.T, from: r.i, to: b.to, fromNode: r.node, toNode: b.node, dep: r.T.t0 + r.T.off[r.i], arr: b.t });
            const p = r.prev; if (p.walk !== undefined) legs.push({ walk: p.walk, toNode: r.node, fromNode: p.from }); b = p.ride ? p : p.b;
          } else b = b.b;
        }
      }
      return { arr: Math.round(best), legs: legs.reverse() };
    }

    // Departure board: one row per line and destination.
    function board(node, t, span = 3600) {
      const m = new Map(), d = node.deps; let lo = 0, hi = d.length;
      while (lo < hi) { const k = lo + hi >> 1; d[k].t < t ? lo = k + 1 : hi = k; }
      for (let k = lo; k < d.length && d[k].t < t + span; k++) {
        const P = d[k].T.P, id = P.route.name + '|' + P.dir;
        const e = m.get(id) || m.set(id, { id, route: P.route, head: P.head, dir: P.dir, next: [] }).get(id);
        if (e.next.length < 3) e.next.push(d[k]);
      }
      return [...m.values()];
    }

    const segCache = new Map();
    function seg(i) {
      let s = segCache.get(i); if (s) return s;
      const c = dec(segs[i]), l = [0]; for (let k = 1; k < c.length; k++) l.push(l[k - 1] + metres(c[k - 1], c[k]));
      s = { c, l, len: l[l.length - 1] || 1 }; segCache.set(i, s); return s;
    }
    const ease = u => u * u * (3 - 2 * u) * .6 + u * .4;
    function where(T, t) { // position along the real track
      const o = T.off, x = t - T.t0; if (x < 0 || x > o[o.length - 1]) return null;
      let lo = 0, hi = o.length - 1; while (hi - lo > 1) { const m = lo + hi >> 1; o[m] <= x ? lo = m : hi = m; }
      const g = seg(T.P.segs[lo]), d = ease((x - o[lo]) / (o[hi] - o[lo] || 1)) * g.len;
      let k = 1; while (k < g.l.length - 1 && g.l[k] < d) k++;
      const u = (d - g.l[k - 1]) / (g.l[k] - g.l[k - 1] || 1), a = g.c[k - 1], b = g.c[k];
      return { pos: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], brg: Math.atan2((b[0] - a[0]) * Math.cos(a[1] * Math.PI / 180), b[1] - a[1]) * 180 / Math.PI, i: lo };
    }
    const path = (P, a, b) => { const o = []; for (let i = a; i < b; i++) o.push(...seg(P.segs[i]).c); return o; };
    return { nodes, stops, routes, pats, near, plan, board, need, where, path, dec, metres, bart: net.bart, lines: net.lines.map(([c, o, e]) => ({ color: c, off: o, c: dec(e) })) };
  }
  const api = { build, decoder, metres, ORIGIN, WALK };
  if (typeof module !== 'undefined') module.exports = api; else root.Sim = api;
})(this);
