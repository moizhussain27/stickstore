import type { Testimonial } from "@/config/home";

/**
 * Customer testimonials. Renders nothing until genuine testimonials are supplied
 * (src/config/home.ts today, the database later) — never placeholder quotes.
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;

  return (
    <section className="py-24 md:py-32" aria-labelledby="testimonials-title">
      <div className="container-x">
        <p className="label mb-4 flex items-center gap-3 text-ink-soft">
          <span className="h-px w-8 bg-ink" aria-hidden />
          From our customers
        </p>
        <h2 id="testimonials-title" className="text-[clamp(2.4rem,5.6vw,5rem)] font-black uppercase leading-[0.9] tracking-[-0.05em]">
          In their words.
        </h2>
        <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((t, i) => (
            <li key={i}>
              <figure className="flex h-full flex-col justify-between border-t-2 border-ink pt-6">
                <blockquote className="font-display text-xl font-bold leading-snug tracking-[-0.02em]">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 text-sm text-ink-soft">
                  <span className="font-bold text-ink">{t.name}</span>
                  {t.city && <> · {t.city}</>}
                  {t.product && <span className="block text-ink-mute">{t.product}</span>}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
