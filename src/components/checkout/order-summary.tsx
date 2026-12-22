"use client";

import { Loader2, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DesignLines } from "@/components/cart/bag-item-bits";
import type { CartItem } from "@/components/cart/cart-context";
import { posterZoom } from "@/lib/catalog/mockup";
import { BrandMark } from "@/components/layout/logo";
import { ProductImage } from "@/components/product/product-image";
import { itemPayable } from "@/lib/cart/allocate";
import type { CartEvaluation, PaymentMethod } from "@/lib/promotions/engine";
import { cn, formatPrice } from "@/lib/utils";
import { StruckPrice } from "./savings-banner";

/** Few enough that the order button stays on screen beside the form. */
const SHOWN = 3;

/** What's in the order and what it costs. */
export function OrderSummary({
  method,
  items,
  evaluation,
  isValidating,
  deliveryCharge,
  total,
  children,
}: {
  method: PaymentMethod;
  items: CartItem[];
  evaluation: CartEvaluation | null;
  isValidating: boolean;
  deliveryCharge: number;
  /** Null until the bag is priced. */
  total: number | null;
  /** The order button (desktop). */
  children?: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const isBank = method === "bank_transfer";
  const lines = new Map((evaluation?.items ?? []).map((l) => [l.variantId, l]));
  const shown = expanded || items.length <= SHOWN + 1 ? items : items.slice(0, SHOWN);
  const hidden = items.length - shown.length;
  const priced = evaluation && !evaluation.hasUnpricedItems ? evaluation.totals : null;
  const saved = priced ? priced.grossSubtotal - priced.payableSubtotal : 0;

  return (
    <>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-extrabold">Your order</h2>
        <Link href="/cart" className="text-sm text-ink-soft underline underline-offset-4 hover:text-peel">
          Edit bag
        </Link>
      </div>
      <div className="rounded-2xl border border-ink/20 bg-card p-5">
        <ul className="-mt-3 divide-y divide-ink/10">
          {shown.map((item) => {
            const line = lines.get(item.variantId);
            const payable = line ? itemPayable(item, items, line) : null;
            const full = line?.listPrice != null ? line.listPrice * item.quantity : null;
            const free = line?.unitPrice && payable !== null ? item.quantity - Math.round(payable / line.unitPrice) : 0;
            return (
              <li key={item.key} className="flex items-center gap-3 py-3">
                <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-paper">
                  <ProductImage
                    src={item.design?.preview ?? item.imageUrl}
                    label={item.productName}
                    fallback={
                      <BrandMark variant="icon" alt="" sizes="28px" className="absolute inset-0 m-auto size-7" />
                    }
                    alt=""
                    fill
                    sizes="48px"
                    unoptimized={item.design?.preview?.startsWith("data:")}
                    className={item.design ? "object-contain" : `object-cover ${posterZoom(item.imageUrl)}`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-bold">{item.productName}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {item.quantity} × {item.variantName}
                    {free > 0 && free < item.quantity && (
                      <span className="font-semibold text-peel-deep">, {free} free</span>
                    )}
                  </p>
                  <DesignLines item={item} max={2} />
                </div>
                <p className="shrink-0 text-right font-mono text-sm font-semibold">
                  {payable === null ? (
                    <span className="text-ink-soft">{line ? "Price soon" : "…"}</span>
                  ) : (
                    <>
                      {full !== null && full > payable && (
                        <s className="block text-xs font-normal text-ink-mute">
                          <span className="sr-only">Old price </span>
                          {formatPrice(full)}
                        </s>
                      )}
                      {payable === 0 && free > 0 ? (
                        <span className="inline-block rounded bg-sun px-1.5 py-0.5 font-display text-xs font-black text-ink">
                          Free
                        </span>
                      ) : (
                        formatPrice(payable)
                      )}
                    </>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
        {hidden > 0 && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="min-h-11 text-sm text-ink-soft underline underline-offset-4 hover:text-peel"
          >
            Show {hidden} more
          </button>
        )}

        {/* Totals */}
        <dl className="mt-4 space-y-2 border-t border-ink/15 pt-4 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-soft">Items</dt>
            <dd className="font-mono font-semibold">
              {priced ? (
                <>
                  {saved > 0 && (
                    <StruckPrice
                      amount={priced.grossSubtotal}
                      className="mr-3 font-normal text-ink-mute"
                      lineClassName="fill-none stroke-peel stroke-2"
                    />
                  )}
                  {formatPrice(priced.payableSubtotal)}
                </>
              ) : (
                "…"
              )}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-ink-soft">Delivery</dt>
            <dd className={cn("font-mono font-semibold", priced && deliveryCharge === 0 && "text-leaf")}>
              {priced ? (deliveryCharge === 0 ? "Free" : formatPrice(deliveryCharge)) : "…"}
            </dd>
          </div>
          {saved > 0 && (
            <div className="flex items-baseline justify-between gap-4 rounded-xl bg-sun px-3 py-2 font-display font-extrabold text-ink">
              <dt>You save</dt>
              <dd>{formatPrice(saved)}</dd>
            </div>
          )}
          <div className="flex items-end justify-between gap-4 pt-2">
            <dt className="font-display text-base font-extrabold">
              {isBank ? "Total to transfer" : evaluation?.delivery.codAdvance ? "Total" : "Total to pay in cash"}
            </dt>
            <dd className="flex items-center gap-2 font-display text-3xl font-black leading-none tracking-tighter">
              {isValidating && <Loader2 className="size-4 animate-spin" aria-label="Updating" />}
              {total !== null ? formatPrice(total) : "…"}
            </dd>
          </div>
        </dl>

        {evaluation?.items.some((l) => l.isCustomizable) && (
          <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-ink-soft">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-peel" aria-hidden />
            Your custom print: we&apos;ll message you on WhatsApp for the photo or design after you order.
          </p>
        )}

        {children}
      </div>
    </>
  );
}
