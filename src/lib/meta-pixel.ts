/**
 * The Meta (Facebook/Instagram) Pixel: tells Meta which visits end in an order, so ads reach buyers.
 * Off until a Pixel ID is set (see config/site.ts).
 *
 * An order page's address holds a private key that opens the customer's name, phone and address, and
 * the Pixel sends the page's address with every event. So nothing is ever sent from those pages:
 * events wait in our own list until the script is ready and the customer is somewhere else.
 */
export type PixelEvent = "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase";
export type PixelItem = { id: string; quantity: number };

type Fbq = {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  push: unknown;
  loaded: boolean;
  version: string;
  queue: unknown[][];
  disablePushState: boolean;
  allowDuplicatePageViews: boolean;
};
type PixelWindow = Window & { fbq?: Fbq; _fbq?: Fbq };

const MAX_WAITING = 50;
let waiting: unknown[][] = [];
let ready = false;
let started = false;

const isPrivatePage = () => window.location.pathname.startsWith("/order/");

/** Sends what's waiting, if the script has loaded and this page's address may be shared. */
export function flushPixel() {
  const { fbq } = window as PixelWindow;
  if (!ready || !fbq || isPrivatePage()) return;
  const events = waiting;
  waiting = [];
  events.forEach((args) => fbq(...args));
}

export function startPixel(id: string) {
  if (started || isPrivatePage()) return;
  started = true;

  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  }) as Fbq;
  Object.assign(fbq, { push: fbq, loaded: true, version: "2.0", queue: [] });
  // By itself the script reports every address change (order pages too), button texts and page details.
  fbq.disablePushState = true;
  // Without this it only counts the first page of a visit, as moving around the store never reloads it.
  fbq.allowDuplicatePageViews = true;
  fbq("set", "autoConfig", false, id);
  fbq("init", id);
  const w = window as PixelWindow;
  w.fbq = fbq;
  w._fbq = fbq;

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  script.onload = () => {
    ready = true;
    flushPixel();
  };
  document.head.appendChild(script);
}

/** Notes an event. `eventId` lets Meta count the same order once if it's ever reported twice. */
export function trackPixel(event: PixelEvent, params?: Record<string, unknown>, eventId?: string) {
  waiting.push(["track", event, params ?? {}, ...(eventId ? [{ eventID: eventId }] : [])]);
  if (waiting.length > MAX_WAITING) waiting.shift();
  flushPixel();
}

/** What Meta wants to know about products: which, how many, and their price (without delivery). */
export function pixelProducts(items: PixelItem[], value: number | null, currency: string) {
  return {
    content_type: "product",
    content_ids: [...new Set(items.map((i) => i.id))],
    contents: items,
    num_items: items.reduce((n, i) => n + i.quantity, 0),
    ...(value !== null ? { value, currency } : {}),
  };
}
