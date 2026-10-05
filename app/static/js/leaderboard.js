(async function () {
  const container = document.getElementById('lb');
  if (!container) return;
  try {
    const response = await fetch('/api/leaderboard');
    if (!response.ok) throw new Error('Standings unavailable');
    const rows = await response.json();
    if (!Array.isArray(rows)) throw new Error('Invalid standings');
    container.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'tool-small';
      empty.textContent = 'The field is open. No scores yet.';
      container.append(empty);
      return;
    }
    const list = document.createElement('ol');
    list.className = 'leaderboard-list';
    rows.forEach((row, index) => {
      const item = document.createElement('li');
      const rank = document.createElement('span');
      rank.className = 'leaderboard-rank';
      rank.textContent = String(index + 1).padStart(2, '0');
      const player = document.createElement('span');
      player.textContent = row.player || 'Anonymous';
      const score = document.createElement('span');
      score.className = 'leaderboard-score';
      score.textContent = Number.isFinite(Number(row.score)) ? Number(row.score).toLocaleString() : '—';
      item.append(rank, player, score);
      list.append(item);
    });
    container.append(list);
  } catch (_) {
    container.textContent = 'The leaderboard is unavailable. Try again later.';
    container.classList.add('tool-small');
  }
})();
