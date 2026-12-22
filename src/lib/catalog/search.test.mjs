import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createSearch } from "./search.ts";

const find = createSearch([
  { id: "luffy", fields: ["Luffy Gear 5 Poster", "Posters", "One Piece", "Anime"] },
  { id: "spider", fields: ["Spider-Man Keychain / PVC Card", "Keychains & PVC Cards", "Marvel"] },
  { id: "books", fields: ["Coloring Books", "Naruto", "Doraemon"] },
  { id: "bat", fields: ["Batman Fog Poster", "Posters", "DC", "bat"] },
]);
const ids = (q) => [...find(q)].sort();

describe("shop search", () => {
  it("finds a name however it is spaced or hyphenated", () => {
    for (const q of ["spiderman", "spider man", "Spider-Man"]) assert.deepEqual(ids(q), ["spider"]);
  });

  it("finds close spellings", () => {
    assert.deepEqual(ids("one peice"), ["luffy"]);
    assert.deepEqual(ids("keychian"), ["spider"]);
    assert.deepEqual(ids("colouring"), ["books"]);
    assert.deepEqual(ids("colouring book"), ["books"]);
  });

  it("prefers exact matches and still says no to things we don't sell", () => {
    assert.deepEqual(ids("poster"), ["bat", "luffy"]);
    for (const q of ["bts", "pubg", "minecraft"]) assert.deepEqual(ids(q), []);
  });
});
