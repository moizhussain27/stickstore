import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import type { Product, Promotion } from "@/types/catalog";

/** Short label for the best entry-level offer a product qualifies for. */
export function offerLabelFor(productId: string, promotions: Promotion[]) {
  const promo = promotions
    .filter((p) => p.productIds.includes(productId))
    .sort((a, b) => a.buyQuantity - b.buyQuantity)[0];
  return promo ? `Buy ${promo.buyQuantity} Get ${promo.freeQuantity}` : null;
}

export function ProductRail({
  id,
  eyebrow,
  title,
  products,
  promotions,
  href = "/shop",
}: {
  id: string;
  eyebrow: string;
  title: string;
  products: Product[];
  promotions: Promotion[];
  href?: string;
}) {
  if (!products.length) return null;
  return (
    <section id={id} className="container-x scroll-mt-20 py-20 md:py-28" aria-labelledby={`${id}-title`}>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-14">
        <div>
          <p className="label mb-3 text-ink-mute">{eyebrow}</p>
          <h2 id={`${id}-title`} className="text-[clamp(2.4rem,5.5vw,4.5rem)] font-extrabold">
            {title}
          </h2>
        </div>
        <Link href={href} className="group inline-flex items-center gap-2 font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-tomato">
          Shop all
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
        {products.map((p, i) => (
          <li key={p.id}>
            <Reveal delay={(i % 4) * 0.06}>
              <ProductCard product={p} index={i} offerLabel={offerLabelFor(p.id, promotions)} />
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
