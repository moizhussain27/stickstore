"use client";

import { Loader2 } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { setOrderStatus } from "@/app/admin/actions/orders";
import type { OrderStatus } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";
import { statusTone } from "./ui";

const statuses: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

/** Status picker in the orders list: saves as soon as a status is chosen. */
export function QuickStatus({ orderId, orderNumber, status }: { orderId: string; orderNumber: string; status: OrderStatus }) {
  // Falls back to the saved status by itself if saving fails.
  const [shown, setShown] = useOptimistic(status);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const save = (next: OrderStatus) => {
    // Easy to hit by accident on a phone, and it returns stock.
    if (next === "cancelled" && !window.confirm(`Cancel ${orderNumber}?`)) return;
    setError(null);
    start(async () => {
      setShown(next);
      const fd = new FormData();
      fd.set("status", next);
      try {
        const result = await setOrderStatus(orderId, {}, fd);
        if (result.error) setError(result.error);
      } catch {
        setError("Not saved. Check your internet and try again.");
      }
    });
  };

  return (
    // Above the row's link, so tapping here doesn't open the order.
    <div className="relative z-10 w-fit">
      <span className="flex items-center gap-1.5">
        <select
          aria-label={`Status of ${orderNumber}`}
          value={shown}
          disabled={pending}
          onChange={(e) => save(e.target.value as OrderStatus)}
          className={cn("h-10 cursor-pointer rounded-full border-2 px-3 text-base font-semibold capitalize outline-offset-2 md:h-9 md:text-sm", statusTone[shown])}
        >
          {statuses.map((s) => (
            <option key={s} value={s} className="bg-card text-ink no-underline">
              {s[0].toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
        {pending && <Loader2 className="size-4 animate-spin text-ink-mute" aria-label="Saving" />}
      </span>
      {error && (
        <span role="alert" className="mt-1 block max-w-48 text-xs font-medium text-peel-deep">
          {error}
        </span>
      )}
    </div>
  );
}
