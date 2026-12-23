// The high scores, one board wherever the game is played: jeremyzay.com keeps them
// (app/blueprints/api/leaderboard.py in github.com/Jerenemy/website). Each run asks for a signed
// ticket as it begins, and the score is handed in with it. If the server can't be reached the game
// goes on without a board. A page on localhost talks to its own server, so tests stay off the real one.
const own = /(^|\.)jeremyzay\.com$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
const URL = (own ? '' : 'https://jeremyzay.com') + '/api/leaderboard';

async function ask(path, body, wait = 8000) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), wait);
  try {
    const r = await fetch(URL + path, { signal: stop.signal, cache: 'no-store', ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) });
    return { status: r.status, data: await r.json().catch(() => null) };
  } catch { return { status: 0, data: null }; } finally { clearTimeout(timer); }
}

export function createScores() {
  const places = 20;
  let rows = [], known = false, run = null;
  const take = data => { if (Array.isArray(data)) { rows = data; known = true; } };
  return {
    get rows() { return rows; },
    async load(wait) { take((await ask('', null, wait)).data); },
    begin() { run = ask('/run', {}).then(a => (a.data && a.data.run) || null); },
    makesBoard: points => points > 0 && known && (rows.length < places || points > rows[rows.length - 1].score),
    async submit(player, score, level) {
      const ticket = await run;
      if (!ticket) return { ok: false };
      const { status, data } = await ask('', { run: ticket, player, score, level });
      if (status === 201) { take(data.scores); return { ok: true, rank: data.rank }; }
      return { ok: false, retry: status === 0 || status >= 500, initials: status === 422 };
    },
  };
}
