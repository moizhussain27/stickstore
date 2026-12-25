import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

const ID = "1234567890123456";
let sent, scripts, load, n = 0;

/** A fresh copy of the module in a pretend browser; `load()` is Meta's script arriving. */
async function open(pathname) {
  sent = [];
  scripts = [];
  globalThis.window = { location: { pathname } };
  globalThis.document = { createElement: () => ({}), head: { appendChild: (s) => scripts.push(s) } };
  load = () => {
    const { fbq } = window;
    fbq.callMethod = (...args) => sent.push({ at: window.location.pathname, args });
    fbq.queue.splice(0).forEach((args) => fbq.callMethod(...args));
    scripts[0].onload();
  };
  return import(`./meta-pixel.ts?${n++}`);
}
const events = () => sent.filter((s) => s.args[0] === "track");
beforeEach(() => { delete globalThis.window; });

test("events from before the script loads are sent once, in order", async () => {
  const px = await open("/product/joker");
  px.trackPixel("ViewContent");
  px.startPixel(ID);
  px.startPixel(ID);
  px.trackPixel("PageView");
  assert.equal(events().length, 0);
  load();
  assert.equal(scripts.length, 1);
  assert.deepEqual(events().map((e) => e.args[1]), ["ViewContent", "PageView"]);
});

test("Meta's own automatic tracking is off before the Pixel starts", async () => {
  const px = await open("/");
  px.startPixel(ID);
  assert.equal(window.fbq.disablePushState, true);
  assert.equal(window.fbq.allowDuplicatePageViews, true);
  load();
  assert.deepEqual(sent.map((s) => s.args), [["set", "autoConfig", false, ID], ["init", ID]]);
});

test("nothing is sent from an order page, even if the script loads late", async () => {
  const px = await open("/checkout");
  px.startPixel(ID);
  px.trackPixel("Purchase", { value: 900 }, "SS-1");
  window.location.pathname = "/order/SS-1";
  load();
  px.trackPixel("PageView");
  assert.equal(events().length, 0);
  window.location.pathname = "/shop";
  px.flushPixel();
  assert.equal(events().length, 2);
  assert.ok(events().every((e) => e.at === "/shop"));
  assert.deepEqual(events()[0].args, ["track", "Purchase", { value: 900 }, { eventID: "SS-1" }]);
});

test("the script isn't loaded when an order link is opened directly", async () => {
  const px = await open("/order/SS-1");
  px.startPixel(ID);
  assert.equal(scripts.length, 0);
});

test("product details add up", async () => {
  const px = await open("/");
  assert.deepEqual(px.pixelProducts([{ id: "a", quantity: 2 }, { id: "a", quantity: 1 }], 550, "PKR"), {
    content_type: "product", content_ids: ["a"], contents: [{ id: "a", quantity: 2 }, { id: "a", quantity: 1 }], num_items: 3, value: 550, currency: "PKR",
  });
  assert.equal("value" in px.pixelProducts([], null, "PKR"), false);
});
