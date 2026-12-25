import type { Product } from "@/types/catalog";
import { isStickerSheet } from "./stickers";

export type FormatChip = { label: string; href: string };

const MAX_NAMED = 8;

const titleCase = (s: string) => s.replace(/\b(?!(?:of|and|or)\b)([a-z])/g, (m) => m.toUpperCase());

/**
 * Derives the short "formats" a category offers, straight from catalogue data:
 *  - several products  → their names minus the words they share ("Custom A4 Poster" → "A4")
 *  - a single product  → its distinct option values ("With chain", "Without chain"), else variant names
 * so new products added by the admin show up on the homepage without code changes.
 */
export function categoryFormats(products: Product[]): FormatChip[] {
  if (products.length === 0) return [];

  // Sticker sheets go by the sheet's name, not by every sticker on it.
  const sheets = products.filter(isStickerSheet);
  if (sheets.length)
    return sheets
      .slice(0, MAX_NAMED)
      .map((p) => ({ label: p.name.replace(/\s*Laminated Sticker Sheet\s*/i, " ").trim(), href: `/product/${p.slug}` }));

  // Name slips go by the design ("Naruto"): their sheets have no options to sum up.
  if (products[0].categorySlug === "name-slips")
    return products.slice(0, MAX_NAMED).map((p) => ({ label: p.name.replace(/\s*Name Slips\s*/i, " ").trim(), href: `/product/${p.slug}` }));

  // A big category is summed up by its options ("A4", "With chain"), not by naming every design.
  if (products.length > MAX_NAMED) {
    const href = `/category/${products[0].categorySlug}`;
    const values = products.flatMap((p) => p.variants.flatMap((v) => Object.values(v.options)));
    return [...new Set(values)].slice(0, MAX_NAMED).map((label) => ({ label: titleCase(label), href }));
  }

  if (products.length > 1) {
    const words = products.map((p) => p.name.split(/\s+/));
    let lead = 0;
    while (words.every((w) => w.length > lead + 1 && w[lead] === words[0][lead])) lead++;
    let trail = 0;
    while (
      words.every((w) => w.length > lead + trail + 1 && w[w.length - 1 - trail] === words[0][words[0].length - 1 - trail])
    )
      trail++;

    const labelFor = (w: string[], t: number) => w.slice(lead, w.length - t).join(" ");
    // Keep a trailing word when stripping it would leave a bare number ("21" → "21 Posters").
    const useTrail = words.every((w) => !/^\d+$/.test(labelFor(w, trail))) ? trail : 0;
    return products.map((p, i) => ({ label: labelFor(words[i], useTrail), href: `/product/${p.slug}` }));
  }

  const [product] = products;
  const href = `/product/${product.slug}`;
  // Grouped by option (all values of one, then all of the next) to read naturally.
  const keys = [...new Set(product.variants.flatMap((v) => Object.keys(v.options)))];
  const optionValues = keys.flatMap((k) => [...new Set(product.variants.map((v) => v.options[k]).filter(Boolean))]);
  const labels = optionValues.length ? optionValues : product.variants.map((v) => v.name);
  return labels.slice(0, MAX_NAMED).map((label) => ({ label: titleCase(label), href }));
}
