import { Star } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

const reviews = [
  {
    name: "Hamza R.",
    city: "Lahore",
    item: "Custom Wanted Poster + A4 Prints",
    quote:
      "Ordered a custom Wanted poster for my roommate's birthday and added two A4 prints. Print colors came out super crisp and the BOGO extra posters actually matched what I picked.",
  },
  {
    name: "Ayesha K.",
    city: "Karachi",
    item: "Laminated Keychain / PVC Card",
    quote:
      "Got the laminated PVC cards with chains for my gym bag and keys. Thick print, zero peeling after weeks of tossing them in my backpack.",
  },
  {
    name: "Bilal M.",
    city: "Islamabad",
    item: "Mix Pack — 50 Posters",
    quote:
      "Covered my whole desk wall in ten minutes. Packed flat so none of the corners bent during delivery, and Cash on Delivery made ordering effortless.",
  },
];

export function ReviewsSection() {
  return (
    <section className="border-y-2 border-ink bg-card py-20 md:py-28" aria-labelledby="reviews-title">
      <div className="container-x">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label mb-3 text-peel">Customer Reviews</p>
            <h2 id="reviews-title" className="text-[clamp(2.2rem,5vw,3.8rem)] font-black">
              Loved on desks, doors &amp; walls.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
            Honest notes from people who turned blank rooms, notebooks, and keyrings into something personal.
          </p>
        </div>

        <ul className="grid gap-5 md:grid-cols-3">
          {reviews.map((r, i) => (
            <li key={r.name}>
              <Reveal delay={i * 0.08} className="h-full">
                <figure className="flex h-full flex-col justify-between rounded-2xl border-2 border-ink bg-paper p-6 shadow-sticker-sm">
                  <div>
                    <div className="mb-4 flex items-center gap-1 text-peel" aria-label="5 out of 5 stars">
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star key={s} className="size-4 fill-current" />
                      ))}
                    </div>
                    <blockquote className="text-[0.95rem] leading-relaxed text-ink">
                      &ldquo;{r.quote}&rdquo;
                    </blockquote>
                  </div>

                  <figcaption className="mt-6 border-t border-line pt-4">
                    <p className="font-display text-sm font-extrabold">{r.name}</p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {r.city} · <span className="text-ink-mute">{r.item}</span>
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
