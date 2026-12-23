// The high scores on /game: reads /api/leaderboard ({points: [{player, score, date}, …], level: [{player,
// level, date}, …]}) and writes each list into its box as a table (static/site/site.css styles `.table table`).
(async function () {
  const boxes = { points: ['lb-points', 'Points', 'score'], level: ['lb-level', 'Level', 'level'] };
  const note = text => Object.assign(document.createElement('p'), { className: 'note', textContent: text });
  let data = null;
  try {
    const r = await fetch('/api/leaderboard');
    if (r.ok) data = await r.json();
  } catch (e) { /* said below */ }
  for (const [kind, [id, name, field]] of Object.entries(boxes)) {
    const box = document.getElementById(id);
    if (!box) continue;
    if (!data) { box.replaceChildren(note('The high scores are unavailable.')); continue; }
    const table = document.createElement('table');
    const head = table.createTHead().insertRow();
    ['Rank', 'Player', name, 'Date'].forEach(function (text) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = text;
      head.appendChild(th);
    });
    const body = table.createTBody();
    data[kind].forEach(function (row, i) {
      const tr = body.insertRow();
      const rank = document.createElement('th');
      rank.scope = 'row';
      rank.textContent = String(i + 1).padStart(2, '0');
      tr.appendChild(rank);
      [row.player, row[field].toLocaleString(), row.date].forEach(text => { tr.insertCell().textContent = text; });
    });
    box.replaceChildren(table);
  }
})();
