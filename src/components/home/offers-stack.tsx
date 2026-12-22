"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { ButtonLink } from "@/components/ui/button";
import { MQ, gsap, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

export type OfferTicket = { id: string; buy: number; free: number };

const themes = [
  { card: "bg-ink text-card", num: "text-peel", sub: "text-card/60", rule: "border-card/20" },
  { card: "bg-paper text-ink", num: "text-ink", sub: "text-ink-soft", rule: "border-ink/20" },
  { card: "bg-card text-ink", num: "text-peel", sub: "text-ink-soft", rule: "border-ink/20" },
];

const fmtRatio = (r: number) => `${Number.isInteger(r) ? r : r.toFixed(2).replace(/0$/, "")}×`;

/**
 * Special offers as tickets that stack on top of each other (CSS sticky — native scroll,
 * nothing pinned by JS). With motion allowed, the ticket underneath recedes as the next
 * one lands. Offer copy is generated from live promotion data, and the eligibility notes
 * describe how the cart's promotion engine applies them — nothing here grants an offer.
 */
export function OffersStack({
  offers,
  eligible,
  excluded,
  stickerOffer,
}: {
  offers: OfferTicket[];
  eligible: { name: string; href: string }[];
  excluded: string[];
  /** The stickers' own offer, smallest one; null when there is none. */
  stickerOffer: { buy: number; free: number } | null;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-ticket]", root.current);
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          gsap.to(card, {
            scale: 0.9,
            yPercent: -4,
            filter: "brightness(0.82)",
            ease: "none",
            scrollTrigger: { trigger: next, start: "top 92%", end: "top 25%", scrub: true },
          });
        });
        gsap.from("[data-offers-head] > *", {
          y: 60,
          autoAlpha: 0,
          stagger: 0.1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-offers-head]", start: "top 80%" },
        });
      });
    },
    { scope: root },
  );

  if (!offers.length) return null;

  return (
    <section
      ref={root}
      id="offers"
      className="relative scroll-mt-16 bg-peel py-24 text-card md:py-32"
      aria-labelledby="offers-title"
    >
      <div className="container-x">
        <div data-offers-head className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="label mb-4 flex items-center gap-3 text-card/80">
              <span className="h-px w-8 bg-card" aria-hidden />
              Special offers
            </p>
            <h2 id="offers-title" className="text-[clamp(2.7rem,7.5vw,7rem)] font-black uppercase leading-[0.86] tracking-[-0.05em]">
              Buy more.
              <br />
              <span className="text-ink">Take home way more.</span>
            </h2>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-card/85 md:col-span-4 md:justify-self-end">
            Stack up custom prints, posters and keychains and the free ones are added to your bag automatically.
          </p>
        </div>

        <ol className="mt-14 md:mt-20">
          {offers.map((o, i) => {
            const t = themes[i % themes.length];
            const total = o.buy + o.free;
            return (
              <li
                key={o.id}
                className="sticky mb-[8vh] last:mb-0"
                style={{ top: `calc(5.5rem + ${i * 1.4}rem)` }}
              >
                <article
                  data-ticket
                  className={cn(
                    "ticket-edge relative grid origin-top overflow-hidden rounded-[1.5rem] shadow-[0_30px_60px_-25px_rgb(17_17_17/0.55)] will-change-transform md:min-h-[54vh] md:grid-cols-12",
                    t.card,
                  )}
                  aria-label={`Buy ${o.buy} get ${o.free} free`}
                >
                  <div className="flex flex-col justify-between gap-8 p-7 md:col-span-8 md:p-12">
                    <p className={cn("label", t.sub)}>Offer {String(i + 1).padStart(2, "0")}</p>
                    <div className="font-display font-black uppercase leading-[0.82] tracking-[-0.06em]">
                      <p className="text-[clamp(3.4rem,11vw,10rem)]">
                        Buy <span className={t.num}>{o.buy}</span>
                      </p>
                      <p className="text-[clamp(3.4rem,11vw,10rem)]">
                        Get <span className={t.num}>{o.free}</span>
                        <span className="ml-[0.2em] align-top text-[0.32em] tracking-[-0.02em]">free</span>
                      </p>
                    </div>
                  </div>

                  <div
                    className={cn(
                      "flex flex-col justify-between gap-6 border-t-2 border-dashed p-7 md:col-span-4 md:border-l-2 md:border-t-0 md:p-12",
                      t.rule,
                    )}
                  >
                    <p className={cn("font-mono text-sm", t.sub)}>
                      Pay for {o.buy}, take home {total}.
                    </p>
                    <div>
                      <p className={cn("font-display text-[clamp(3rem,6vw,5.5rem)] font-black leading-none tracking-[-0.05em]", t.num)}>
                        {fmtRatio(total / o.buy)}
                      </p>
                      <p className={cn("mt-2 text-sm", t.sub)}>the items you pay for, on eligible products</p>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>

        <div className="mt-16 grid gap-8 border-t border-card/30 pt-10 md:mt-24 md:grid-cols-12">
          <div className="md:col-span-7">
            <h3 className="label mb-4 text-card/80">How offers work</h3>
            <p className="max-w-xl text-sm leading-relaxed text-card/90 md:text-base">
              Offers apply only to eligible products, and free items match the type you buy. Your bag shows exactly which
              free items you’ve unlocked before you check out.
              {excluded.length > 0 && <> Not included: {excluded.join(", ")}.</>}
              {stickerOffer && <> Stickers have their own offer: buy {stickerOffer.buy}, get {stickerOffer.free} free.</>}
            </p>
            {eligible.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Eligible products">
                {eligible.map((p) => (
                  <li key={p.href}>
                    <Link
                      href={p.href}
                      className="inline-flex rounded-full border border-card/40 px-3.5 py-1.5 text-xs font-semibold text-card transition-colors hover:bg-card hover:text-ink"
                    >
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex flex-wrap gap-3 md:col-span-5 md:justify-self-end md:self-end">
            <ButtonLink href="/shop?offers=1" variant="ink" size="lg">
              Shop offer items
              <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-1" strokeWidth={2.5} />
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
