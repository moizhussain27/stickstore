import Image from "next/image";
import type { Testimonial } from "@/config/home";
import { cn } from "@/lib/utils";

/** Small tilts so the prints look stuck on by hand, not lined up by a grid. */
const tilts = ["-rotate-2", "rotate-[1.5deg]", "-rotate-1", "rotate-2", "rotate-1", "-rotate-[1.5deg]"];
const tapes = ["left-1/2 -translate-x-1/2 -rotate-3", "left-6 -rotate-12", "right-6 rotate-12", "left-1/2 -translate-x-1/2 rotate-2"];

/**
 * Photos and messages customers sent us, taped to an ink wall like prints. A swipe rail on
 * phones, a loose grid from tablet up. Renders nothing until there are genuine ones in
 * src/config/home.ts — never placeholder quotes.
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  return (
    <section
      id="reviews"
      className="scroll-mt-20 overflow-hidden border-y-2 border-ink bg-ink py-20 text-paper md:py-28"
      aria-labelledby="testimonials-title"
    >
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <h2
          id="testimonials-title"
          className="text-[clamp(2.6rem,8vw,6.5rem)] leading-[0.9] font-black tracking-[-0.04em]"
        >
          Their walls.
          <br />
          <span className="text-sun">Their words.</span>
        </h2>
        <p className="max-w-xs text-sm leading-relaxed text-paper/70">
          Real parcels, photographed by the people who ordered them. Messages are in their own words.
        </p>
      </div>

      <ul
        tabIndex={0}
        aria-label="Customer reviews"
        className={cn(
          "no-scrollbar mt-12 flex snap-x gap-6 overflow-x-auto pt-4 pb-6",
          "[--edge:clamp(1rem,4vw,2.5rem)] [padding-inline:var(--edge)] [scroll-padding-inline:var(--edge)]",
          "md:container-x md:grid md:snap-none md:grid-cols-3 md:gap-x-8 md:gap-y-12 md:overflow-visible lg:grid-cols-4",
        )}
      >
        {items.map((t, i) => (
          <li key={t.photo} className="w-[min(74vw,17rem)] shrink-0 snap-start md:w-auto">
            <figure
              className={cn(
                "group relative flex h-full flex-col bg-paper p-2.5 pb-4 text-ink shadow-[6px_6px_0_0_var(--color-peel)]",
                "transition-transform duration-300 ease-out hover:z-10 hover:rotate-0 hover:-translate-y-1 motion-reduce:transition-none",
                tilts[i % tilts.length],
              )}
            >
              <span aria-hidden className={cn("tape -top-3 z-10", tapes[i % tapes.length])} />
              <div className="relative aspect-[4/5] overflow-hidden bg-paper-deep">
                <Image src={t.photo} alt={t.alt} fill sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 74vw" className="object-cover" />
              </div>
              <blockquote className="mt-3.5 px-1.5 font-display text-[0.95rem] leading-snug font-bold">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
