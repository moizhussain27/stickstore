import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluateCart } from "../promotions/engine.ts";
import { coloringBooks } from "./coloring-books.ts";

const titles = ["Naruto", "One Piece", "Anime Girls 1"];
const books = {
  id: "books", slug: "coloring-book-pack", name: "Coloring Books", promoGroup: "coloring-book", categorySlug: "coloring-books", categoryName: "Coloring Books", isCustomizable: false, basePrice: 280,
  images: [{ id: "all", url: "/all.webp", alt: "Five coloring books" }, ...titles.map((t) => ({ id: t, url: `/${t}.webp`, alt: t }))],
  variants: titles.map((t) => ({ id: t, name: t, options: { Book: t }, price: null, trackStock: false, stock: 0 })),
};
const poster = { id: "p", slug: "p", name: "Poster", promoGroup: "poster", categorySlug: "posters", categoryName: "Posters", isCustomizable: false, basePrice: 1000, images: [], variants: [{ id: "p1", name: "A4", options: { Size: "A4" }, price: null, trackStock: false, stock: 0 }] };
const check = (bag) => evaluateCart(Object.entries(bag).map(([variantId, quantity]) => ({ variantId, quantity })), [books, poster], [], { shippingFee: 250, freeShippingThreshold: 5000, minOrderTotal: 900 });

describe("coloring books", () => {
  it("charges 280 each up to four books and 270 each from five on, in any mix", () => {
    assert.equal(check({ Naruto: 4 }).totals.payableSubtotal, 1120);
    assert.equal(check({ Naruto: 3, "One Piece": 2 }).totals.payableSubtotal, 1350);
    assert.equal(check({ Naruto: 7 }).totals.payableSubtotal, 1890);
    assert.deepEqual(check({ Naruto: 3, "One Piece": 2 }).items.map((i) => i.unitPrice), [270, 270]);
  });

  it("shows the full price and the saving from five books on", () => {
    const five = check({ Naruto: 3, "One Piece": 2 }).totals;
    assert.deepEqual([five.grossSubtotal, five.discountTotal, five.payableSubtotal], [1400, 50, 1350]);
    const four = check({ Naruto: 4 }).totals;
    assert.deepEqual([four.grossSubtotal, four.discountTotal, four.payableSubtotal], [1120, 0, 1120]);
  });

  it("sells a single book when the rest of the bag reaches the minimum order", () => {
    const one = check({ Naruto: 1 });
    assert.equal(one.canCheckout, false);
    assert.deepEqual(one.issues.map((i) => i.code), ["BELOW_MINIMUM"]);
    const withPoster = check({ Naruto: 1, p1: 1 });
    assert.equal(withPoster.canCheckout, true);
    assert.equal(withPoster.totals.payableSubtotal, 1280);
  });

  it("does not count other products towards the five books", () => {
    assert.equal(check({ Naruto: 4, p1: 3 }).totals.payableSubtotal, 4120);
  });

  it("gives every book its own photo", () => {
    assert.deepEqual(coloringBooks(books).map((b) => [b.title, b.imageUrl, b.price]), titles.map((t) => [t, `/${t}.webp`, 280]));
    assert.equal(check({ "One Piece": 5 }).items[0].imageUrl, "/One Piece.webp");
  });
});
