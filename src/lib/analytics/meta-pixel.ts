/**
 * Meta (Facebook/Instagram) Pixel helpers. Everything is a no-op until
 * NEXT_PUBLIC_META_PIXEL_ID is set, so the shop works the same without it.
 */

type Fbq = ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[] };

declare global {
  interface Window {
    fbq?: Fbq;
  }
}

const raw = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? "";

/** The Pixel ID, only if it looks like one (digits only), so nothing odd ends up in a script. */
export const metaPixelId: string | null = /^\d{5,20}$/.test(raw) ? raw : null;

export type PixelEvent = "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase";

/**
 * Sends a standard event. `eventId` lets Meta drop duplicates (for example a reloaded thank-you page).
 * The Pixel script loads after the page, so an early event waits briefly for it instead of being lost.
 */
export function trackPixel(event: PixelEvent, params?: Record<string, unknown>, eventId?: string, attempt = 0) {
  if (!metaPixelId || typeof window === "undefined") return;
  if (typeof window.fbq !== "function") {
    if (attempt < 20) window.setTimeout(() => trackPixel(event, params, eventId, attempt + 1), 250);
    return;
  }
  try {
    if (eventId) window.fbq("track", event, params ?? {}, { eventID: eventId });
    else if (params) window.fbq("track", event, params);
    else window.fbq("track", event);
  } catch {
    // Tracking must never break the shop.
  }
}
