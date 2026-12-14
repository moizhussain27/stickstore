"use client";

import { AnimatePresence, m } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/components/cart/cart-context";
import { BrandMark } from "@/components/layout/logo";
import { buttonClass } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

/**
 * Interactive slide-in bag drawer.
 * Displays real persisted items from CartProvider; Phase 3 attaches the centralized
 * promotion engine and server-side pricing validation before checkout.
 */
export function CartDrawer() {
  const { items, drawerOpen, totalCount, closeDrawer, updateQty, removeItem } = useCart();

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

  const pricedItems = items.filter((i) => i.unitPrice !== null);
  const subtotal = pricedItems.reduce((sum, i) => sum + (i.unitPrice ?? 0) * i.quantity, 0);
  const hasUnpriced = items.some((i) => i.unitPrice === null);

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
              <h2 className="flex items-center gap-2.5 text-xl font-extrabold uppercase tracking-tight">
                <ShoppingBag className="size-5 text-peel" strokeWidth={2.5} />
                Your Bag
                {totalCount > 0 && (
                  <span className="rounded-full bg-ink px-2.5 py-0.5 font-mono text-xs text-card">{totalCount}</span>
                )}
              </h2>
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
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-5 py-2">
                  {items.map((item) => (
                    <li key={item.key} className="flex gap-4 py-4">
                      <Link
                        href={`/product/${item.productSlug}`}
                        onClick={closeDrawer}
                        className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-ink bg-paper-deep"
                      >
                        {item.imageUrl && (
                          <Image src={item.imageUrl} alt={item.productName} fill sizes="80px" className="object-cover" />
                        )}
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={`/product/${item.productSlug}`}
                              onClick={closeDrawer}
                              className="line-clamp-1 font-display text-sm font-bold hover:text-peel"
                            >
                              {item.productName}
                            </Link>
                            <p className="mt-0.5 text-xs text-ink-soft">{item.variantName}</p>
                            {item.promoGroup && (
                              <span className="mt-1.5 inline-block rounded-full bg-peel-soft px-2 py-0.5 font-display text-[0.65rem] font-bold uppercase tracking-wider text-peel">
                                Offer eligible
                              </span>
                            )}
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

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border-2 border-ink bg-card">
                            <button
                              type="button"
                              onClick={() => updateQty(item.key, item.quantity - 1)}
                              className="grid size-7 place-items-center rounded-l-full hover:bg-paper"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="size-3.5" />
                            </button>
                            <span className="min-w-8 text-center font-mono text-xs font-semibold">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.key, item.quantity + 1)}
                              className="grid size-7 place-items-center rounded-r-full hover:bg-paper"
                              aria-label="Increase quantity"
                            >
                              <Plus className="size-3.5" />
                            </button>
                          </div>
                          <p className="font-mono text-sm font-semibold">
                            {item.unitPrice !== null ? formatPrice(item.unitPrice * item.quantity) : "Price TBD"}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <footer className="border-t-2 border-ink bg-card p-5">
                  <div className="mb-3 flex items-baseline justify-between">
                    <span className="label text-ink-soft">Estimated subtotal</span>
                    <span className="font-mono text-lg font-bold">
                      {hasUnpriced && subtotal === 0 ? "Set by admin" : formatPrice(subtotal)}
                    </span>
                  </div>
                  <p className="mb-4 text-xs leading-relaxed text-ink-soft">
                    Free offer items (Buy 1 Get 1 / Buy 10 Get 20 / Buy 20 Get 45) are verified per product type at checkout.
                  </p>
                  <Link href="/shop" onClick={closeDrawer} className={buttonClass("ink", "md", "w-full")}>
                    Continue shopping
                  </Link>
                </footer>
              </>
            )}
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
