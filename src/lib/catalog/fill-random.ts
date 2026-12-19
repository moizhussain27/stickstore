/**
 * Fills a selection with `need` more at random: designs not picked yet come first, then (only
 * when the pool is too small) repeats, spread evenly. Returns variantId → quantity.
 */
export function fillRandom(
  pool: { variantId: string; max: number }[],
  picks: Record<string, number>,
  need: number,
  random: () => number = Math.random,
): Record<string, number> {
  const next = { ...picks };
  let left = need;
  while (left > 0) {
    const open = pool.filter((o) => (next[o.variantId] ?? 0) < o.max);
    if (!open.length) break;
    const fewest = Math.min(...open.map((o) => next[o.variantId] ?? 0));
    const round = open.filter((o) => (next[o.variantId] ?? 0) === fewest);
    for (let i = round.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [round[i], round[j]] = [round[j], round[i]];
    }
    for (const o of round.slice(0, left)) next[o.variantId] = fewest + 1;
    left -= Math.min(left, round.length);
  }
  return next;
}
