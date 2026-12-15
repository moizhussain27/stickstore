"use client";

import { ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type RecentOrder = { firstName: string; city: string; product: string; productSlug: string | null; at: string };

function timeAgo(iso: string) {
  const mins = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

/**
 * Bottom-left toast cycling through REAL recent orders every 10–15 s (product pages).
 * Shows nothing until real orders exist. Dismissing hides it for the rest of the visit.
 */
export function RecentOrderToast() {
  const [orders, setOrders] = useState<RecentOrder[]>([]);
  const [index, setIndex] = useState(-1);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("ss_recent_toast_off") === "1") return;
    let alive = true;
    fetch("/api/recent-orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d: { orders?: RecentOrder[] }) => alive && setOrders(d.orders ?? []))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!orders.length || dismissed) return;
    let timer: ReturnType<typeof setTimeout>;
    const showNext = () => {
      setIndex((i) => (i + 1) % orders.length);
      setVisible(true);
      timer = setTimeout(() => {
        setVisible(false);
        // next toast 10–15 s after this one appeared
        timer = setTimeout(showNext, 4500 + Math.random() * 5000);
      }, 5500);
    };
    timer = setTimeout(showNext, 4000 + Math.random() * 4000);
    return () => clearTimeout(timer);
  }, [orders, dismissed]);

  const order = index >= 0 ? orders[index] : null;
  if (!order || dismissed) return null;

  const body = (
    <>
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-peel text-card">
        <ShoppingBag className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 text-xs leading-snug">
        <span className="block">
          <strong className="font-bold">{order.firstName}</strong> from <strong className="font-bold">{order.city}</strong> ordered
        </span>
        <span className="block truncate font-display text-sm font-extrabold">{order.product}</span>
        <span className="block text-ink-mute">{timeAgo(order.at)}</span>
      </span>
    </>
  );

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed bottom-5 left-4 z-40 flex max-w-[calc(100vw-6.5rem)] items-center gap-2 rounded-2xl border-2 border-ink bg-card p-2.5 pr-3 shadow-sticker transition-all duration-500 sm:max-w-xs md:bottom-6 md:left-6",
        "motion-reduce:transition-none",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      {order.productSlug ? (
        <Link href={`/product/${order.productSlug}`} className="flex min-w-0 items-center gap-3">
          {body}
        </Link>
      ) : (
        <span className="flex min-w-0 items-center gap-3">{body}</span>
      )}
      <button
        type="button"
        onClick={() => {
          setDismissed(true);
          sessionStorage.setItem("ss_recent_toast_off", "1");
        }}
        aria-label="Hide recent orders"
        className="ml-1 self-start rounded-full p-1 text-ink-mute hover:bg-paper-deep hover:text-ink"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}
