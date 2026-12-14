import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import type { Product, Promotion } from "@/types/catalog";
import { OfferTickets } from "./offer-tickets";

export function OffersSection({ promotions, products }: { promotions: Promotion[]; products: Product[] }) {
  if (!promotions.length) return null;
  const eligibleIds = new Set(promotions.flatMap((p) => p.productIds));
  const eligible = products.filter((p) => eligibleIds.has(p.id));

  return (
    <section id="offers" className="relative scroll-mt-20 bg-ink py-20 text-card md:py-28" aria-labelledby="offers-title">
      <div className="container-x">
        <div className="mb-12 grid gap-6 md:mb-16 md:grid-cols-12 md:items-end">
          <Reveal className="md:col-span-7">
            <p className="label mb-3 text-peel">Special Offers</p>
            <h2 id="offers-title" className="text-[clamp(2.2rem,5vw,4rem)] font-black">
              Stock up. <span className="text-peel">Get more free.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="md:col-span-5">
            <p className="text-base leading-relaxed text-card/75">
              Offers apply automatically per product type — A4 unlocks free A4, Wanted unlocks free Wanted, Keychains unlock free Keychains. Coloring books, mix packs, and sticker packs are excluded.
            </p>
          </Reveal>
        </div>

        <OfferTickets promotions={promotions} />

        {eligible.length > 0 && (
          <Reveal delay={0.14} className="mt-12 flex flex-wrap items-center gap-2.5">
            <span className="label mr-2 text-card/55">Eligible items</span>
            {eligible.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.slug}`}
                className="rounded-full border border-card/25 px-3.5 py-1.5 text-xs font-medium text-card/90 transition-colors hover:border-peel hover:bg-peel hover:text-card"
              >
                {p.name}
              </Link>
            ))}
          </Reveal>
        )}
      </div>
    </section>
  );
}
