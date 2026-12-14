import Image from "next/image";
import Link from "next/link";
import { formatPrice, fromPrice } from "@/lib/utils";
import type { Product } from "@/types/catalog";

/**
 * Product card — server component, CSS-only hover (lift, tilt, image zoom, sticker pop)
 * so a grid of cards ships zero JavaScript.
 */
export function ProductCard({
  product,
  offerLabel,
  priority,
  index = 0,
}: {
  product: Product;
  /** e.g. "Buy 1 Get 1" when the product is in an active promotion */
  offerLabel?: string | null;
  priority?: boolean;
  index?: number;
}) {
  const price = formatPrice(fromPrice(product.basePrice, product.variants));
  const image = product.images[0];
  const tilt = index % 2 === 0 ? "group-hover:-rotate-[1.2deg]" : "group-hover:rotate-[1.2deg]";

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group relative block outline-none"
      aria-label={`${product.name}${price ? `, from ${price}` : ""}`}
    >
      <div
        className={`relative overflow-hidden rounded-[1.25rem] border-2 border-ink bg-paper-deep transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-quint)] group-hover:-translate-y-1.5 group-hover:shadow-sticker-lg group-focus-visible:shadow-sticker-lg ${tilt}`}
      >
        <div className="relative aspect-[4/5] w-full">
          {image && (
            <Image
              src={image.url}
              alt={image.alt ?? product.name}
              fill
              priority={priority}
              sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw"
              className="object-cover transition-transform duration-500 ease-[var(--ease-out-quint)] group-hover:scale-[1.06]"
            />
          )}
        </div>

        {offerLabel && (
          <span className="absolute left-3 top-3 -rotate-6 rounded-full border-2 border-ink bg-sun px-2.5 py-1 font-display text-xs font-extrabold tracking-tight shadow-sticker-sm transition-transform duration-300 ease-[var(--ease-spring)] group-hover:-rotate-12 group-hover:scale-110">
            {offerLabel}
          </span>
        )}
        {product.isCustomizable && (
          <span className="label absolute right-3 top-3 rounded-full bg-ink px-2.5 py-1.5 text-[0.6rem] text-paper">
            Custom
          </span>
        )}

        <span className="absolute inset-x-3 bottom-3 flex translate-y-[calc(100%+1rem)] items-center justify-between rounded-full border-2 border-ink bg-card px-4 py-2 text-sm font-semibold transition-transform duration-300 ease-[var(--ease-out-quint)] group-hover:translate-y-0 max-md:hidden">
          View options <span aria-hidden>→</span>
        </span>
      </div>

      <div className="mt-3.5 flex items-start justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <p className="label text-ink-mute">{product.categoryName}</p>
          <h3 className="mt-1 line-clamp-2 font-display text-lg font-bold leading-snug tracking-[-0.03em] md:text-xl">
            {product.name}
          </h3>
        </div>
        <p className="shrink-0 pt-[1.2rem] font-mono text-xs font-semibold md:text-sm">
          {price ? (
            <>
              <span className="text-ink-mute">from </span>
              {price}
            </>
          ) : (
            <span className="text-ink-mute">Price soon</span>
          )}
        </p>
      </div>
    </Link>
  );
}
