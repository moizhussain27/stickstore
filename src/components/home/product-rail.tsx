import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";
import type { Product, Promotion } from "@/types/catalog";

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
  linkLabel = "Shop all",
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  products: Product[];
  promotions: Promotion[];
  href?: string;
  linkLabel?: string;
  className?: string;
}) {
  if (!products.length) return null;
  return (
    <section id={id} className={cn("scroll-mt-20 py-20 md:py-28", className)} aria-labelledby={`${id}-title`}>
      <div className="container-x">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-14">
          <div>
            <p className="label mb-3 text-peel">{eyebrow}</p>
            <h2 id={`${id}-title`} className="text-[clamp(2.2rem,5vw,4rem)] font-black">
              {title}
            </h2>
          </div>
          <Link
            href={href}
            className="group inline-flex items-center gap-2 font-display text-sm font-bold underline decoration-2 underline-offset-[6px] hover:decoration-peel"
          >
            {linkLabel}
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-x-3.5 gap-y-10 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
          {products.map((p, i) => (
            <li key={p.id}>
              <Reveal delay={(i % 4) * 0.05}>
                <ProductCard product={p} index={i} offerLabel={offerLabelFor(p.id, promotions)} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
