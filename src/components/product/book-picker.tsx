"use client";

import { Minus, Plus, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { Fragment, useEffect, useMemo, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { DeliveryRulesList, PriceWithWas, type DeliveryRules } from "@/components/cart/order-rules";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { LazyVideo } from "@/components/ui/lazy-video";
import { productExtras } from "@/config/product-extras";
import { BOOK_SET, COLORING_GROUP, FREE_BOX_NOTE, FREE_WITH_BOOKS, bookPrice, coloringBooks } from "@/lib/catalog/coloring-books";
import { cn, formatPrice } from "@/lib/utils";
import type { Product } from "@/types/catalog";

const VIDEO_AFTER = 10;

/** The coloring books page: pick any books and add them together. Five or more cost less and bring a free color box. */
export function BookPicker({ product, minOrderTotal, deliveryRules }: { product: Product; minOrderTotal: number; deliveryRules: DeliveryRules }) {
  const { items, addItem, openDrawer } = useCart();
  const books = useMemo(() => coloringBooks(product), [product]);
  const { video, size } = productExtras[product.categorySlug] ?? {};
  const [picked, setPicked] = useState<Record<string, number>>({});

  const chosen = books.filter((o) => picked[o.variantId]);
  const count = chosen.reduce((n, o) => n + picked[o.variantId], 0);
  const inBag = items.filter((i) => i.promoGroup === COLORING_GROUP).reduce((n, i) => n + i.quantity, 0);
  const toGo = Math.max(0, BOOK_SET - inBag - count);
  const total = chosen.reduce((n, o) => n + picked[o.variantId] * bookPrice(o.price, inBag + count), 0);
  const was = chosen.reduce((n, o) => n + picked[o.variantId] * o.price, 0);
  const each = books.length ? Math.min(...books.map((b) => b.price)) : null;
  // The video sits in the list after this many books, where people are still scrolling.
  const videoAfter = Math.min(VIDEO_AFTER, books.length);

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
          variantName: o.title,
          promoGroup: COLORING_GROUP,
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
            {product.description ?? `Choose one or more. Mix the characters however you like.`}
          </p>
          {size && (
            <p className="mt-3 text-sm text-ink-soft">
              <strong className="text-ink">Size:</strong> {size}
            </p>
          )}
        </div>
        <div className="rounded-2xl bg-sun text-ink lg:col-span-5">
          <dl className="flex divide-x-2 divide-ink py-4">
            <div className="flex-1 px-4 text-center">
              <dt className="text-sm">1 to {BOOK_SET - 1} books</dt>
              <dd className="mt-1 font-display text-2xl font-black leading-none">
                {formatPrice(each)} <span className="text-sm font-bold">each</span>
              </dd>
            </div>
            <div className="flex-1 px-4 text-center">
              <dt className="text-sm">
                {BOOK_SET} or more
                {each !== null && bookPrice(each, BOOK_SET) < each && (
                  <s className="ml-2 font-display font-bold">
                    <span className="sr-only">instead of </span>
                    {formatPrice(each)}
                  </s>
                )}
              </dt>
              <dd className="mt-1 font-display text-2xl font-black leading-none">
                {formatPrice(bookPrice(each, BOOK_SET))} <span className="text-sm font-bold">each</span>
              </dd>
            </div>
          </dl>
          <div className="flex items-center gap-4 rounded-b-2xl bg-peel px-4 py-3 text-card">
            <Image src="/images/color-box.webp" alt="Example of a 12-piece color pencil box" width={433} height={712} sizes="80px" className="h-28 w-auto shrink-0 -rotate-3 sm:h-32" />
            <p className="font-display text-base font-extrabold leading-snug sm:text-lg">
              Free {FREE_WITH_BOOKS} with {BOOK_SET} or more books
              <span className="mt-1 block font-sans text-sm font-medium">{FREE_BOX_NOTE}</span>
            </p>
          </div>
        </div>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
        {books.map((b, i) => {
          const n = picked[b.variantId] ?? 0;
          return (
            <Fragment key={b.title}>
            <li className="flex flex-col">
              <button
                type="button"
                onClick={() => set(b.variantId, Math.min(b.max, n + 1))}
                aria-label={`Pick ${b.title}`}
                className={cn(
                  "relative aspect-[4/5] overflow-hidden rounded-[1.25rem] border-2 bg-paper-deep transition-[border-color,box-shadow]",
                  n > 0 ? "border-peel shadow-sticker" : "border-ink",
                )}
              >
                <ProductImage src={b.imageUrl} label={b.title} alt={`${b.title} coloring book`} fill priority={i < 4} sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 47vw" className="object-cover" />
                {n > 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-peel px-3 py-1.5 font-display text-xs font-extrabold text-card">
                    {n} picked
                  </span>
                )}
              </button>
              <h2 className="flex-1 px-0.5 pb-2 pt-2.5 text-[0.95rem] font-extrabold leading-snug tracking-[-0.02em]">{b.title}</h2>
              {n > 0 ? (
                <div className="flex h-11 items-center justify-between rounded-full border-2 border-ink bg-card">
                  <button type="button" onClick={() => set(b.variantId, n - 1)} aria-label={`One fewer ${b.title}`} className="grid size-11 place-items-center hover:text-peel">
                    <Minus className="size-4" strokeWidth={2.5} />
                  </button>
                  <span className="font-display text-sm font-bold">{n}</span>
                  <button type="button" onClick={() => set(b.variantId, n + 1)} disabled={n >= b.max} aria-label={`One more ${b.title}`} className="grid size-11 place-items-center hover:text-peel disabled:opacity-40">
                    <Plus className="size-4" strokeWidth={2.5} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => set(b.variantId, 1)}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-card font-display text-sm font-bold transition-colors hover:bg-ink hover:text-card"
                >
                  <Plus className="size-4" strokeWidth={3} aria-hidden />
                  Pick <span className="sr-only">{b.title}</span>
                </button>
              )}
            </li>
            {video && i + 1 === videoAfter && (
              <li className="col-span-full my-4 grid items-center gap-6 rounded-3xl bg-ink p-4 text-card sm:p-6 md:grid-cols-2 lg:gap-12">
                <LazyVideo name={video.name} label={video.label} width={720} height={900} className="aspect-[4/5] w-full max-w-md rounded-2xl md:justify-self-end" />
                <div>
                  <p className="label mb-3 text-sun">Before you pick</p>
                  <h2 className="text-[clamp(2.2rem,5vw,4rem)] font-black leading-[0.9] tracking-[-0.045em]">Look inside.</h2>
                  <p className="mt-4 max-w-sm text-base leading-relaxed text-card/75">Real pages from our books, then the covers. Keep scrolling for more characters.</p>
                </div>
              </li>
            )}
            </Fragment>
          );
        })}
      </ul>

      <div className="sticky bottom-3 z-20 mt-8 rounded-[1.5rem] bg-ink p-3 text-card sm:p-4">
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="flex gap-1.5 max-[479px]:hidden" aria-hidden>
            {Array.from({ length: BOOK_SET }, (_, i) => (
              <span key={i} className={cn("h-8 w-2.5 rounded-sm transition-colors sm:h-10 sm:w-4", i < inBag + count ? "bg-sun" : "bg-card/25")} />
            ))}
          </div>
          <p role="status" className="min-w-0 flex-1 text-sm leading-snug">
            <strong className="block font-display text-base">
              {count === 0 ? (
                "No books picked"
              ) : (
                <>
                  {count} {count === 1 ? "book" : "books"}, <PriceWithWas price={total} was={was} wasClassName="text-sm text-card/75" />
                </>
              )}
            </strong>
            {was > total && <span className="font-bold text-sun">You save {formatPrice(was - total)}. </span>}
            {toGo > 0
              ? `${toGo} more for a free color box${each !== null && bookPrice(each, BOOK_SET) < each ? ` and ${formatPrice(bookPrice(each, BOOK_SET))} each` : ""}`
              : "Free color box included"}
          </p>
          <Button type="button" size="lg" onClick={addAll} disabled={count === 0} className="shrink-0 max-sm:px-5">
            Add to bag
          </Button>
        </div>
      </div>

      <div className="mt-12">
        <div>
          <div className="max-w-xl border-t border-line pt-5">
            <DeliveryRulesList rules={deliveryRules} />
            {minOrderTotal > 0 && (
              <p className="mt-2 flex items-start gap-2.5 text-xs leading-relaxed text-ink-soft">
                <ShoppingBag className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
                <span>
                  <strong className="text-ink">Minimum order:</strong> {formatPrice(minOrderTotal)}, together with anything else in your bag
                </span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
