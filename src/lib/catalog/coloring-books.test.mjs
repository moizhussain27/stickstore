import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluateCart } from "../promotions/engine.ts";
import { coloringBooks } from "./coloring-books.ts";

const titles = ["Naruto", "One Piece", "Anime Girls 1"];
const books = {
  id: "books", slug: "coloring-book-pack", name: "Coloring Books", promoGroup: "coloring-book", categorySlug: "coloring-books", categoryName: "Coloring Books", isCustomizable: false, basePrice: 240,
  images: [{ id: "all", url: "/all.webp", alt: "Five coloring books" }, ...titles.map((t) => ({ id: t, url: `/${t}.webp`, alt: t }))],
  variants: titles.map((t) => ({ id: t, name: t, options: { Book: t }, price: null, trackStock: false, stock: 0 })),
};
const poster = { id: "p", slug: "p", name: "Poster", promoGroup: "poster", categorySlug: "posters", categoryName: "Posters", isCustomizable: false, basePrice: 1000, images: [], variants: [{ id: "p1", name: "A4", options: { Size: "A4" }, price: null, trackStock: false, stock: 0 }] };
const check = (bag) => evaluateCart(Object.entries(bag).map(([variantId, quantity]) => ({ variantId, quantity })), [books, poster], [], { shippingFee: 250, freeShippingThreshold: 5000, minOrderTotal: 900 });

describe("coloring books", () => {
  it("charges 1,200 for five and 240 for each one more", () => {
    const five = check({ Naruto: 3, "One Piece": 2 });
    assert.equal(five.totals.payableSubtotal, 1200);
    assert.equal(five.canCheckout, true);
    assert.equal(check({ Naruto: 7 }).totals.payableSubtotal, 1680);
  });

  it("does not take an order with fewer than five, whatever else is in the bag", () => {
    const four = check({ Naruto: 4, p1: 3 });
    assert.equal(four.canCheckout, false);
    assert.deepEqual(four.issues.map((i) => i.code), ["TOO_FEW_BOOKS"]);
    assert.match(four.issues[0].message, /Add 1 more book/);
    assert.equal(check({ p1: 1 }).canCheckout, true);
  });

  it("gives every book its own photo", () => {
    assert.deepEqual(coloringBooks(books).map((b) => [b.title, b.imageUrl, b.price]), titles.map((t) => [t, `/${t}.webp`, 240]));
    assert.equal(check({ "One Piece": 5 }).items[0].imageUrl, "/One Piece.webp");
  });
});
