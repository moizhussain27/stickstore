import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateBestFreeUnits, evaluateCart } from "./engine.ts";

/** Synthetic test catalogue with explicit prices (never shipped to app — test fixture only). */
const promotions = [
  {
    id: "p1",
    name: "Buy 1 Get 1 Free",
    description: null,
    buyQuantity: 1,
    freeQuantity: 1,
    productIds: ["prd_ca4", "prd_ca5", "prd_wanted", "prd_hex", "prd_kc", "prd_a4", "prd_a5"],
  },
  {
    id: "p10",
    name: "Buy 10 Get 20 Free",
    description: null,
    buyQuantity: 10,
    freeQuantity: 20,
    productIds: ["prd_ca4", "prd_ca5", "prd_wanted", "prd_hex", "prd_kc", "prd_a4", "prd_a5"],
  },
  {
    id: "p20",
    name: "Buy 20 Get 45 Free",
    description: null,
    buyQuantity: 20,
    freeQuantity: 45,
    productIds: ["prd_ca4", "prd_ca5", "prd_wanted", "prd_hex", "prd_kc", "prd_a4", "prd_a5"],
  },
];

function makeProduct(id, name, promoGroup, basePrice, variants) {
  return {
    id,
    slug: id,
    name,
    tagline: null,
    description: null,
    categoryId: "cat_1",
    categorySlug: "cat",
    categoryName: "Category",
    basePrice,
    compareAtPrice: null,
    promoGroup,
    isCustomizable: false,
    isFeatured: false,
    isBestseller: false,
    images: [],
    variants: variants ?? [
      { id: `var_${id}`, name: "Standard", sku: id, options: {}, price: null, trackStock: false, stock: 0, sortOrder: 0 },
    ],
  };
}

const products = [
  makeProduct("prd_ca4", "Custom A4 Poster", "custom-a4", 200),
  makeProduct("prd_ca5", "Custom A5 Poster", "custom-a5", 120),
  makeProduct("prd_wanted", "Custom Wanted Poster", "wanted", 250),
  makeProduct("prd_hex", "Custom Hexagon Poster", "hexagon", 180),
  makeProduct("prd_a4", "A4 Poster", "a4", 150),
  makeProduct("prd_a5", "A5 Poster", "a5", 100),
  makeProduct("prd_kc", "Keychain / PVC Card", "keychain", 100, [
    { id: "var_kc_norm", name: "Without chain · Normal", sku: "KC-N", options: {}, price: 100, trackStock: false, stock: 0, sortOrder: 0 },
    { id: "var_kc_lam", name: "With chain · Laminated", sku: "KC-L", options: {}, price: 150, trackStock: false, stock: 0, sortOrder: 1 },
  ]),
  makeProduct("prd_color", "Coloring Book Pack", null, 500),
  makeProduct("prd_mix", "Mix Pack — 21 Posters", null, 1200),
  makeProduct("prd_stick", "Sticker Pack", null, 400),
  makeProduct("prd_unpriced", "Unpriced Custom A4", "custom-a4", null),
  makeProduct("prd_limited", "Limited Poster", "a4", 150, [
    { id: "var_limited", name: "Standard", sku: "LIM", options: {}, price: 150, trackStock: true, stock: 5, sortOrder: 0 },
  ]),
];

// Include prd_limited in promotions for stock test
promotions.forEach((p) => p.productIds.push("prd_limited", "prd_unpriced"));

describe("calculateBestFreeUnits", () => {
  it("calculates exact optimal free units across Buy 1/10/20 tiers", () => {
    assert.equal(calculateBestFreeUnits(1, promotions).freeUnits, 1);
    assert.equal(calculateBestFreeUnits(5, promotions).freeUnits, 5);
    assert.equal(calculateBestFreeUnits(9, promotions).freeUnits, 9);
    assert.equal(calculateBestFreeUnits(10, promotions).freeUnits, 20);
    assert.equal(calculateBestFreeUnits(11, promotions).freeUnits, 21);
    assert.equal(calculateBestFreeUnits(19, promotions).freeUnits, 29);
    assert.equal(calculateBestFreeUnits(20, promotions).freeUnits, 45);
    assert.equal(calculateBestFreeUnits(25, promotions).freeUnits, 50);
    assert.equal(calculateBestFreeUnits(30, promotions).freeUnits, 65);
    assert.equal(calculateBestFreeUnits(40, promotions).freeUnits, 90);
  });
});

describe("evaluateCart — strict promotion rules", () => {
  it("applies Buy 1 Get 1 Free to eligible A4 poster and calculates totals accurately", () => {
    const res = evaluateCart([{ variantId: "var_prd_ca4", quantity: 1 }], products, promotions);
    assert.equal(res.canCheckout, true);
    assert.equal(res.totals.paidItemCount, 1);
    assert.equal(res.totals.freeItemCount, 1);
    assert.equal(res.totals.totalItemCount, 2);
    assert.equal(res.totals.grossSubtotal, 400);
    assert.equal(res.totals.discountTotal, 200);
    assert.equal(res.totals.payableSubtotal, 200);
    assert.equal(res.freeItems.length, 1);
    assert.equal(res.freeItems[0].productId, "prd_ca4");
    assert.equal(res.freeItems[0].quantity, 1);
  });

  it("NEVER mixes A4 and A5 posters to hit a higher tier", () => {
    // 5 A4 + 5 A5 = 10 total posters, MUST NOT trigger Buy 10 Get 20!
    const res = evaluateCart(
      [
        { variantId: "var_prd_ca4", quantity: 5 },
        { variantId: "var_prd_ca5", quantity: 5 },
      ],
      products,
      promotions,
    );
    assert.equal(res.totals.paidItemCount, 10);
    assert.equal(res.totals.freeItemCount, 10); // 5 free A4 + 5 free A5, NOT 20!
    assert.equal(res.freeItems.length, 2);
    assert.equal(res.freeItems.find((f) => f.productId === "prd_ca4")?.quantity, 5);
    assert.equal(res.freeItems.find((f) => f.productId === "prd_ca5")?.quantity, 5);
  });

  it("NEVER mixes Wanted and Hexagon posters, or Keychains and Posters", () => {
    const res = evaluateCart(
      [
        { variantId: "var_prd_wanted", quantity: 6 },
        { variantId: "var_prd_hex", quantity: 6 },
        { variantId: "var_kc_norm", quantity: 8 },
      ],
      products,
      promotions,
    );
    // Paid = 20 across 3 different types -> MUST NOT trigger Buy 20 Get 45!
    assert.equal(res.totals.freeItemCount, 20); // 6 Wanted + 6 Hexagon + 8 Keychains
    assert.equal(res.freeItems.find((f) => f.productId === "prd_wanted")?.quantity, 6);
    assert.equal(res.freeItems.find((f) => f.productId === "prd_hex")?.quantity, 6);
    assert.equal(res.freeItems.find((f) => f.productId === "prd_kc")?.quantity, 8);
  });

  it("excludes Coloring Books, Mix Packs, and Sticker Packs completely", () => {
    const res = evaluateCart(
      [
        { variantId: "var_prd_color", quantity: 10 },
        { variantId: "var_prd_mix", quantity: 10 },
        { variantId: "var_prd_stick", quantity: 20 },
      ],
      products,
      promotions,
    );
    assert.equal(res.totals.freeItemCount, 0);
    assert.equal(res.freeItems.length, 0);
    assert.equal(res.totals.discountTotal, 0);
    assert.equal(res.totals.payableSubtotal, 10 * 500 + 10 * 1200 + 20 * 400);
  });

  it("combines variants of the SAME eligible product and allocates free items to lowest-priced variant", () => {
    const res = evaluateCart(
      [
        { variantId: "var_kc_lam", quantity: 6 }, // 6 * 150 = 900
        { variantId: "var_kc_norm", quantity: 4 }, // 4 * 100 = 400
      ],
      products,
      promotions,
    );
    assert.equal(res.totals.paidItemCount, 10);
    assert.equal(res.totals.freeItemCount, 20);
    assert.equal(res.freeItems[0].variantId, "var_kc_norm");
    assert.equal(res.freeItems[0].unitValue, 100);
    assert.equal(res.totals.discountTotal, 2000);
    assert.equal(res.totals.payableSubtotal, 1300);
  });

  it("blocks checkout when any item is unpriced while still calculating free units", () => {
    const res = evaluateCart([{ variantId: "var_prd_unpriced", quantity: 10 }], products, promotions);
    assert.equal(res.totals.freeItemCount, 20);
    assert.equal(res.hasUnpricedItems, true);
    assert.equal(res.canCheckout, false);
    assert.ok(res.issues.some((i) => i.code === "PRICE_NOT_CONFIGURED"));
  });

  it("validates tracked inventory against paid + free physical quantity", () => {
    // Stock is 5. Buying 3 unlocks 3 free -> needs 6 physical units -> INSUFFICIENT_STOCK
    const res = evaluateCart([{ variantId: "var_limited", quantity: 3 }], products, promotions);
    assert.equal(res.hasStockErrors, true);
    assert.equal(res.canCheckout, false);
    assert.ok(res.issues.some((i) => i.code === "INSUFFICIENT_STOCK"));

    // Buying 2 unlocks 2 free -> needs 4 physical units <= 5 -> OK
    const okRes = evaluateCart([{ variantId: "var_limited", quantity: 2 }], products, promotions);
    assert.equal(okRes.hasStockErrors, false);
    assert.equal(okRes.canCheckout, true);
  });

  it("calculates shipping fee and free-shipping threshold", () => {
    const withFee = evaluateCart([{ variantId: "var_prd_ca4", quantity: 1 }], products, promotions, {
      shippingFee: 250,
      freeShippingThreshold: 1000,
    });
    assert.equal(withFee.totals.shippingTotal, 250);
    assert.equal(withFee.totals.finalTotal, 450);

    const freeShip = evaluateCart([{ variantId: "var_prd_ca4", quantity: 5 }], products, promotions, {
      shippingFee: 250,
      freeShippingThreshold: 1000,
    });
    assert.equal(freeShip.totals.shippingTotal, 0);
    assert.equal(freeShip.totals.finalTotal, 1000);
  });

  it("provides accurate next-tier upsell hints", () => {
    const res = evaluateCart([{ variantId: "var_prd_ca4", quantity: 8 }], products, promotions);
    assert.equal(res.nextTierHints.length, 1);
    assert.equal(res.nextTierHints[0].neededMorePaid, 2);
    assert.equal(res.nextTierHints[0].targetBuyQuantity, 10);
    assert.equal(res.nextTierHints[0].extraFreeGained, 12); // jumps from 8 free -> 20 free
  });
});
