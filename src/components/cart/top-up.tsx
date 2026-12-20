"use client";

import { Plus } from "lucide-react";
import { useCart } from "@/components/cart/cart-context";
import { ProductImage } from "@/components/product/product-image";
import { cn, formatPrice } from "@/lib/utils";

/** Below the minimum order: a few stickers to get there without leaving the bag. */
export function TopUp({ className }: { className?: string }) {
  const { items, evaluation, addItem } = useCart();
  const stickers = evaluation?.topUp ?? [];
  const missing = evaluation?.minOrder.missing ?? 0;
  if (missing <= 0 || !stickers.length) return null;
  return (
    <section aria-label="Stickers to reach the minimum order" className={cn("rounded-2xl bg-sun p-4 text-ink", className)}>
      <h3 className="font-display text-base font-black">{formatPrice(missing)} to go. Add a few stickers?</h3>
      <p className="mt-1 text-sm leading-snug">Laminated, for your phone, laptop or bottle.</p>
      <ul className="no-scrollbar -mx-4 mt-3 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4">
        {stickers.map(({ max, ...s }) => {
          const count = items.find((i) => i.key === s.variantId)?.quantity ?? 0;
          return (
            <li key={s.variantId} className="w-24 shrink-0 snap-start">
              <button
                type="button"
                disabled={count >= max}
                onClick={() => addItem({ ...s, quantity: 1 }, { quiet: true })}
                aria-label={`Add ${s.variantName} sticker, ${formatPrice(s.unitPrice)}${count ? `, ${count} in bag` : ""}`}
                className="block w-full rounded-xl bg-card p-1.5 transition-transform active:scale-95"
              >
                <span className="relative block aspect-square">
                  <ProductImage src={s.imageUrl} label={s.variantName} alt="" fill sizes="96px" className="object-contain" />
                </span>
                <span className="mt-1 flex h-8 items-center justify-center gap-1 rounded-lg bg-ink font-display text-xs font-bold text-card">
                  <Plus className="size-3.5" strokeWidth={3} aria-hidden />
                  {count ? `${count} added` : formatPrice(s.unitPrice)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
