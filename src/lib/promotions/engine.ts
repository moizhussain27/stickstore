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
 * 2. Excluded products (Coloring Books, Mix Packs, Sticker Packs) have
 *    `promoGroup = null` and are never eligible.
 * 3. Eligibility is calculated strictly per `(productId, promoGroup)` bucket —
 *    NEVER across different product types:
 *    - A4 cannot unlock A5, A5 cannot unlock A4.
 *    - Wanted cannot unlock Hexagon.
 *    - Keychains cannot unlock posters.
 *    - Different eligible product types always calculate independently.
 * 4. Free items always match the purchased product type.
 * 5. Unbounded-knapsack DP finds the exact maximum free quantity from the
 *    currently active promotion tiers (e.g. Buy 1 Get 1, Buy 10 Get 20, Buy 20 Get 45).
 * 6. Server-side callers pass ONLY `{ variantId, quantity }` from the client
 *    and compute all prices, free quantities, discounts, and totals from
 *    authoritative catalogue records.
 */

export type CartLineInput = {
  variantId: string;
  quantity: number;
};

export type StoreShippingSettings = {
  shippingFee: number;
  freeShippingThreshold: number | null;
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
  | "INSUFFICIENT_STOCK";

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
  variantId: string;
  variantName: string;
  promoGroup: string | null;
  imageUrl: string | null;
  isCustomizable: boolean;
  unitPrice: number | null;
  paidQuantity: number;
  freeQuantity: number;
  totalQuantity: number;
  /** Gross retail value of (paid + free) items. Null if unpriced. */
  grossLineTotal: number | null;
  /** Discount value granted by free items. Null if unpriced. */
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
  productName: string;
  promoGroup: string;
  currentPaidQuantity: number;
  currentFreeQuantity: number;
  neededMorePaid: number;
  targetBuyQuantity: number;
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
  issues: CartIssue[];
  hasUnpricedItems: boolean;
  hasStockErrors: boolean;
  canCheckout: boolean;
};

const MAX_QTY_PER_LINE = 500;

function roundMoney(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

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
    const unitPrice = variant.price ?? product.basePrice;
    const eligiblePromos = product.promoGroup
      ? promotions.filter((pr) => pr.productIds.includes(product.id))
      : [];

    lines.push({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      categoryName: product.categoryName,
      variantId: variant.id,
      variantName: variant.name,
      promoGroup: product.promoGroup,
      imageUrl: product.images[0]?.url ?? null,
      isCustomizable: product.isCustomizable,
      unitPrice,
      paidQuantity,
      freeQuantity: 0,
      totalQuantity: paidQuantity,
      grossLineTotal: unitPrice !== null ? roundMoney(unitPrice * paidQuantity) : null,
      discountLineTotal: unitPrice !== null ? 0 : null,
      payableLineTotal: unitPrice !== null ? roundMoney(unitPrice * paidQuantity) : null,
      appliedPromotions: [],
      trackStock: variant.trackStock,
      availableStock: variant.trackStock ? variant.stock : null,
      eligibleForOffers: Boolean(product.promoGroup && eligiblePromos.length > 0),
    });
  }

  // Group eligible lines strictly by (productId + promoGroup) so different
  // product types NEVER mix, while variants of the same eligible product combine cleanly.
  const buckets = new Map<string, EvaluatedCartLine[]>();
  for (const line of lines) {
    if (!line.eligibleForOffers || !line.promoGroup) continue;
    const bucketKey = `${line.productId}::${line.promoGroup}`;
    const arr = buckets.get(bucketKey) ?? [];
    arr.push(line);
    buckets.set(bucketKey, arr);
  }

  const freeItems: EvaluatedFreeItem[] = [];
  const nextTierHints: NextTierHint[] = [];

  for (const bucketLines of buckets.values()) {
    const sample = bucketLines[0];
    const promoGroup = sample.promoGroup!;
    const eligiblePromos = promotions.filter((pr) => pr.productIds.includes(sample.productId));
    const bucketPaidQty = bucketLines.reduce((sum, l) => sum + l.paidQuantity, 0);

    const { freeUnits, applied } = calculateBestFreeUnits(bucketPaidQty, eligiblePromos);

    if (freeUnits > 0) {
      // Assign free units to the lowest-priced purchased variant in this product bucket
      // (prevents price arbitrage across variants while matching the exact purchased product type).
      const targetLine = [...bucketLines].sort((a, b) => {
        const pa = a.unitPrice ?? Number.POSITIVE_INFINITY;
        const pb = b.unitPrice ?? Number.POSITIVE_INFINITY;
        return pa - pb;
      })[0];

      targetLine.freeQuantity = freeUnits;
      targetLine.totalQuantity = targetLine.paidQuantity + freeUnits;
      targetLine.appliedPromotions = applied;

      if (targetLine.unitPrice !== null) {
        targetLine.grossLineTotal = roundMoney(targetLine.unitPrice * targetLine.totalQuantity);
        targetLine.discountLineTotal = roundMoney(targetLine.unitPrice * freeUnits);
        targetLine.payableLineTotal = roundMoney(targetLine.unitPrice * targetLine.paidQuantity);
      }

      freeItems.push({
        key: `free::${targetLine.variantId}`,
        productId: targetLine.productId,
        productSlug: targetLine.productSlug,
        productName: targetLine.productName,
        variantId: targetLine.variantId,
        variantName: targetLine.variantName,
        promoGroup,
        imageUrl: targetLine.imageUrl,
        quantity: freeUnits,
        unitValue: targetLine.unitPrice,
        totalValue: targetLine.unitPrice !== null ? roundMoney(targetLine.unitPrice * freeUnits) : null,
        appliedPromotions: applied,
        summaryLabel: summarizeApplied(applied),
      });
    }

    // Compute a helpful next-tier nudge if a higher buyQuantity tier exists
    const higherTiers = eligiblePromos
      .filter((t) => t.buyQuantity > bucketPaidQty)
      .sort((a, b) => a.buyQuantity - b.buyQuantity);
    if (higherTiers.length > 0) {
      const nextTier = higherTiers[0];
      const nextCalc = calculateBestFreeUnits(nextTier.buyQuantity, eligiblePromos);
      const extraFreeGained = nextCalc.freeUnits - freeUnits;
      if (extraFreeGained > 0) {
        nextTierHints.push({
          productId: sample.productId,
          productSlug: sample.productSlug,
          productName: sample.productName,
          promoGroup,
          currentPaidQuantity: bucketPaidQty,
          currentFreeQuantity: freeUnits,
          neededMorePaid: nextTier.buyQuantity - bucketPaidQty,
          targetBuyQuantity: nextTier.buyQuantity,
          targetFreeQuantity: nextCalc.freeUnits,
          extraFreeGained,
          promotionName: nextTier.name,
        });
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

  let shippingTotal = 0;
  if (lines.length > 0 && !hasUnpricedItems) {
    const threshold = shippingSettings.freeShippingThreshold;
    if (threshold !== null && payableSubtotal >= threshold) {
      shippingTotal = 0;
    } else {
      shippingTotal = roundMoney(Math.max(0, shippingSettings.shippingFee));
    }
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
    issues,
    hasUnpricedItems,
    hasStockErrors,
    canCheckout: lines.length > 0 && !hasUnpricedItems && !hasStockErrors,
  };
}
