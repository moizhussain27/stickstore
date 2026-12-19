import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fillBag, fillOffers } from "./fill-bag.ts";

const poster = (id, extra = {}) => ({
  id, slug: id, name: id, promoGroup: "poster", categorySlug: "posters", isCustomizable: false, basePrice: 300, images: [],
  variants: ["A4", "A5"].map((s) => ({ id: `${id}-${s}`, name: s, options: { Size: s }, price: s === "A4" ? 300 : 150, trackStock: false, stock: 0 })),
  ...extra,
});
const range = (p, n) => Array.from({ length: n }, (_, i) => `${p}${i}`);
const cars = range("car", 40), dbz = range("dbz", 5), anime = range("ani", 50);
const products = [...cars, ...dbz, ...anime].map((id) => poster(id));
const ids = products.map((p) => p.id);
const promotions = [[1, 1], [10, 20], [20, 45]].map(([b, f], i) => ({ id: `p${i}`, name: `Buy ${b}`, buyQuantity: b, freeQuantity: f, productIds: ids }));
const collections = [
  { id: "cars", parentId: null, name: "Cars", productIds: cars },
  { id: "anime", parentId: null, name: "Anime", productIds: anime },
  { id: "dbz", parentId: "anime", name: "Dragon Ball", productIds: dbz },
];
const shop = { products, promotions, collections };
const bag = (names, size = "A5") => names.map((n) => ({ variantId: `${n}-${size}`, quantity: 1 }));
const count = (lines) => lines.reduce((n, l) => n + l.quantity, 0);

describe("fill the rest", () => {
  it("offers to complete 30 and says what it really costs", () => {
    const [o] = fillOffers(bag(cars.slice(0, 5)), shop);
    assert.equal(o.add, 25);
    assert.equal(o.paid, 10);
    assert.equal(o.extraCost, 10 * 150 - 3 * 150); // 5 posters: 3 paid, 2 free
    assert.deepEqual(o.themes, ["Cars"]);
  });

  it("stays in the same theme and size, with no repeats", () => {
    const mine = cars.slice(0, 5);
    const lines = fillBag(bag(mine), "poster:a5", shop);
    assert.equal(count(lines), 25);
    assert.ok(lines.every((l) => l.productId.startsWith("car") && l.variantName === "A5" && l.quantity === 1 && !mine.includes(l.productId)));
  });

  it("moves on to the parent theme when a small theme runs out", () => {
    const lines = fillBag(bag(dbz.slice(0, 3)), "poster:a5", shop);
    assert.equal(count(lines), 27);
    assert.equal(lines.filter((l) => l.productId.startsWith("dbz")).length, 2);
    assert.ok(lines.every((l) => !l.productId.startsWith("car")));
  });

  it("repeats designs only when there are too few", () => {
    const few = { ...shop, products: products.slice(0, 7) };
    const lines = fillBag(bag(cars.slice(0, 5)), "poster:a5", few);
    assert.equal(count(lines), 25);
  });

  it("goes for the next bundle after 30, and keeps quiet on a full one", () => {
    assert.deepEqual(fillOffers([{ variantId: "car0-A5", quantity: 30 }], shop), []);
    assert.equal(fillOffers([{ variantId: "car0-A5", quantity: 31 }], shop)[0].add, 34);
    assert.deepEqual(fillOffers([{ variantId: "car0-A5", quantity: 80 }], shop), []);
    assert.deepEqual(fillOffers(bag(["car0"]), shop), []);
  });

  it("counts A4 and A5 apart and never offers more than the stock", () => {
    const mixed = [...bag(cars.slice(0, 3), "A4"), ...bag(cars.slice(0, 2), "A5")];
    assert.deepEqual(fillOffers(mixed, shop).map((o) => [o.promoGroup, o.add]), [["poster:a4", 27], ["poster:a5", 28]]);
    const low = { ...shop, products: products.map((p, i) => ({ ...p, variants: p.variants.map((v) => ({ ...v, trackStock: true, stock: i < 4 ? 2 : 0 })) })) };
    assert.deepEqual(fillOffers(bag(cars.slice(0, 3)), low), []);
  });

  it("leaves bags without an offer, and unknown items, alone", () => {
    assert.deepEqual(fillOffers(bag(cars.slice(0, 5)), { ...shop, promotions: [] }), []);
    assert.deepEqual(fillBag([{ variantId: "gone", quantity: 5 }], "poster:a5", shop), []);
  });
});
