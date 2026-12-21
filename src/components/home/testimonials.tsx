import Image from "next/image";
import type { ChatScreenshot, Testimonial } from "@/config/home";
import { cn } from "@/lib/utils";

/** People send a message in pieces: "…" or "......" in a quote marks where one bubble ended. */
const bubbles = (quote: string) =>
  quote
    .split(/\s*(?:…|\.{3,})\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

/** A chat app's dark wallpaper: faint doodle dots over near-black green. */
const WALLPAPER =
  "bg-[#0b141a] bg-[radial-gradient(rgb(255_255_255/0.035)_1px,transparent_1.5px)] [background-size:14px_14px]";

/** Received-message bubble; the first in a run gets the little tail on its top-left corner. */
function Bubble({ tail, className, children }: { tail?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("relative max-w-[85%] rounded-lg bg-[#202c33] text-[#e9edef] shadow-[0_1px_0.5px_rgb(0_0_0/0.13)]", tail && "rounded-tl-none", className)}>
      {tail && (
        <span aria-hidden className="absolute -left-2 top-0 h-3 w-2 bg-[#202c33] [clip-path:polygon(0_0,100%_0,100%_100%)]" />
      )}
      {children}
    </div>
  );
}

/**
 * What customers sent us, shown the way it arrived: their photo, then their message as chat
 * bubbles in their own words. Whole screenshots go first, as sent. No names, ratings or
 * timestamps are added. Renders nothing until there are genuine ones in src/config/home.ts.
 */
export function Testimonials({ items, screenshots = [] }: { items: Testimonial[]; screenshots?: ChatScreenshot[] }) {
  if (!items.length && !screenshots.length) return null;
  return (
    <section id="reviews" className="scroll-mt-20 overflow-hidden bg-ink py-20 text-paper md:py-28" aria-labelledby="testimonials-title">
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <h2 id="testimonials-title" className="text-[clamp(2.6rem,8vw,6.5rem)] leading-[0.9] font-black tracking-[-0.04em]">
          Straight from
          <br />
          <span className="text-sun">our inbox.</span>
        </h2>
        <p className="max-w-xs text-sm leading-relaxed text-paper/65">
          Photos and messages customers sent us after their parcel arrived. Their words, their spelling.
        </p>
      </div>

      <ul
        tabIndex={0}
        aria-label="Customer messages"
        className={cn(
          "no-scrollbar mt-12 flex snap-x items-start gap-4 overflow-x-auto pb-4",
          "[--edge:clamp(1rem,4vw,2.5rem)] [padding-inline:var(--edge)] [scroll-padding-inline:var(--edge)]",
          "md:container-x md:block md:columns-2 md:gap-5 md:overflow-visible lg:columns-3",
        )}
      >
        {screenshots.map((s) => (
          <li key={s.src} className="w-[min(82vw,22rem)] shrink-0 snap-start md:mb-5 md:w-auto md:break-inside-avoid">
            <figure className="overflow-hidden rounded-2xl border border-white/10">
              <Image src={s.src} alt={s.alt} width={s.width} height={s.height} sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 82vw" className="h-auto w-full" />
              <figcaption className="bg-white/5 px-4 py-2.5 text-xs text-paper/55">Screenshot, as the customer sent it</figcaption>
            </figure>
          </li>
        ))}

        {items.map((t) => (
          <li key={t.photo} className="w-[min(82vw,22rem)] shrink-0 snap-start md:mb-5 md:w-auto md:break-inside-avoid">
            <figure className={cn("flex flex-col items-start gap-[3px] overflow-hidden rounded-2xl border border-white/[0.06] px-4 py-4 pl-5", WALLPAPER)}>
              <Bubble tail className="w-[85%] p-[3px]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-md">
                  <Image src={t.photo} alt={t.alt} fill sizes="(min-width: 1024px) 26vw, (min-width: 768px) 40vw, 72vw" className="object-cover" />
                </div>
              </Bubble>
              <blockquote className="contents">
                {bubbles(t.quote).map((line, i) => (
                  <Bubble key={i} className="px-2.5 py-1.5">
                    <p className="text-[0.9375rem] leading-[1.35]">{line}</p>
                  </Bubble>
                ))}
              </blockquote>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
