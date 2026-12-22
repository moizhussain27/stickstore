import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateBestFreeUnits, evaluateCart, splitMixAndMatch } from "./engine.ts";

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

// Design posters sold in A4 / A5 (mix & match within a size).
const design = (id, name) =>
  makeProduct(id, name, "poster", 300, [
    { id: `${id}_a4`, name: "A4", sku: null, options: { Size: "A4" }, price: null, trackStock: false, stock: 0, sortOrder: 0 },
    { id: `${id}_a5`, name: "A5", sku: null, options: { Size: "A5" }, price: 150, trackStock: false, stock: 0, sortOrder: 1 },
  ]);
const designs = [design("prd_frieza", "Frieza Arc Poster"), design("prd_gohan", "Gohan vs Cell Poster"), design("prd_vegeta", "Vegeta Poster")];
const catalogue = [...products, ...designs];
const promos = promotions.map((p) => ({ ...p, productIds: [...p.productIds, ...designs.map((d) => d.id)] }));
const cart = (...lines) => evaluateCart(lines.map(([variantId, quantity]) => ({ variantId, quantity })), catalogue, promos);

describe("calculateBestFreeUnits", () => {
  it("calculates exact optimal free units across Buy 1/10/20 tiers", () => {
    assert.equal(calculateBestFreeUnits(1, promotions).freeUnits, 1);
    assert.equal(calculateBestFreeUnits(9, promotions).freeUnits, 9);
    assert.equal(calculateBestFreeUnits(10, promotions).freeUnits, 20);
    assert.equal(calculateBestFreeUnits(11, promotions).freeUnits, 21);
    assert.equal(calculateBestFreeUnits(20, promotions).freeUnits, 45);
    assert.equal(calculateBestFreeUnits(30, promotions).freeUnits, 65);
  });
});

describe("splitMixAndMatch — fewest paid items covering the rest", () => {
  const table = [
    [1, 1, 0], [2, 1, 1], [3, 2, 1], [4, 2, 2], [19, 10, 9], [20, 10, 10],
    [30, 10, 20], [31, 11, 20], [64, 20, 44], [65, 20, 45], [66, 21, 45],
  ];
  for (const [n, paid, free] of table) {
    it(`${n} items → pay ${paid}, ${free} free`, () => {
      const r = splitMixAndMatch(n, promotions);
      assert.equal(r.paid, paid);
      assert.equal(r.free, free);
    });
  }
});

describe("evaluateCart — mix & match (the free one is a design the customer chose)", () => {
  it("one poster alone gets nothing free, and the bag nudges for one more design", () => {
    const res = cart(["prd_frieza_a4", 1]);
    assert.equal(res.totals.freeItemCount, 0);
    assert.equal(res.totals.payableSubtotal, 300);
    assert.equal(res.nextTierHints[0].nextAreFree, true);
    assert.equal(res.nextTierHints[0].addMore, 1);
    assert.equal(res.nextTierHints[0].productName, "A4 posters");
  });

  it("Frieza A4 + Gohan A4 → pay for one, the other is free", () => {
    const res = cart(["prd_frieza_a4", 1], ["prd_gohan_a4", 1]);
    assert.equal(res.totals.totalItemCount, 2);
    assert.equal(res.totals.paidItemCount, 1);
    assert.equal(res.totals.freeItemCount, 1);
    assert.equal(res.totals.payableSubtotal, 300);
    assert.equal(res.freeItems.length, 1);
  });

  for (const [size, unit] of [["a4", 300], ["a5", 150]]) {
    for (const [n, paid, free] of [[2, 1, 1], [30, 10, 20], [65, 20, 45]]) {
      it(`${size.toUpperCase()}: ${n} mixed designs → pay ${paid}, ${free} free`, () => {
        const a = Math.ceil(n / 3);
        const b = Math.ceil((n - a) / 2);
        const c = n - a - b;
        const lines = [["prd_frieza_" + size, a], ["prd_gohan_" + size, b]];
        if (c > 0) lines.push(["prd_vegeta_" + size, c]);
        const res = cart(...lines);
        assert.equal(res.totals.totalItemCount, n);
        assert.equal(res.totals.paidItemCount, paid);
        assert.equal(res.totals.freeItemCount, free);
        assert.equal(res.totals.payableSubtotal, paid * unit);
        assert.ok(res.freeItems.every((f) => f.promoGroup === `poster:${size}`));
      });
    }
  }

  it("NEVER pools A4 and A5 (1 A4 + 1 A5 → nothing free)", () => {
    const res = cart(["prd_frieza_a4", 1], ["prd_gohan_a5", 1]);
    assert.equal(res.totals.freeItemCount, 0);
    assert.equal(res.totals.payableSubtotal, 450);
  });

  it("NEVER mixes types: Wanted + Hexagon, custom A4 + custom A5, keychain + poster", () => {
    const res = cart(["var_prd_wanted", 1], ["var_prd_hex", 1], ["var_prd_ca4", 1], ["var_prd_ca5", 1], ["var_kc_norm", 1], ["prd_frieza_a4", 1]);
    assert.equal(res.totals.freeItemCount, 0);
  });

  it("custom prints, Wanted, Hexagon and keychains: 2 of the same type → 1 free", () => {
    for (const v of ["var_prd_ca4", "var_prd_ca5", "var_prd_wanted", "var_prd_hex", "var_kc_norm"]) {
      const res = cart([v, 2]);
      assert.equal(res.totals.paidItemCount, 1, v);
      assert.equal(res.totals.freeItemCount, 1, v);
    }
  });

  it("the cheapest item in the group is the free one", () => {
    const res = cart(["var_kc_lam", 1], ["var_kc_norm", 1]); // 150 + 100
    assert.equal(res.freeItems.length, 1);
    assert.equal(res.freeItems[0].variantId, "var_kc_norm");
    assert.equal(res.totals.payableSubtotal, 150);
    assert.equal(res.totals.discountTotal, 100);
  });

  it("excludes Coloring Books, Mix Packs and Sticker Packs completely", () => {
    const res = cart(["var_prd_color", 10], ["var_prd_mix", 10], ["var_prd_stick", 20]);
    assert.equal(res.totals.freeItemCount, 0);
    assert.equal(res.totals.payableSubtotal, 10 * 500 + 10 * 1200 + 20 * 400);
  });

  it("blocks checkout when an item is unpriced, while still calculating free units", () => {
    const res = cart(["var_prd_unpriced", 30]);
    assert.equal(res.totals.freeItemCount, 20);
    assert.equal(res.canCheckout, false);
    assert.ok(res.issues.some((i) => i.code === "PRICE_NOT_CONFIGURED"));
  });

  it("checks tracked stock against the items in the bag (free ones are already counted)", () => {
    assert.equal(cart(["var_limited", 6]).hasStockErrors, true);
    assert.equal(cart(["var_limited", 5]).canCheckout, true);
  });

  it("calculates shipping fee and free-shipping threshold on the payable amount", () => {
    const settings = { shippingFee: 250, freeShippingThreshold: 1000 };
    const withFee = evaluateCart([{ variantId: "var_prd_ca4", quantity: 2 }], catalogue, promos, settings);
    assert.equal(withFee.totals.payableSubtotal, 200);
    assert.equal(withFee.totals.finalTotal, 450);
    const freeShip = evaluateCart([{ variantId: "var_prd_ca4", quantity: 10 }], catalogue, promos, settings);
    assert.equal(freeShip.totals.payableSubtotal, 1000);
    assert.equal(freeShip.totals.shippingTotal, 0);
  });

  it("nudges toward the next tier when the next pick isn't free", () => {
    const res = cart(["prd_frieza_a4", 4], ["prd_gohan_a4", 4]); // 8 items → pay 4, 4 free
    const hint = res.nextTierHints[0];
    assert.equal(hint.nextAreFree, false);
    assert.equal(hint.addMore, 22); // 30 items → pay 10, 20 free
    assert.equal(hint.targetFreeQuantity, 20);
    assert.match(hint.browseHref, /^\/category\//);
  });

  it("odd counts: the next pick is free", () => {
    const res = cart(["prd_frieza_a5", 2], ["prd_gohan_a5", 1]); // 3 → pay 2, 1 free
    assert.equal(res.totals.paidItemCount, 2);
    assert.equal(res.nextTierHints[0].nextAreFree, true);
    assert.equal(res.nextTierHints[0].productName, "A5 posters");
  });
});

describe("order rules", () => {
  const rules = {
    shippingFee: 250,
    freeShippingThreshold: 5000,
    bankTransferFreeThreshold: 2000,
    minOrderTotal: 900,
    bankTransferEnabled: true,
  };
  // One made-up product at each price, outside every offer, so totals are exact.
  const at = (price, method) => {
    const product = makeProduct("prd_x", "X", null, price, undefined);
    return evaluateCart([{ variantId: product.variants[0].id, quantity: 1 }], [product], promotions, rules, method);
  };

  it("blocks orders under the minimum and says how much is missing", () => {
    const low = at(899);
    assert.equal(low.canCheckout, false);
    assert.equal(low.minOrder.missing, 1);
    assert.equal(low.issues[0].code, "BELOW_MINIMUM");
    const ok = at(900);
    assert.equal(ok.canCheckout, true);
    assert.equal(ok.minOrder.missing, 0);
  });

  it("charges Rs 250 on COD until Rs 5,000", () => {
    assert.equal(at(4999, "cod").totals.shippingTotal, 250);
    assert.equal(at(4999, "cod").totals.finalTotal, 5249);
    assert.equal(at(5000, "cod").totals.shippingTotal, 0);
  });

  it("can charge COD and bank transfer different delivery, and never adds the security fee", () => {
    const product = makeProduct("prd_x", "X", null, 1000, undefined);
    const split = { ...rules, shippingFee: 300, bankTransferFee: 250, codAdvance: 200 };
    const run = (method) => evaluateCart([{ variantId: product.variants[0].id, quantity: 1 }], [product], promotions, split, method);
    assert.equal(run("cod").totals.finalTotal, 1300);
    assert.equal(run("bank_transfer").totals.finalTotal, 1250);
    assert.equal(run("cod").delivery.codAdvance, 200);
  });

  it("ships bank transfer orders free from Rs 2,000", () => {
    assert.equal(at(1999, "bank_transfer").totals.shippingTotal, 250);
    assert.equal(at(2000, "bank_transfer").totals.shippingTotal, 0);
    assert.equal(at(2000, "cod").totals.shippingTotal, 250);
  });

  it("reports both delivery charges, whichever method is chosen", () => {
    const { delivery } = at(2500);
    assert.deepEqual([delivery.cod, delivery.bankTransfer, delivery.bankTransferEnabled], [250, 0, true]);
  });
});
