import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { evaluateCart } from "../promotions/engine.ts";
import { sheetStickers, stickersCost, topUpStickers } from "./stickers.ts";

const sheet = (id, n, extra = {}) => ({
  id, slug: id, name: `${id} sheet`, promoGroup: "sticker", categorySlug: "sticker-packs", categoryName: "Stickers", isCustomizable: false, basePrice: 100,
  images: [{ id: `${id}-all`, url: `/${id}.webp`, alt: `${id} sheet` }, ...Array.from({ length: n }, (_, i) => ({ id: `${id}-i${i + 1}`, url: `/${id}-${i + 1}.webp`, alt: `Sticker ${i + 1}` })).reverse()],
  variants: Array.from({ length: n }, (_, i) => ({ id: `${id}-${i + 1}`, name: `Sticker ${i + 1}`, options: { Sticker: `Sticker ${i + 1}` }, price: null, trackStock: false, stock: 0 })),
  ...extra,
});
const keychain = { id: "key", slug: "key", name: "Gojo", promoGroup: "keychain", categorySlug: "keychains-pvc-cards", categoryName: "Keychains", isCustomizable: false, basePrice: 550, images: [], variants: [{ id: "key-1", name: "Normal", options: {}, price: 550, trackStock: false, stock: 0 }] };
const cars = sheet("cars", 12), anime = sheet("anime", 12);
const offers = [{ id: "s", name: "Buy 4 Get 1 Free", buyQuantity: 4, freeQuantity: 1, productIds: ["cars", "anime"] }];
const shipping = { shippingFee: 250, freeShippingThreshold: 5000, minOrderTotal: 900 };
const pay = (n) => stickersCost(Array(n).fill(100), offers).pay;

describe("sticker sheets", () => {
  it("charges 400 for 5 and 1,000 for a sheet of 12", () => {
    assert.deepEqual([1, 4, 5, 6, 12].map(pay), [100, 400, 400, 500, 1000]);
  });

  it("gives each sticker its own photo, even when one name starts another", () => {
    const lines = sheetStickers(cars);
    assert.equal(lines[0].imageUrl, "/cars-1.webp");
    assert.equal(lines[11].imageUrl, "/cars-12.webp");
  });

  it("gets one keychain over the minimum with 5 stickers from different sheets", () => {
    const bag = [{ variantId: "key-1", quantity: 1 }, ...["cars-1", "cars-2", "cars-3", "anime-1", "anime-2"].map((variantId) => ({ variantId, quantity: 1 }))];
    const e = evaluateCart(bag, [cars, anime, keychain], offers, shipping);
    assert.equal(e.totals.payableSubtotal, 950);
    assert.equal(e.minOrder.missing, 0);
    assert.equal(e.canCheckout, true);
  });

  it("suggests the bag's theme first and skips sold-out stickers", () => {
    const collections = [{ id: "a", parentId: null, productIds: ["anime"] }, { id: "jjk", parentId: "a", productIds: ["key"] }];
    const soldOut = { ...anime, variants: anime.variants.map((v, i) => (i ? v : { ...v, trackStock: true, stock: 0 })) };
    const top = topUpStickers([{ variantId: "key-1" }], { products: [cars, soldOut, keychain], collections });
    assert.equal(top.length, 8);
    assert.ok(top.every((l) => l.productId === "anime" && l.variantId !== "anime-1"));
    assert.deepEqual(topUpStickers([], { products: [cars, anime], collections: [] }, 4).map((l) => l.variantId), ["cars-1", "anime-1", "cars-2", "anime-2"]);
    assert.deepEqual(topUpStickers([], { products: [keychain], collections }), []);
  });
});
