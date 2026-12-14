import { Reveal } from "@/components/ui/reveal";
import type { Product, Promotion } from "@/types/catalog";
import { OfferTickets } from "./offer-tickets";

export function OffersSection({ promotions, products }: { promotions: Promotion[]; products: Product[] }) {
  if (!promotions.length) return null;
  const eligibleIds = new Set(promotions.flatMap((p) => p.productIds));
  const eligible = products.filter((p) => eligibleIds.has(p.id));

  return (
    <section id="offers" className="relative scroll-mt-20 bg-ink py-20 text-paper md:py-28" aria-labelledby="offers-title">
      <div className="container-x">
        <div className="mb-12 grid gap-6 md:mb-16 md:grid-cols-12 md:items-end">
          <Reveal className="md:col-span-7">
            <p className="label mb-3 text-paper/50">Special offers</p>
            <h2 id="offers-title" className="text-[clamp(2.4rem,5.5vw,4.5rem)] font-extrabold">
              Free stuff. <span className="text-sun">Fair rules.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-5">
            <p className="text-lg leading-relaxed text-paper/70">
              Offers count per type. A4 unlocks free A4, keychains unlock free keychains. Mix packs, sticker packs and coloring books sit this one out.
            </p>
          </Reveal>
        </div>

        <OfferTickets promotions={promotions} />

        {eligible.length > 0 && (
          <Reveal delay={0.15} className="mt-12 flex flex-wrap items-center gap-2.5">
            <span className="label mr-2 text-paper/50">Works on</span>
            {eligible.map((p) => (
              <span key={p.id} className="rounded-full border border-paper/25 px-3.5 py-1.5 text-sm">
                {p.name}
              </span>
            ))}
          </Reveal>
        )}
      </div>
    </section>
  );
}
