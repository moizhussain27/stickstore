import type { Collection, Product, Promotion } from "@/types/catalog";
import { fillRandom } from "../catalog/fill-random.ts";
import { offerGroupFor, offerGroupLabel, splitMixAndMatch, variantImage } from "../promotions/engine.ts";

/** "Fill the rest for me": completes the customer's next big bundle with designs like the ones in the bag. */
export type FillOffer = {
  promoGroup: string;
  /** e.g. "A5 posters" */
  label: string;
  have: number;
  add: number;
  target: number;
  /** Items paid for once the bundle is full. */
  paid: number;
  /** How much more the items cost after filling. */
  extraCost: number;
  /** Theme names the new designs come from first. */
  themes: string[];
};

export type FillLine = {
  productId: string;
  productSlug: string;
  productName: string;
  variantId: string;
  variantName: string;
  promoGroup: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
};

type Bag = { variantId: string; quantity: number }[];
type Shop = { products: Product[]; promotions: Promotion[]; collections: Collection[] };

/** Smallest bundle worth filling automatically; below this, picking by hand is quicker. */
export const SMALLEST_BUNDLE = 30;
/** General "A4 Poster" / "A5 Poster" entries: they aren't one specific design. */
export const GENERAL_LISTINGS = new Set(["a4-poster", "a5-poster"]);

function plan(bag: Bag, { products, promotions, collections }: Shop) {
  const byVariant = new Map(products.flatMap((p) => p.variants.map((v) => [v.id, { product: p, variant: v }] as const)));
  type Line = { product: Product; variant: Product["variants"][number]; quantity: number };
  const groups = new Map<string, Line[]>();
  for (const item of bag) {
    const hit = byVariant.get(item.variantId);
    const group = hit && offerGroupFor(hit.product.promoGroup, hit.variant.options);
    if (hit && group) groups.set(group, [...(groups.get(group) ?? []), { ...hit, quantity: item.quantity }]);
  }

  return [...groups].flatMap(([promoGroup, lines]) => {
    const designs = lines.filter((l) => !l.product.isCustomizable);
    if (!designs.length) return [];
    // New ones come in the size / chain / finish the customer picked most.
    const main = designs.reduce((a, b) => (b.quantity > a.quantity ? b : a));
    const price = main.variant.price ?? main.product.basePrice;
    const tiers = promotions.filter((p) => p.productIds.includes(main.product.id));
    const have = lines.reduce((n, l) => n + l.quantity, 0);
    const bundles = tiers.map((t) => t.buyQuantity + t.freeQuantity).filter((n) => n >= SMALLEST_BUNDLE);
    const target = Math.min(...bundles.filter((n) => n >= have));
    if (price === null || have < 2 || !Number.isFinite(target) || target === have) return [];

    const wanted = JSON.stringify(main.variant.options);
    const pool = products.flatMap((product) => {
      if (product.isCustomizable || product.categorySlug !== main.product.categorySlug || GENERAL_LISTINGS.has(product.slug)) return [];
      if (!tiers.every((t) => t.productIds.includes(product.id))) return [];
      const variant = product.variants.find(
        (v) => offerGroupFor(product.promoGroup, v.options) === promoGroup && JSON.stringify(v.options) === wanted && (v.price ?? product.basePrice) === price,
      );
      const max = variant ? (variant.trackStock ? variant.stock : 99) : 0;
      return variant && max > 0 ? [{ product, variant, variantId: variant.id, max }] : [];
    });

    // Themes the customer is going for: the ones behind a fair share of their picks.
    const units = (c: Collection) => designs.reduce((n, l) => n + (c.productIds.includes(l.product.id) ? l.quantity : 0), 0);
    const most = Math.max(0, ...collections.map(units));
    const themes = collections.filter((c) => units(c) > 0 && units(c) >= most / 3);

    return [{ promoGroup, lines, pool, price, tiers, have, target, themes }];
  });
}

type Plan = ReturnType<typeof plan>[number];

function payFor(prices: number[], tiers: Promotion[]) {
  const { paid, free } = splitMixAndMatch(prices.length, tiers);
  const sorted = [...prices].sort((a, b) => a - b);
  return { paid, pay: sorted.slice(free).reduce((s, p) => s + p, 0) };
}

function describe(p: Plan): FillOffer {
  const now = p.lines.flatMap((l) => Array<number>(l.quantity).fill(l.variant.price ?? l.product.basePrice ?? 0));
  const add = p.target - p.have;
  const full = payFor([...now, ...Array<number>(add).fill(p.price)], p.tiers);
  return {
    promoGroup: p.promoGroup,
    label: offerGroupLabel(p.promoGroup),
    have: p.have,
    add,
    target: p.target,
    paid: full.paid,
    extraCost: full.pay - payFor(now, p.tiers).pay,
    themes: p.themes.map((t) => t.name),
  };
}

/** Enough stock, repeats included, to really reach the bundle. */
const canFill = (p: Plan, bag: Bag) =>
  p.pool.reduce((n, o) => n + Math.max(0, o.max - (bag.find((b) => b.variantId === o.variantId)?.quantity ?? 0)), 0) >= p.target - p.have;

export function fillOffers(bag: Bag, shop: Shop): FillOffer[] {
  return plan(bag, shop).filter((p) => canFill(p, bag)).map(describe);
}

/** Same theme first, then its parent theme, then everything else; repeats only when designs run out. */
export function fillBag(bag: Bag, promoGroup: string, shop: Shop, random: () => number = Math.random): FillLine[] {
  const p = plan(bag, shop).find((x) => x.promoGroup === promoGroup);
  if (!p || !canFill(p, bag)) return [];
  const { collections } = shop;

  const themeIds = new Set(p.themes.map((t) => t.id));
  const tops = new Set(p.themes.map((t) => t.parentId ?? t.id));
  const near = new Set(p.themes.flatMap((t) => t.productIds));
  const family = new Set(collections.filter((c) => themeIds.has(c.id) || tops.has(c.id) || (c.parentId && tops.has(c.parentId))).flatMap((c) => c.productIds));
  const inBag = new Set(p.lines.map((l) => l.product.id));
  const fresh = p.pool.filter((o) => !inBag.has(o.product.id)).map((o) => ({ ...o, max: 1 }));

  const start = Object.fromEntries(bag.map((b) => [b.variantId, b.quantity]));
  let picks: Record<string, number> = { ...start };
  const added = () => p.pool.reduce((n, o) => n + (picks[o.variantId] ?? 0) - (start[o.variantId] ?? 0), 0);
  const rounds = [fresh.filter((o) => near.has(o.product.id)), fresh.filter((o) => family.has(o.product.id)), fresh, p.pool];
  for (const round of rounds) picks = fillRandom(round, picks, p.target - p.have - added(), random);

  return p.pool.flatMap((o) => {
    const quantity = (picks[o.variantId] ?? 0) - (start[o.variantId] ?? 0);
    if (quantity <= 0) return [];
    return [{
      productId: o.product.id,
      productSlug: o.product.slug,
      productName: o.product.name,
      variantId: o.variantId,
      variantName: o.variant.name,
      promoGroup,
      imageUrl: variantImage(o.product, o.variant.options)?.url ?? null,
      unitPrice: p.price,
      quantity,
    }];
  });
}
