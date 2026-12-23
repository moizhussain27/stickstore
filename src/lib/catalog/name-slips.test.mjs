import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluateCart } from "../promotions/engine.ts";

const sheet = (id) => ({
  id, slug: id, name: `${id} Name Slips`, promoGroup: "name-slip", categorySlug: "name-slips", categoryName: "Name Slips", isCustomizable: false, basePrice: 200, images: [],
  variants: [{ id, name: "Sheet of 17", options: {}, price: null, trackStock: false, stock: 0 }],
});
const book = { ...sheet("book"), promoGroup: "coloring-book", categorySlug: "coloring-books", basePrice: 280 };
const products = [sheet("naruto"), sheet("bleach"), book];
const check = (bag) =>
  evaluateCart(Object.entries(bag).map(([variantId, quantity]) => ({ variantId, quantity })), products, [], { shippingFee: 300, freeShippingThreshold: 5000, minOrderTotal: 900 });

describe("name slips", () => {
  it("charges Rs 200 a sheet, and Rs 900 for any five", () => {
    assert.equal(check({ naruto: 4 }).totals.payableSubtotal, 800);
    const five = check({ naruto: 3, bleach: 2 });
    assert.deepEqual([five.totals.grossSubtotal, five.totals.discountTotal, five.totals.payableSubtotal], [1000, 100, 900]);
    assert.equal(check({ naruto: 6 }).totals.payableSubtotal, 1080);
  });

  it("lets five sheets reach the minimum order, but not four", () => {
    assert.equal(check({ naruto: 5 }).canCheckout, true);
    assert.equal(check({ naruto: 4 }).canCheckout, false);
  });

  it("never counts name slips and coloring books together", () => {
    assert.equal(check({ naruto: 3, book: 3 }).totals.payableSubtotal, 600 + 840);
  });
});
