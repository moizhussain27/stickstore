import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fillRandom } from "./fill-random.ts";

const pool = (n, max = 99) => Array.from({ length: n }, (_, i) => ({ variantId: `v${i}`, max }));
const sum = (picks) => Object.values(picks).reduce((a, b) => a + b, 0);

describe("fillRandom", () => {
  it("picks different designs when there are enough", () => {
    const picks = fillRandom(pool(40), {}, 30);
    assert.equal(sum(picks), 30);
    assert.ok(Object.values(picks).every((q) => q === 1));
  });

  it("keeps the customer's own picks and fills around them", () => {
    const picks = fillRandom(pool(40), { v3: 2, other: 4 }, 24);
    assert.equal(picks.v3, 2);
    assert.equal(picks.other, 4);
    assert.equal(sum(picks), 30);
  });

  it("repeats evenly when there are too few designs", () => {
    const picks = fillRandom(pool(7), {}, 30);
    assert.equal(sum(picks), 30);
    assert.ok(Object.values(picks).every((q) => q === 4 || q === 5));
  });

  it("never goes over stock, and stops when everything is used up", () => {
    const picks = fillRandom(pool(3, 2), {}, 30);
    assert.deepEqual(picks, { v0: 2, v1: 2, v2: 2 });
    assert.deepEqual(fillRandom([], {}, 30), {});
  });
});
