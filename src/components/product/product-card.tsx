"use client";

import Link from "next/link";
import { ProductImage } from "@/components/product/product-image";
import { QuickAdd, useCardVariant } from "@/components/product/quick-add";
import { MIN_COLORING_BOOKS, isColoringBooks } from "@/lib/catalog/coloring-books";
import { isStickerSheet } from "@/lib/catalog/stickers";
import { variantImage } from "@/lib/promotions/engine";
import { formatPrice, fromPrice, oldPrice } from "@/lib/utils";
import type { Product } from "@/types/catalog";

/**
 * STICKSTORE Product Card: the photo and name open the product, the controls under them add it
 * to the bag straight away. The photo follows the chosen option (with / without chain).
 */
export function ProductCard({
  product,
  offerLabel,
  priority,
  index = 0,
}: {
  product: Product;
  offerLabel?: string | null;
  priority?: boolean;
  index?: number;
}) {
  const from = fromPrice(product.basePrice, product.variants);
  const price = formatPrice(isColoringBooks(product) && from !== null ? from * MIN_COLORING_BOOKS : from);
  // On sale: show the main price with the old one crossed out instead of "from".
  const was = oldPrice(product, product.basePrice);
  const sheet = isStickerSheet(product);
  const books = isColoringBooks(product);
  const option = useCardVariant(product)?.options;
  // A sticker sheet always shows the whole sheet, coloring books the whole set.
  const image = sheet || books ? product.images[0] : variantImage(product, option);
  const tilt = index % 2 === 0 ? "group-hover:-rotate-[1deg]" : "group-hover:rotate-[1deg]";

  return (
    <div>
      <Link
        href={`/product/${product.slug}`}
        className="group relative block outline-none"
        aria-label={`${product.name}${was ? `, ${formatPrice(product.basePrice)}, was ${formatPrice(was)}` : price ? `, from ${price}` : ""}`}
      >
        <div
          className={`relative overflow-hidden rounded-[1.25rem] border-2 border-ink bg-card transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-quint)] group-hover:-translate-y-1.5 group-hover:shadow-sticker-lg group-focus-visible:shadow-sticker-lg ${tilt}`}
        >
          <div className="relative aspect-[4/5] w-full bg-paper-deep">
            <ProductImage
              src={image?.url ?? null}
              label={product.name}
              alt={image?.alt ?? product.name}
              fill
              priority={priority}
              sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw"
              className="object-cover transition-transform duration-500 ease-[var(--ease-out-quint)] group-hover:scale-[1.06]"
            />
          </div>

          {offerLabel && (
            <span className="absolute left-3 top-3 -rotate-3 rounded-full border-2 border-ink bg-peel px-2.5 py-1 font-display text-[0.7rem] font-extrabold uppercase tracking-wide text-card shadow-sticker-sm transition-transform duration-300 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-105">
              {offerLabel}
            </span>
          )}
          {product.isCustomizable && (
            <span className="label absolute right-3 top-3 rounded-full bg-ink px-2.5 py-1.5 text-[0.6rem] text-card">
              Custom
            </span>
          )}

          <span className="absolute inset-x-3 bottom-3 flex translate-y-[calc(100%+1rem)] items-center justify-between rounded-full border-2 border-ink bg-card px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-ink transition-transform duration-300 ease-[var(--ease-out-quint)] group-hover:translate-y-0 max-md:hidden">
            View options <span aria-hidden className="text-peel">→</span>
          </span>
        </div>

        <div className="mt-3 flex flex-col justify-between gap-1 px-0.5 md:mt-3.5 md:flex-row md:items-start md:gap-2">
          <div className="min-w-0">
            <p className="label text-ink-mute max-md:hidden">{product.categoryName}</p>
            <h3 className="line-clamp-2 font-display text-[0.95rem] font-extrabold leading-snug tracking-[-0.02em] transition-colors group-hover:text-peel md:mt-1 md:text-lg">
              {product.name}
            </h3>
          </div>
          <p className="shrink-0 font-mono md:pt-[1.25rem] text-xs font-semibold md:text-sm">
            {was ? (
              <span className="flex items-baseline gap-1.5 leading-tight md:flex-col md:items-end md:gap-0">
                <s className="text-[0.7rem] font-normal text-ink-mute md:text-xs">{formatPrice(was)}</s>
                <span className="text-peel">{formatPrice(product.basePrice)}</span>
              </span>
            ) : price ? (
              <>
                {new Set(product.variants.map((v) => v.price ?? product.basePrice)).size > 1 && <span className="text-ink-mute">from </span>}
                {price}
                {sheet && <span className="text-ink-mute"> each</span>}
                {books && <span className="text-ink-mute"> for {MIN_COLORING_BOOKS}</span>}
              </>
            ) : (
              <span className="text-ink-mute">Price soon</span>
            )}
          </p>
        </div>
      </Link>
      <QuickAdd product={product} />
    </div>
  );
}
