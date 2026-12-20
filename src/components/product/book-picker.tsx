"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { DeliveryRulesList, type DeliveryRules } from "@/components/cart/order-rules";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { COLORING_GROUP, MIN_COLORING_BOOKS, coloringBooks } from "@/lib/catalog/coloring-books";
import { offerGroupFor } from "@/lib/promotions/engine";
import { cn, formatPrice } from "@/lib/utils";
import type { Product } from "@/types/catalog";

/** The coloring books page: pick at least five books, each in its own size, and add them together. */
export function BookPicker({ product, deliveryRules }: { product: Product; deliveryRules: DeliveryRules }) {
  const { items, addItem, openDrawer } = useCart();
  const { books, sizes } = useMemo(() => coloringBooks(product), [product]);
  const [size, setSize] = useState(sizes[0] ?? "A4");
  const [picked, setPicked] = useState<Record<string, number>>({});

  const options = useMemo(() => books.flatMap((b) => Object.values(b.sizes).map((o) => ({ ...o, imageUrl: b.imageUrl }))), [books]);
  const chosen = options.filter((o) => picked[o.variantId]);
  const count = chosen.reduce((n, o) => n + picked[o.variantId], 0);
  const total = chosen.reduce((n, o) => n + picked[o.variantId] * o.price, 0);
  const inBag = items.filter((i) => i.promoGroup?.split(":")[0] === COLORING_GROUP).reduce((n, i) => n + i.quantity, 0);
  const toGo = Math.max(0, MIN_COLORING_BOOKS - inBag - count);
  const each = options.length ? Math.min(...options.map((o) => o.price)) : null;

  // The WhatsApp button moves up, off this page's bar.
  useEffect(() => {
    document.body.dataset.bottomBar = "";
    return () => {
      delete document.body.dataset.bottomBar;
    };
  }, []);

  const set = (id: string, n: number) => setPicked((p) => ({ ...p, [id]: Math.max(0, n) }));
  const addAll = () => {
    for (const o of chosen) {
      addItem(
        {
          productId: product.id,
          productSlug: product.slug,
          productName: product.name,
          variantId: o.variantId,
          variantName: o.variantName,
          promoGroup: offerGroupFor(product.promoGroup, o.options),
          imageUrl: o.imageUrl,
          unitPrice: o.price,
          quantity: picked[o.variantId],
        },
        { quiet: true },
      );
    }
    setPicked({});
    openDrawer();
  };

  if (each === null) {
    return (
      <>
        <h1 className="text-[clamp(2.2rem,5vw,4.2rem)] font-black leading-[0.95] tracking-[-0.045em]">{product.name}</h1>
        <p className="mt-6 font-bold">The coloring books are sold out right now.</p>
      </>
    );
  }

  return (
    <div>
      <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <h1 className="text-[clamp(2.6rem,8vw,6.5rem)] font-black leading-[0.9] tracking-[-0.05em]">{product.name}</h1>
          <p className="mt-4 max-w-prose text-base leading-relaxed text-ink-soft">
            {product.description ?? `Choose any ${MIN_COLORING_BOOKS} or more. Mix the characters however you like.`}
          </p>
        </div>
        <dl className="flex divide-x-2 divide-ink rounded-2xl bg-sun py-4 text-ink lg:col-span-5">
          <div className="flex-1 px-4 text-center">
            <dt className="text-sm">Any {MIN_COLORING_BOOKS} books</dt>
            <dd className="mt-1 font-display text-2xl font-black leading-none">{formatPrice(each * MIN_COLORING_BOOKS)}</dd>
          </div>
          <div className="flex-1 px-4 text-center">
            <dt className="text-sm">Each extra book</dt>
            <dd className="mt-1 font-display text-2xl font-black leading-none">{formatPrice(each)}</dd>
          </div>
        </dl>
      </div>

      {sizes.length > 1 && (
        <div className="sticky top-16 z-10 -mx-2 mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 bg-paper px-2 py-2 md:top-[4.75rem]">
          <span id="book-size" className="font-display text-base font-bold">Size</span>
          <div role="group" aria-labelledby="book-size" className="flex rounded-full bg-paper-deep p-1">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={s === size}
                onClick={() => setSize(s)}
                className={cn("h-11 min-w-20 rounded-full px-5 font-display text-sm font-bold transition-colors", s === size ? "bg-ink text-card" : "text-ink-soft hover:text-ink")}
              >
                {s}
              </button>
            ))}
          </div>
          <p className="text-sm text-ink-soft max-sm:hidden">Same price. Switch any time to mix sizes.</p>
        </div>
      )}

      <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
        {books.map((b, i) => {
          const o = b.sizes[size];
          const n = o ? (picked[o.variantId] ?? 0) : 0;
          const picks = Object.entries(b.sizes).filter(([, x]) => picked[x.variantId]);
          return (
            <li key={b.title} className="flex flex-col">
              <button
                type="button"
                onClick={() => o && set(o.variantId, Math.min(o.max, n + 1))}
                disabled={!o}
                aria-label={`Add ${b.title}, ${size}`}
                className={cn(
                  "relative aspect-[4/5] overflow-hidden rounded-[1.25rem] border-2 bg-paper-deep transition-[border-color,box-shadow] disabled:opacity-40",
                  picks.length ? "border-peel shadow-sticker" : "border-ink",
                )}
              >
                <ProductImage src={b.imageUrl} label={b.title} alt={`${b.title} coloring book`} fill priority={i < 4} sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 47vw" className="object-cover" />
                {picks.length > 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-peel px-3 py-1.5 font-display text-xs font-extrabold text-card">
                    {picks.map(([s, x]) => `${picked[x.variantId]} × ${s}`).join(", ")}
                  </span>
                )}
              </button>
              <h2 className="flex-1 px-0.5 pb-2 pt-2.5 text-[0.95rem] font-extrabold leading-snug tracking-[-0.02em]">{b.title}</h2>
              {n > 0 && o ? (
                <div className="flex h-11 items-center justify-between rounded-full border-2 border-ink bg-card">
                  <button type="button" onClick={() => set(o.variantId, n - 1)} aria-label={`One fewer ${b.title}, ${size}`} className="grid size-11 place-items-center hover:text-peel">
                    <Minus className="size-4" strokeWidth={2.5} />
                  </button>
                  <span className="font-display text-sm font-bold">
                    {n} × {size}
                  </span>
                  <button type="button" onClick={() => set(o.variantId, n + 1)} disabled={n >= o.max} aria-label={`One more ${b.title}, ${size}`} className="grid size-11 place-items-center hover:text-peel disabled:opacity-40">
                    <Plus className="size-4" strokeWidth={2.5} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => o && set(o.variantId, 1)}
                  disabled={!o}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-card font-display text-sm font-bold transition-colors hover:bg-ink hover:text-card disabled:opacity-40"
                >
                  {o ? (
                    <>
                      <Plus className="size-4" strokeWidth={3} aria-hidden />
                      Pick <span className="sr-only">{b.title} in </span>
                      {size}
                    </>
                  ) : (
                    `No ${size}`
                  )}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <div className="sticky bottom-3 z-20 mt-8 rounded-[1.5rem] bg-ink p-3 text-card sm:p-4">
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="flex gap-1.5 max-[479px]:hidden" aria-hidden>
            {Array.from({ length: MIN_COLORING_BOOKS }, (_, i) => (
              <span key={i} className={cn("h-8 w-2.5 rounded-sm transition-colors sm:h-10 sm:w-4", i < inBag + count ? "bg-sun" : "bg-card/25")} />
            ))}
          </div>
          <p role="status" className="min-w-0 flex-1 text-sm leading-snug">
            <strong className="block font-display text-base">{count === 0 ? "No books picked" : `${count} ${count === 1 ? "book" : "books"}, ${formatPrice(total)}`}</strong>
            {toGo > 0 ? `Pick ${toGo} more to order` : count > 0 ? "Add as many more as you like" : "Your bag already has five"}
          </p>
          <Button type="button" size="lg" onClick={addAll} disabled={count === 0 || toGo > 0} className="shrink-0 max-sm:px-5">
            Add to bag
          </Button>
        </div>
      </div>

      <div className="mt-8 max-w-xl border-t border-line pt-5">
        <DeliveryRulesList rules={deliveryRules} />
      </div>
    </div>
  );
}
