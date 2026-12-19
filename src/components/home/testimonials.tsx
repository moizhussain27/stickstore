import Image from "next/image";
import type { Testimonial } from "@/config/home";
import { cn } from "@/lib/utils";

/**
 * Photos and messages customers sent us, as a row to swipe or scroll. Renders nothing until
 * there are genuine ones in src/config/home.ts — never placeholder quotes.
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  return (
    <section id="reviews" className="scroll-mt-20 overflow-hidden py-20 md:py-28" aria-labelledby="testimonials-title">
      <div className="container-x">
        <h2 id="testimonials-title" className="text-[clamp(2.2rem,5vw,4rem)] font-black">
          What customers sent us.
        </h2>
        <p className="mt-3 text-base text-ink-soft">Real photos and messages from STICKSTORE customers.</p>
      </div>
      <ul
        tabIndex={0}
        aria-label="Customer reviews"
        className="no-scrollbar mt-10 flex snap-x gap-4 overflow-x-auto pb-12 [--edge:max(clamp(1rem,4vw,2.5rem),calc((100vw-88rem)/2+2.5rem))] [padding-inline:var(--edge)] [scroll-padding-inline:var(--edge)] sm:gap-6"
      >
        {items.map((t, i) => (
          <li key={t.photo} className={cn("w-[min(72vw,17.5rem)] shrink-0 snap-start", i % 2 === 1 && "md:mt-10")}>
            <figure>
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-paper-deep">
                <Image src={t.photo} alt={t.alt} fill sizes="280px" className="object-cover" />
              </div>
              <blockquote className="relative -mt-8 ml-3 mr-1 rounded-2xl rounded-tl-sm bg-card px-4 py-3.5 text-[0.95rem] font-medium leading-snug shadow-lift">
                {t.quote}
              </blockquote>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
