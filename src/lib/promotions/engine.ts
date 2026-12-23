import type { Product, Promotion } from "@/types/catalog";

/**
 * STICKSTORE Centralized Promotion & Cart Pricing Engine
 * ────────────────────────────────────────────────────────────────────────────
 * Single source of truth for all promotional offers and cart totals.
 *
 * STRICT RULES:
 * 1. Offers ONLY apply to products that:
 *    - have a non-null `promoGroup` (explicit product type), AND
 *    - are explicitly attached to an active `Promotion` (`promotion.productIds`).
 * 2. Excluded products are never eligible: Mix Packs have `promoGroup = null`, and Coloring
 *    Books and Name Slips have a group only for their price from five on, with no offer attached.
 * 3. MIX & MATCH: eligibility is calculated per offer group (promoGroup + size),
 *    pooling every design of that type — Frieza A4 + Gohan A4 count together —
 *    but NEVER across different product types or sizes:
 *    - A4 cannot unlock A5, A5 cannot unlock A4.
 *    - Wanted cannot unlock Hexagon.
 *    - Keychains cannot unlock posters.
 *    - Different eligible product types always calculate independently.
 * 4. Free items always match the purchased product type — and, for products sold
 *    in sizes (a "Size" variant option such as A4 / A5), the purchased size:
 *    A4 unlocks free A4, A5 unlocks free A5, never across sizes.
 * 5. The customer chooses every item (so a free poster is a design they picked, not an
 *    automatic duplicate). For N items in a group, the engine finds the FEWEST paid items
 *    whose best tier combination (unbounded-knapsack DP) covers the rest; the cheapest
 *    items in the group are the free ones. Any 2 → pay 1; any 30 → pay 10; any 65 → pay 20.
 * 6. Server-side callers pass ONLY `{ variantId, quantity }` from the client
 *    and compute all prices, free quantities, discounts, and totals from
 *    authoritative catalogue records.
 */

export type CartLineInput = {
  variantId: string;
  quantity: number;
};

export type PaymentMethod = "cod" | "bank_transfer";

export type StoreShippingSettings = {
  /** Delivery charge for Cash on Delivery. */
  shippingFee: number;
  /** Delivery charge for bank transfer (falls back to the COD charge). */
  bankTransferFee?: number | null;
  /** Security fee sent before a COD order is printed, taken off what the rider collects. */
  codAdvance?: number;
  /** Cash on Delivery orders at or above this ship free. */
  freeShippingThreshold: number | null;
  /** Smallest order accepted: what the customer pays for items, before delivery. */
  minOrderTotal?: number;
  /** Bank transfer orders at or above this ship free (falls back to the COD amount). */
  bankTransferFreeThreshold?: number | null;
  /** True once the store's bank details are saved in Admin → Settings. */
  bankTransferEnabled?: boolean;
};

export type AppliedPromotionTier = {
  promotionId: string;
  promotionName: string;
  buyQuantity: number;
  freeQuantity: number;
  timesApplied: number;
  totalFreeUnits: number;
};

export type CartIssueCode =
  | "ITEM_NOT_FOUND"
  | "PRICE_NOT_CONFIGURED"
  | "OUT_OF_STOCK"
  | "INSUFFICIENT_STOCK"
  | "BELOW_MINIMUM";

export type CartIssue = {
  code: CartIssueCode;
  variantId?: string;
  productName?: string;
  message: string;
};

export type EvaluatedCartLine = {
  productId: string;
  productSlug: string;
  productName: string;
  categoryName: string;
  categorySlug: string;
  variantId: string;
  variantName: string;
  promoGroup: string | null;
  /** Print size from the variant's "Size" option (e.g. "A4"), or null. */
  size: string | null;
  imageUrl: string | null;
  isCustomizable: boolean;
  unitPrice: number | null;
  /** Catalogue price of one, before the lower price for a set of coloring books or name slips. */
  listPrice: number | null;
  paidQuantity: number;
  freeQuantity: number;
  totalQuantity: number;
  /** Gross retail value of (paid + free) items. Null if unpriced. */
  grossLineTotal: number | null;
  /** What free items and set prices take off. Null if unpriced. */
  discountLineTotal: number | null;
  /** Payable amount for this line (`paidQuantity * unitPrice`). Null if unpriced. */
  payableLineTotal: number | null;
  appliedPromotions: AppliedPromotionTier[];
  trackStock: boolean;
  availableStock: number | null;
  eligibleForOffers: boolean;
};

export type EvaluatedFreeItem = {
  key: string;
  productId: string;
  productSlug: string;
  productName: string;
  variantId: string;
  variantName: string;
  promoGroup: string;
  imageUrl: string | null;
  quantity: number;
  unitValue: number | null;
  totalValue: number | null;
  appliedPromotions: AppliedPromotionTier[];
  summaryLabel: string;
};

export type NextTierHint = {
  productId: string;
  productSlug: string;
  /** Group label, e.g. "A4 posters", "Wanted posters", "keychains". */
  productName: string;
  promoGroup: string;
  /** Where to pick more designs (the category, set to the same size, or the product page for custom prints). */
  browseHref: string;
  currentQuantity: number;
  currentFreeQuantity: number;
  /** Items to add to reach the next step. */
  addMore: number;
  /** True when every one of those `addMore` items would be free. */
  nextAreFree: boolean;
  targetFreeQuantity: number;
  extraFreeGained: number;
  promotionName: string;
};

export type CartEvaluation = {
  items: EvaluatedCartLine[];
  freeItems: EvaluatedFreeItem[];
  nextTierHints: NextTierHint[];
  totals: {
    paidItemCount: number;
    freeItemCount: number;
    totalItemCount: number;
    grossSubtotal: number;
    discountTotal: number;
    payableSubtotal: number;
    shippingTotal: number;
    finalTotal: number;
  };
  /** Delivery charge for this bag under each payment method, with the rules behind it. */
  delivery: {
    cod: number;
    bankTransfer: number;
    fee: number;
    bankFee: number;
    codAdvance: number;
    codFreeFrom: number | null;
    bankTransferFreeFrom: number | null;
    bankTransferEnabled: boolean;
  };
  /** Minimum order: `missing` is how much more to add (0 once reached). */
  minOrder: { required: number; missing: number };
  issues: CartIssue[];
  hasUnpricedItems: boolean;
  hasStockErrors: boolean;
  canCheckout: boolean;
};

const MAX_QTY_PER_LINE = 500;

/**
 * Coloring books sell one by one at their catalogue price. From BOOK_SET books on, in any mix
 * of titles, every book costs BOOK_SET_PRICE and the order comes with a free color box.
 */
export const COLORING_GROUP = "coloring-book";
export const BOOK_SET = 5;
export const BOOK_SET_PRICE = 270;

/** Name slip sheets work the same way: any SLIP_SET sheets cost Rs 900 (Rs 180 each), and so does every further one. */
export const SLIP_GROUP = "name-slip";
export const SLIP_SET = 5;
export const SLIP_SET_PRICE = 180;

/** Product groups with a lower price for a set, in any mix of designs. */
const SETS: Record<string, { count: number; price: number }> = {
  [COLORING_GROUP]: { count: BOOK_SET, price: BOOK_SET_PRICE },
  [SLIP_GROUP]: { count: SLIP_SET, price: SLIP_SET_PRICE },
};

/** What one item of a group costs when the order has `count` of that group. */
function setPrice(group: string | null, price: number, count: number) {
  const set = group ? SETS[group] : undefined;
  return set && count >= set.count ? Math.min(price, set.price) : price;
}

/** What one coloring book costs when the order has `count` of them. */
export const bookPrice = (price: number, count: number) => setPrice(COLORING_GROUP, price, count);

const rupees = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** The variant's print size (its "Size" option, any letter case), or null when the product has no sizes. */
export function variantSize(options: Record<string, string> | null | undefined): string | null {
  if (!options) return null;
  const key = Object.keys(options).find((k) => k.trim().toLowerCase() === "size");
  const value = key ? options[key]?.trim() : "";
  return value ? value : null;
}

/**
 * The photo for a chosen variant: the one whose description names a chosen option ("… with
 * chain" / "… without chain"). Products whose photos don't name options use their first photo.
 */
export function variantImage<I extends { url: string; alt: string | null }>(
  product: { images: I[]; variants: { options: Record<string, string> }[] },
  options: Record<string, string> | null | undefined,
): I | undefined {
  for (const [name, value] of Object.entries(options ?? {})) {
    if (new Set(product.variants.map((v) => v.options[name])).size < 2) continue;
    const named = product.images.filter((i) => i.alt?.toLowerCase().includes(value.toLowerCase()));
    // "Sticker 1" must not pick up the photo of "Sticker 12".
    const exact = named.find((i) => i.alt?.toLowerCase() === value.toLowerCase());
    if (named.length > 0 && named.length < product.images.length) return exact ?? named[0];
  }
  return product.images[0];
}

/**
 * Offer group for a purchased variant: the product's promo group, narrowed to the
 * variant's size when it has one ("poster" + A5 → "poster:a5"). Each group calculates
 * its offers independently.
 */
export function offerGroupFor(promoGroup: string | null, options: Record<string, string> | null | undefined): string | null {
  if (!promoGroup) return null;
  const size = variantSize(options);
  return size ? `${promoGroup}:${size.toLowerCase()}` : promoGroup;
}

/**
 * Mix & match split: N items of one offer group → the fewest paid items whose best tier
 * combination covers the rest. P + bestFree(P) never decreases as P grows, so binary search.
 */
export function splitMixAndMatch(
  totalUnits: number,
  tiers: Promotion[],
): { paid: number; free: number; applied: AppliedPromotionTier[] } {
  const n = Math.max(0, Math.floor(totalUnits));
  if (n === 0) return { paid: 0, free: 0, applied: [] };
  let lo = 1;
  let hi = n;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (mid + calculateBestFreeUnits(mid, tiers).freeUnits >= n) hi = mid;
    else lo = mid + 1;
  }
  const best = calculateBestFreeUnits(lo, tiers);
  const free = Math.min(n - lo, best.freeUnits);
  return { paid: n - free, free, applied: free > 0 ? best.applied : [] };
}

const GROUP_LABELS: Record<string, string> = {
  "custom-a4": "custom A4 posters",
  "custom-a5": "custom A5 posters",
  wanted: "Wanted posters",
  hexagon: "Hexagon posters",
  keychain: "keychains",
  sticker: "stickers",
  a4: "A4 posters",
  a5: "A5 posters",
};

/** Human label for an offer group ("poster:a4" → "A4 posters"). */
export function offerGroupLabel(group: string | null, fallback = "items"): string {
  if (!group) return fallback;
  if (GROUP_LABELS[group]) return GROUP_LABELS[group];
  const [base, size] = group.split(":");
  if (size) return `${size.toUpperCase()} ${GROUP_LABELS[base] ?? `${base.replace(/-/g, " ")}s`}`;
  return GROUP_LABELS[base] ?? fallback;
}

/** An offer group's label for a number of items: 1 → "keychain", 2 → "keychains". */
export const offerLabelForCount = (label: string, count: number) => (count === 1 ? label.replace(/s$/, "") : label);

/**
 * Given a paid quantity `paidQty` and the active promotion tiers eligible for a
 * single product type, compute the exact optimal combination of tiers that
 * maximizes free units (unbounded knapsack DP).
 */
export function calculateBestFreeUnits(
  paidQty: number,
  tiers: Promotion[],
): { freeUnits: number; applied: AppliedPromotionTier[] } {
  const validTiers = tiers
    .filter((t) => t.buyQuantity > 0 && t.freeQuantity > 0)
    // Prefer larger buyQuantity when free counts tie (e.g., 1× Buy 10 Get 20 over 10× smaller tiers)
    .sort((a, b) => b.buyQuantity - a.buyQuantity);

  if (paidQty <= 0 || validTiers.length === 0) {
    return { freeUnits: 0, applied: [] };
  }

  const dp = new Int32Array(paidQty + 1);
  const choice = new Int32Array(paidQty + 1).fill(-1);

  for (let q = 1; q <= paidQty; q++) {
    // Option 0: leave 1 unit unmatched (carry forward q - 1)
    dp[q] = dp[q - 1];
    choice[q] = -1;

    for (let i = 0; i < validTiers.length; i++) {
      const t = validTiers[i];
      if (t.buyQuantity <= q) {
        const candidate = dp[q - t.buyQuantity] + t.freeQuantity;
        if (candidate > dp[q]) {
          dp[q] = candidate;
          choice[q] = i;
        }
      }
    }
  }

  const counts = new Map<number, number>();
  let rem = paidQty;
  while (rem > 0) {
    const idx = choice[rem];
    if (idx === -1) {
      rem -= 1;
    } else {
      counts.set(idx, (counts.get(idx) ?? 0) + 1);
      rem -= validTiers[idx].buyQuantity;
    }
  }

  const applied: AppliedPromotionTier[] = Array.from(counts.entries())
    .sort(([a], [b]) => validTiers[b].buyQuantity - validTiers[a].buyQuantity)
    .map(([idx, timesApplied]) => {
      const t = validTiers[idx];
      return {
        promotionId: t.id,
        promotionName: t.name,
        buyQuantity: t.buyQuantity,
        freeQuantity: t.freeQuantity,
        timesApplied,
        totalFreeUnits: timesApplied * t.freeQuantity,
      };
    });

  return { freeUnits: dp[paidQty], applied };
}

function summarizeApplied(applied: AppliedPromotionTier[]): string {
  if (applied.length === 0) return "";
  return applied
    .map((a) => (a.timesApplied > 1 ? `${a.timesApplied}× ${a.promotionName}` : a.promotionName))
    .join(" + ");
}

/**
 * Evaluate a cart exclusively against authoritative products, active promotions,
 * and shipping settings. Safe for both server-side validation and tests.
 */
export function evaluateCart(
  rawInputs: CartLineInput[],
  products: Product[],
  promotions: Promotion[],
  shippingSettings: StoreShippingSettings = { shippingFee: 0, freeShippingThreshold: null },
  paymentMethod: PaymentMethod = "cod",
): CartEvaluation {
  const issues: CartIssue[] = [];

  // Index variants -> (product, variant)
  const variantIndex = new Map<string, { product: Product; variant: Product["variants"][number] }>();
  for (const product of products) {
    for (const variant of product.variants) {
      variantIndex.set(variant.id, { product, variant });
    }
  }

  // Merge duplicate variantIds from input and sanitize quantities
  const merged = new Map<string, number>();
  for (const input of rawInputs) {
    if (!input || typeof input.variantId !== "string") continue;
    const q = Math.floor(Number(input.quantity));
    if (!Number.isFinite(q) || q <= 0) continue;
    const prev = merged.get(input.variantId) ?? 0;
    merged.set(input.variantId, Math.min(MAX_QTY_PER_LINE, prev + q));
  }

  const groupCount = new Map<string, number>();
  for (const [id, q] of merged) {
    const group = variantIndex.get(id)?.product.promoGroup;
    if (group) groupCount.set(group, (groupCount.get(group) ?? 0) + q);
  }
  const lines: EvaluatedCartLine[] = [];

  for (const [variantId, paidQuantity] of merged.entries()) {
    const match = variantIndex.get(variantId);
    if (!match) {
      issues.push({
        code: "ITEM_NOT_FOUND",
        variantId,
        message: "One of the items in your bag is no longer available.",
      });
      continue;
    }

    const { product, variant } = match;
    const listPrice = variant.price ?? product.basePrice;
    const unitPrice = listPrice !== null ? setPrice(product.promoGroup, listPrice, groupCount.get(product.promoGroup ?? "") ?? 0) : null;
    const eligiblePromos = product.promoGroup
      ? promotions.filter((pr) => pr.productIds.includes(product.id))
      : [];

    lines.push({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      categoryName: product.categoryName,
      categorySlug: product.categorySlug,
      variantId: variant.id,
      variantName: variant.name,
      promoGroup: offerGroupFor(product.promoGroup, variant.options),
      size: variantSize(variant.options),
      imageUrl: variantImage(product, variant.options)?.url ?? null,
      isCustomizable: product.isCustomizable,
      unitPrice,
      listPrice,
      paidQuantity,
      freeQuantity: 0,
      totalQuantity: paidQuantity,
      grossLineTotal: listPrice !== null ? roundMoney(listPrice * paidQuantity) : null,
      discountLineTotal: listPrice !== null && unitPrice !== null ? roundMoney((listPrice - unitPrice) * paidQuantity) : null,
      payableLineTotal: unitPrice !== null ? roundMoney(unitPrice * paidQuantity) : null,
      appliedPromotions: [],
      trackStock: variant.trackStock,
      availableStock: variant.trackStock ? variant.stock : null,
      eligibleForOffers: Boolean(product.promoGroup && eligiblePromos.length > 0),
    });
  }

  // MIX & MATCH: pool every design of the same offer group (type + size) — Frieza A4 and
  // Gohan A4 count together — while different types and sizes NEVER mix.
  const buckets = new Map<string, EvaluatedCartLine[]>();
  for (const line of lines) {
    if (!line.eligibleForOffers || !line.promoGroup) continue;
    const arr = buckets.get(line.promoGroup) ?? [];
    arr.push(line);
    buckets.set(line.promoGroup, arr);
  }

  const freeItems: EvaluatedFreeItem[] = [];
  const nextTierHints: NextTierHint[] = [];

  for (const [promoGroup, bucketLines] of buckets.entries()) {
    // Only tiers every product in the group takes part in.
    const tiers = promotions.filter((pr) => bucketLines.every((l) => pr.productIds.includes(l.productId)));
    if (tiers.length === 0) continue;

    const groupUnits = bucketLines.reduce((sum, l) => sum + l.totalQuantity, 0);
    const { free, applied } = splitMixAndMatch(groupUnits, tiers);
    const summaryLabel = summarizeApplied(applied);

    // The cheapest items in the group are the free ones (stops price arbitrage).
    let remaining = free;
    const byPrice = [...bucketLines].sort(
      (a, b) => (a.unitPrice ?? Number.POSITIVE_INFINITY) - (b.unitPrice ?? Number.POSITIVE_INFINITY),
    );
    for (const line of byPrice) {
      if (remaining <= 0) break;
      const lineFree = Math.min(remaining, line.totalQuantity);
      remaining -= lineFree;
      line.freeQuantity = lineFree;
      line.paidQuantity = line.totalQuantity - lineFree;
      line.appliedPromotions = applied;
      if (line.unitPrice !== null) {
        line.payableLineTotal = roundMoney(line.unitPrice * line.paidQuantity);
        line.discountLineTotal = roundMoney((line.grossLineTotal ?? 0) - line.payableLineTotal);
      }
      freeItems.push({
        key: `free::${line.variantId}`,
        productId: line.productId,
        productSlug: line.productSlug,
        productName: line.productName,
        variantId: line.variantId,
        variantName: line.variantName,
        promoGroup,
        imageUrl: line.imageUrl,
        quantity: lineFree,
        unitValue: line.unitPrice,
        totalValue: line.unitPrice !== null ? roundMoney(line.unitPrice * lineFree) : null,
        appliedPromotions: applied,
        summaryLabel,
      });
    }

    // Nudge: either "the next N are free", or how many more reach the next tier.
    const sample = bucketLines[0];
    const base = {
      productId: sample.productId,
      productSlug: sample.productSlug,
      productName: offerGroupLabel(promoGroup, sample.productName),
      promoGroup,
      browseHref: sample.isCustomizable ? `/product/${sample.productSlug}` : `/category/${sample.categorySlug}${sample.size ? `?size=${encodeURIComponent(sample.size)}` : ""}`,
      currentQuantity: groupUnits,
      currentFreeQuantity: free,
    };
    const paidNow = groupUnits - free;
    let freeAdds = 0;
    while (freeAdds < 200 && splitMixAndMatch(groupUnits + freeAdds + 1, tiers).paid === paidNow) freeAdds++;
    if (freeAdds > 0) {
      const tier = calculateBestFreeUnits(paidNow, tiers).applied[0];
      nextTierHints.push({
        ...base,
        addMore: freeAdds,
        nextAreFree: true,
        targetFreeQuantity: free + freeAdds,
        extraFreeGained: freeAdds,
        promotionName: tier?.promotionName ?? tiers[0].name,
      });
    } else {
      const nextTier = [...tiers].sort((a, b) => a.buyQuantity - b.buyQuantity).find((t) => t.buyQuantity > paidNow);
      if (nextTier) {
        const targetFree = calculateBestFreeUnits(nextTier.buyQuantity, tiers).freeUnits;
        const targetUnits = nextTier.buyQuantity + targetFree;
        if (targetFree > free && targetUnits > groupUnits) {
          nextTierHints.push({
            ...base,
            addMore: targetUnits - groupUnits,
            nextAreFree: false,
            targetFreeQuantity: targetFree,
            extraFreeGained: targetFree - free,
            promotionName: nextTier.name,
          });
        }
      }
    }
  }

  // Validate pricing and stock (including free units for tracked inventory!)
  let hasUnpricedItems = false;
  let hasStockErrors = false;

  for (const line of lines) {
    if (line.unitPrice === null) {
      hasUnpricedItems = true;
      issues.push({
        code: "PRICE_NOT_CONFIGURED",
        variantId: line.variantId,
        productName: line.productName,
        message: `${line.productName} does not have a price configured yet.`,
      });
    }
    if (line.trackStock && line.availableStock !== null) {
      if (line.availableStock <= 0) {
        hasStockErrors = true;
        issues.push({
          code: "OUT_OF_STOCK",
          variantId: line.variantId,
          productName: line.productName,
          message: `${line.productName} (${line.variantName}) is currently out of stock.`,
        });
      } else if (line.totalQuantity > line.availableStock) {
        hasStockErrors = true;
        issues.push({
          code: "INSUFFICIENT_STOCK",
          variantId: line.variantId,
          productName: line.productName,
          message: `Only ${line.availableStock} left for ${line.productName} (${line.variantName}) — your bag requires ${line.totalQuantity} including free offer items.`,
        });
      }
    }
  }

  const paidItemCount = lines.reduce((sum, l) => sum + l.paidQuantity, 0);
  const freeItemCount = lines.reduce((sum, l) => sum + l.freeQuantity, 0);
  const totalItemCount = paidItemCount + freeItemCount;

  const grossSubtotal = roundMoney(lines.reduce((sum, l) => sum + (l.grossLineTotal ?? 0), 0));
  const discountTotal = roundMoney(lines.reduce((sum, l) => sum + (l.discountLineTotal ?? 0), 0));
  const payableSubtotal = roundMoney(grossSubtotal - discountTotal);

  // Delivery and the minimum order both look at what the customer pays for items after free ones.
  const priced = lines.length > 0 && !hasUnpricedItems;
  const fee = roundMoney(Math.max(0, shippingSettings.shippingFee));
  const codFreeFrom = shippingSettings.freeShippingThreshold;
  const bankTransferFreeFrom = shippingSettings.bankTransferFreeThreshold ?? codFreeFrom;
  const bankFee = roundMoney(Math.max(0, shippingSettings.bankTransferFee ?? shippingSettings.shippingFee));
  const deliveryFor = (charge: number, freeFrom: number | null) =>
    !priced || (freeFrom !== null && payableSubtotal >= freeFrom) ? 0 : charge;
  const delivery = {
    cod: deliveryFor(fee, codFreeFrom),
    bankTransfer: deliveryFor(bankFee, bankTransferFreeFrom),
    fee,
    bankFee,
    codAdvance: roundMoney(Math.max(0, shippingSettings.codAdvance ?? 0)),
    codFreeFrom,
    bankTransferFreeFrom,
    bankTransferEnabled: shippingSettings.bankTransferEnabled ?? false,
  };
  const shippingTotal = paymentMethod === "bank_transfer" ? delivery.bankTransfer : delivery.cod;

  const required = Math.max(0, shippingSettings.minOrderTotal ?? 0);
  const missing = priced ? roundMoney(Math.max(0, required - payableSubtotal)) : 0;
  if (missing > 0) {
    issues.push({
      code: "BELOW_MINIMUM",
      message: `Minimum order is ${rupees(required)}. Add ${rupees(missing)} more to check out.`,
    });
  }

  const finalTotal = roundMoney(payableSubtotal + shippingTotal);

  return {
    items: lines,
    freeItems,
    nextTierHints,
    totals: {
      paidItemCount,
      freeItemCount,
      totalItemCount,
      grossSubtotal,
      discountTotal,
      payableSubtotal,
      shippingTotal,
      finalTotal,
    },
    delivery,
    minOrder: { required, missing },
    issues,
    hasUnpricedItems,
    hasStockErrors,
    canCheckout: lines.length > 0 && !hasUnpricedItems && !hasStockErrors && missing === 0,
  };
}
