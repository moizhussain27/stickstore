"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/components/cart/cart-context";
import { siteConfig } from "@/config/site";
import { metaPixelId, trackPixel } from "@/lib/analytics/meta-pixel";

/** Fires InitiateCheckout once when the checkout page opens with something in the bag. */
export function TrackInitiateCheckout() {
  const { items, evaluation } = useCart();
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current || !metaPixelId || items.length === 0) return;
    sent.current = true;
    trackPixel("InitiateCheckout", {
      content_ids: [...new Set(items.map((i) => i.productId))],
      content_type: "product",
      num_items: items.reduce((n, i) => n + i.quantity, 0),
      value: evaluation?.totals.payableSubtotal ?? undefined,
      currency: siteConfig.currency,
    });
  }, [items, evaluation]);
  return null;
}

/**
 * Fires Purchase once per order on the confirmation page. The order number is the event ID,
 * and a note in localStorage stops a reload or a revisit from counting the order twice.
 */
export function TrackPurchase({ orderNumber, value, contentIds, numItems }: {
  orderNumber: string;
  value: number;
  contentIds: string[];
  numItems: number;
}) {
  useEffect(() => {
    if (!metaPixelId) return;
    const key = `stickstore_px_purchase_${orderNumber}`;
    const t = window.setTimeout(() => {
      try {
        if (window.localStorage.getItem(key)) return;
        window.localStorage.setItem(key, "1");
      } catch {
        // Private mode: still send; Meta drops duplicates by event ID.
      }
      trackPixel(
        "Purchase",
        { value, currency: siteConfig.currency, content_ids: contentIds, content_type: "product", num_items: numItems },
        orderNumber,
      );
    }, 0);
    return () => window.clearTimeout(t);
  }, [orderNumber, value, contentIds, numItems]);
  return null;
}
