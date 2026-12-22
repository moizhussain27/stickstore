/** Lowercase letters and digits only. */
export const squash = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

export const toWords = (s: string) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** How many letters to add, drop, change or swap to turn one word into the other. */
function typos(a: string, b: string): number {
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = last;
    last = row;
  }
  return last[b.length];
}

/** Short words must be spelled right, or "bts" would find "bat". */
const allowed = (word: string) => (word.length < 5 ? 0 : word.length < 7 ? 1 : 2);

/**
 * The shop's search. Each product brings its searchable fields; the answer is the ids that match.
 * Fields are compared as letters and digits only, so "spider man", "spider-man" and "spiderman" all
 * find Spider-Man. Only when nothing matches are close spellings tried ("one peice", "keychian").
 */
export function createSearch(products: { id: string; fields: string[] }[]) {
  // Fields stay apart so a match can't run across two.
  const texts = products.map((p) => ({ id: p.id, text: p.fields.map(squash).join("|") }));
  const vocabulary = new Set(products.flatMap((p) => p.fields.flatMap(toWords)));

  return (query: string): Set<string> => {
    const words = toWords(query);
    const whole = words.join("");
    const ids = (match: (text: string) => boolean) => new Set(texts.filter((t) => match(t.text)).map((t) => t.id));

    const exact = ids((text) => text.includes(whole) || words.every((w) => text.includes(w)));
    if (exact.size > 0) return exact;

    const spellings = words.map((w) => {
      if (texts.some((t) => t.text.includes(w))) return [w];
      const near = [...vocabulary].filter((v) => Math.abs(v.length - w.length) <= allowed(w)).map((v) => ({ v, n: typos(w, v) }));
      const best = Math.min(...near.map((x) => x.n));
      return best <= allowed(w) ? near.filter((x) => x.n === best).map((x) => x.v) : [];
    });
    return ids((text) => spellings.every((options) => options.some((o) => text.includes(o))));
  };
}
