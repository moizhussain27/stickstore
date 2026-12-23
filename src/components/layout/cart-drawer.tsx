"use client";

import { AnimatePresence, m } from "framer-motion";
import { BagThumb, DesignLines } from "@/components/cart/bag-item-bits";
import { offerLabelForCount } from "@/lib/promotions/engine";
import { itemPayable } from "@/lib/cart/allocate";
import { AlertCircle, ArrowRight, Gift, Loader2, Minus, Plus, ShoppingBag, Sparkles, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/components/cart/cart-context";
import { BooksNotice, FreeDeliveryProgress, MinimumOrderNotice, PriceWithWas, SlipsNotice } from "@/components/cart/order-rules";
import { FillTheRest } from "@/components/cart/fill-the-rest";
import { TopUp } from "@/components/cart/top-up";
import { posterZoom } from "@/lib/catalog/mockup";
import { BrandMark } from "@/components/layout/logo";
import { buttonClass } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

/**
 * Interactive slide-in bag drawer backed by server-validated CartEvaluation.
 * Clearly separates purchased items, unlocked FREE bonus items, next-tier nudges,
 * and authoritative subtotal/discount/total breakdown.
 */
export function CartDrawer() {
  const {
    items,
    evaluation,
    isValidating,
    validationError,
    drawerOpen,
    totalCount,
    freeCount,
    closeDrawer,
    updateQty,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, closeDrawer]);

  const evalByVariant = new Map((evaluation?.items ?? []).map((l) => [l.variantId, l]));
  // Shown where a price is not known yet: still being worked out, or it could not be.
  const pendingText = isValidating ? "Calculating…" : "Not available";
  const freeItems = evaluation?.freeItems ?? [];
  // "Fill the rest" already covers its own group.
  const filling = new Set(evaluation?.fill?.map((f) => f.promoGroup));
  const topHint = evaluation?.nextTierHints.find((h) => !filling.has(h.promoGroup)) ?? null;

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Shopping bag">
          <m.button
            type="button"
            aria-label="Close bag"
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
            onClick={closeDrawer}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <m.aside
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l-2 border-ink bg-paper"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            <header className="flex items-center justify-between border-b-2 border-ink bg-card px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="size-5 text-peel" strokeWidth={2.5} />
                <h2 className="text-lg font-black uppercase tracking-tight">Your Bag</h2>
                {totalCount > 0 && (
                  <span className="rounded-full bg-ink px-2.5 py-0.5 font-mono text-xs font-bold text-card">
                    {totalCount}
                    {freeCount > 0 ? ` · ${freeCount} free` : ""}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="grid size-10 place-items-center rounded-full border-2 border-ink bg-paper transition-transform hover:rotate-90 hover:bg-ink hover:text-card"
                aria-label="Close bag"
              >
                <X className="size-5" />
              </button>
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
                <m.div
                  initial={{ scale: 0.75, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                >
                  <BrandMark variant="icon" tone="light" alt="STICKSTORE" className="h-20 w-20" />
                </m.div>
                <div className="space-y-2">
                  <p className="font-display text-2xl font-extrabold tracking-tight">Your bag is empty.</p>
                  <p className="text-sm leading-relaxed text-ink-soft">
                    Start with a custom poster, keychain, or sticker pack. Eligible prints unlock Buy 1 Get 1 Free automatically.
                  </p>
                </div>
                <Link href="/shop" onClick={closeDrawer} className={buttonClass("primary", "md")}>
                  Browse the shop
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  <FillTheRest className="mb-4" />

                  {/* Next-tier offer nudge */}
                  {topHint && (
                    <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-peel-soft p-3.5">
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wide text-peel">
                          <Sparkles className="size-3.5 shrink-0" />
                          {topHint.nextAreFree ? "Your next pick is free" : `Unlock ${topHint.promotionName}`}
                        </p>
                        <p className="mt-1 text-xs leading-snug text-ink">
                          {topHint.nextAreFree ? (
                            <>
                              Add <strong>{topHint.addMore}</strong> more {offerLabelForCount(topHint.productName, topHint.addMore)} (any design) —{" "}
                              <strong>{topHint.addMore === 1 ? "it's" : "they're"} free</strong>!
                            </>
                          ) : (
                            <>
                              Add <strong>{topHint.addMore}</strong> more {offerLabelForCount(topHint.productName, topHint.addMore)} (any designs) to get{" "}
                              <strong>{topHint.targetFreeQuantity} free</strong>.
                            </>
                          )}
                        </p>
                      </div>
                      <Link
                        href={topHint.browseHref}
                        onClick={closeDrawer}
                        className="shrink-0 rounded-full border-2 border-ink bg-card px-3 py-1.5 font-display text-xs font-bold transition-colors hover:bg-ink hover:text-card"
                      >
                        Pick designs
                      </Link>
                    </div>
                  )}

                  {/* Validation error banner */}
                  {validationError && (
                    <div className="mb-4 flex items-center gap-2 rounded-xl border border-peel bg-peel-soft px-3.5 py-2.5 text-xs font-medium text-peel">
                      <AlertCircle className="size-4 shrink-0" />
                      <span>{validationError}</span>
                    </div>
                  )}

                  {/* Purchased items */}
                  <p className="label mb-2 text-ink-mute">Purchased Items</p>
                  <ul className="divide-y divide-line rounded-2xl border-2 border-ink bg-card px-4">
                    {items.map((item) => {
                      const line = evalByVariant.get(item.variantId);
                      const unitPrice = line ? line.unitPrice : item.unitPrice;
                      const listPrice = line?.listPrice ?? unitPrice;
                      const payable = line ? itemPayable(item, items, line) : unitPrice !== null ? unitPrice * item.quantity : null;

                      return (
                        <li key={item.key} className="flex gap-3.5 py-4">
                          <Link
                            href={`/product/${item.productSlug}`}
                            onClick={closeDrawer}
                            className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-ink bg-paper-deep"
                          >
                            <BagThumb item={item} sizes="80px" />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <Link
                                  href={`/product/${item.productSlug}`}
                                  onClick={closeDrawer}
                                  className="line-clamp-1 font-display text-sm font-extrabold hover:text-peel"
                                >
                                  {item.productName}
                                </Link>
                                <p className="mt-0.5 text-xs text-ink-soft">{item.variantName}</p>
                                <DesignLines item={item} max={2} />
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(item.key)}
                                className="p-1 text-ink-mute transition-colors hover:text-peel"
                                aria-label={`Remove ${item.productName}`}
                              >
                                <Trash2 className="size-4" />
                              </button>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <div className="inline-flex items-center rounded-full border-2 border-ink bg-paper">
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.key, item.quantity - 1)}
                                  className="grid size-7 place-items-center rounded-l-full hover:bg-card"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="size-3.5" />
                                </button>
                                <span className="min-w-8 text-center font-mono text-xs font-bold">{item.quantity}</span>
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.key, item.quantity + 1)}
                                  className="grid size-7 place-items-center rounded-r-full hover:bg-card"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="size-3.5" />
                                </button>
                              </div>
                              <p className="flex flex-wrap justify-end font-mono text-sm font-bold">
                                {payable !== null ? (
                                  <PriceWithWas price={payable} was={listPrice !== null ? listPrice * item.quantity : null} wasClassName="text-xs" />
                                ) : (
                                  <span className="text-xs text-ink-mute">{pendingText}</span>
                                )}
                              </p>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Clearly shown FREE bonus items */}
                  {freeItems.length > 0 && (
                    <div className="mt-5">
                      <p className="label mb-2 flex items-center gap-1.5 text-peel">
                        <Gift className="size-3.5" />
                        Unlocked Free Items ({freeCount})
                      </p>
                      <ul className="space-y-2.5">
                        {freeItems.map((free) => (
                          <li
                            key={free.key}
                            className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-ink p-3 text-card shadow-sticker-sm"
                          >
                            <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg border border-card/25 bg-card/10">
                              {free.imageUrl && (
                                <Image src={free.imageUrl} alt={free.productName} fill sizes="48px" className={`object-cover ${posterZoom(free.imageUrl)}`} />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="rounded-full bg-peel px-2 py-0.5 font-display text-[0.62rem] font-black uppercase tracking-wider text-card">
                                  FREE ×{free.quantity}
                                </span>
                                <p className="truncate font-display text-xs font-bold">{free.productName}</p>
                              </div>
                              <p className="mt-1 truncate text-[0.72rem] text-card/70">
                                {free.variantName} · {free.summaryLabel}
                              </p>
                            </div>
                            <div className="shrink-0 text-right">
                              <span className="font-mono text-xs font-bold text-peel">FREE</span>
                              {free.totalValue !== null && (
                                <p className="font-mono text-[0.65rem] text-card/55 line-through">
                                  {formatPrice(free.totalValue)}
                                </p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <TopUp className="mt-5" />
                </div>

                <footer className="border-t-2 border-ink bg-card p-5">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-center justify-between text-ink-soft">
                      <span>
                        Items ({evaluation ? evaluation.totals.totalItemCount : totalCount})
                      </span>
                      <span className="font-mono font-medium">
                        {evaluation && !evaluation.hasUnpricedItems ? (
                          <PriceWithWas price={evaluation.totals.payableSubtotal} was={evaluation.totals.grossSubtotal} />
                        ) : (
                          pendingText
                        )}
                      </span>
                    </div>

                    {evaluation && (evaluation.totals.freeItemCount > 0 || evaluation.totals.discountTotal > 0) && (
                      <div className="flex items-center justify-between font-medium text-peel">
                        <span>You save{evaluation.totals.freeItemCount > 0 && ` (${evaluation.totals.freeItemCount} free)`}</span>
                        <span className="font-mono font-bold">
                          {evaluation.hasUnpricedItems
                            ? `${evaluation.totals.freeItemCount} free`
                            : formatPrice(evaluation.totals.discountTotal)}
                        </span>
                      </div>
                    )}

                    {evaluation && !evaluation.hasUnpricedItems && (
                      <div className="flex items-center justify-between text-ink-soft">
                        <span>Delivery</span>
                        <span className="font-mono font-medium">
                          {evaluation.totals.shippingTotal === 0 ? "Free" : formatPrice(evaluation.totals.shippingTotal)}
                        </span>
                      </div>
                    )}

                    <div className="flex items-baseline justify-between border-t border-line pt-2.5">
                      <span className="font-display text-sm font-extrabold uppercase">Total</span>
                      <span className="flex items-center gap-2 font-mono text-lg font-bold">
                        {isValidating && <Loader2 className="size-4 animate-spin text-peel" />}
                        {evaluation && !evaluation.hasUnpricedItems
                          ? formatPrice(evaluation.totals.finalTotal)
                          : pendingText}
                      </span>
                    </div>
                  </div>

                  <MinimumOrderNotice evaluation={evaluation} className="mt-3" />
                  <FreeDeliveryProgress evaluation={evaluation} className="mt-3" />
                  <BooksNotice evaluation={evaluation} onNavigate={closeDrawer} className="mt-3" />
                  <SlipsNotice evaluation={evaluation} onNavigate={closeDrawer} className="mt-3" />

                  <div className="mt-4 grid gap-2">
                    {evaluation && evaluation.minOrder.missing > 0 ? (
                      <Link href="/shop" onClick={closeDrawer} className={buttonClass("primary", "md", "w-full")}>
                        Add more items
                        <ArrowRight className="size-4" strokeWidth={2.5} />
                      </Link>
                    ) : (
                      <Link href="/checkout" onClick={closeDrawer} className={buttonClass("primary", "md", "w-full")}>
                        Checkout
                        <ArrowRight className="size-4" strokeWidth={2.5} />
                      </Link>
                    )}
                    <Link href="/cart" onClick={closeDrawer} className={buttonClass("outline", "sm", "w-full")}>
                      View Full Bag &amp; Offers
                    </Link>
                  </div>
                </footer>
              </>
            )}
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
