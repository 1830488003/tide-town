function pickFacts(rows, limit, budget) {
  const rank = { direct: 0, shared: 1, local: 2 };
  const byText = new Map();
  rows.forEach((row, i) => {
    if (!row || typeof row.text !== 'string' || !row.text.trim() || !Object.hasOwn(rank,row.kind)) return;
    const prev = byText.get(row.text);
    if (!prev || rank[row.kind] < rank[prev.row.kind] || (rank[row.kind] === rank[prev.row.kind] && i > prev.i)) {
      byText.set(row.text, { row, i });
    }
  });
  const picked = [...byText.values()]
    .sort((a, b) => rank[a.row.kind] - rank[b.row.kind] || b.i - a.i)
    .map(x => x.row);
  const chosen = [];
  let used = 0;
  for (const row of picked) {
    if (chosen.length >= limit) break;
    if (used + row.text.length > budget) continue;
    chosen.push(row);
    used += row.text.length;
  }
  const order = new Map(rows.map((row, i) => [row, i]));
  return chosen.sort((a, b) => order.get(a) - order.get(b));
}

export {pickFacts};
