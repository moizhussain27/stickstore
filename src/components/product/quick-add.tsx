"use client";

import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useCart } from "@/components/cart/cart-context";
import { isColoringBooks } from "@/lib/catalog/coloring-books";
import { isStickerSheet } from "@/lib/catalog/stickers";
import { offerGroupFor, variantImage } from "@/lib/promotions/engine";
import { cn, formatPrice } from "@/lib/utils";
import type { CardProduct } from "@/lib/catalog/card";

// One choice for every card: pick A5 once and the next 29 posters are A5 too.
type Choice = Record<string, string>;
const NONE: Choice = {};
let choice: Choice = NONE;
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => void listeners.delete(cb);
};
export const choose = (group: string, value: string) => {
  choice = { ...choice, [group]: value };
  listeners.forEach((l) => l());
};

/** The variant a card would add: the closest match to the shopper's last choices that can be bought. */
export function useCardVariant(product: CardProduct) {
  const wanted = useSyncExternalStore(subscribe, () => choice, () => NONE);
  const buyable = product.variants.filter((v) => (v.price ?? product.basePrice) !== null && !(v.trackStock && v.stock <= 0));
  const score = (v: CardProduct["variants"][number]) => Object.entries(v.options).filter(([k, x]) => wanted[k] === x).length;
  return buyable.reduce<CardProduct["variants"][number] | null>((best, v) => (!best || score(v) > score(best) ? v : best), null);
}

const SHORT: Record<string, string> = { "With chain": "Chain", "Without chain": "No chain" };

/** Size (or chain) and "Add" right on a product card, without opening the product or the bag. */
export function QuickAdd({ product }: { product: CardProduct }) {
  const { items, addItem, updateQty } = useCart();
  const variant = useCardVariant(product);

  const sheet = isStickerSheet(product);
  const books = isColoringBooks(product);
  if (product.isCustomizable || sheet || books) {
    return (
      <Link href={`/product/${product.slug}`} className="mt-3 flex h-11 items-center justify-center rounded-full border-2 border-ink bg-card font-display text-sm font-bold transition-colors hover:bg-ink hover:text-card">
        {sheet ? "Choose stickers" : books ? "Choose books" : "Customize"}
      </Link>
    );
  }
  if (!variant) return null;

  const group = Object.keys(variant.options).find((k) => new Set(product.variants.map((v) => v.options[k])).size > 1);
  const values = group ? [...new Set(product.variants.map((v) => v.options[group]).filter(Boolean))].slice(0, 3) : [];
  const price = variant.price ?? product.basePrice;
  const line = items.find((i) => i.key === variant.id);
  const max = variant.trackStock ? variant.stock : 500;

  const add = () =>
    addItem(
      {
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        variantId: variant.id,
        variantName: variant.name,
        promoGroup: offerGroupFor(product.promoGroup, variant.options),
        imageUrl: variantImage(product, variant.options)?.url ?? null,
        unitPrice: price,
        quantity: 1,
      },
      { quiet: true },
    );

  return (
    <div className="mt-3 space-y-2">
      {group && (
        <div role="group" aria-label={`${group} for ${product.name}`} className="flex rounded-full bg-paper-deep p-1">
          {values.map((value) => {
            const on = variant.options[group] === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={on}
                aria-label={value}
                onClick={() => choose(group, value)}
                className={cn(
                  "h-9 min-w-0 flex-1 truncate rounded-full px-1 font-display text-xs font-bold transition-colors",
                  on ? "bg-card text-ink shadow-sm" : "text-ink-soft hover:text-ink",
                )}
              >
                {SHORT[value] ?? value}
              </button>
            );
          })}
        </div>
      )}
      {line ? (
        <div className="flex h-11 items-center justify-between rounded-full border-2 border-ink bg-card">
          <button type="button" onClick={() => updateQty(line.key, line.quantity - 1)} aria-label={`One fewer ${product.name}`} className="grid size-11 place-items-center rounded-full hover:text-peel">
            <Minus className="size-4" strokeWidth={2.5} />
          </button>
          <span role="status" className="font-display text-sm font-bold">
            {line.quantity}
            <span className="max-sm:sr-only"> in bag</span>
          </span>
          <button type="button" onClick={add} disabled={line.quantity >= max} aria-label={`One more ${product.name}`} className="grid size-11 place-items-center rounded-full hover:text-peel disabled:opacity-40">
            <Plus className="size-4" strokeWidth={2.5} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={add}
          aria-label={`Add ${product.name}, ${variant.name}, ${formatPrice(price)} to bag`}
          className="flex h-11 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-peel font-display text-sm font-bold text-card transition-colors hover:bg-peel-deep"
        >
          <Plus className="size-4" strokeWidth={3} aria-hidden />
          Add
          <span className="font-mono text-xs font-semibold max-[359px]:hidden">{formatPrice(price)}</span>
        </button>
      )}
    </div>
  );
}
