"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { BrandMark } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button";
import { MQ, gsap, useGSAP } from "@/lib/motion/gsap";

/**
 * Closing call to action. As it scrolls in, an ink circle wipes up from the bottom edge
 * (clip-path, scrubbed), the headline rises word by word and two prints slide in from
 * the sides. Without motion it is simply an ink section that flows into the footer.
 */
export function FinalCta() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top 95%", end: "top 15%", scrub: 0.6 },
        });
        tl.fromTo("[data-wipe]", { clipPath: "circle(0% at 50% 100%)" }, { clipPath: "circle(150% at 50% 100%)", duration: 1 }, 0)
          .from("[data-word]", { yPercent: 110, stagger: 0.08, duration: 0.5, ease: "power2.out" }, 0.3)
          .from("[data-cta-body]", { y: 30, autoAlpha: 0, duration: 0.3 }, 0.65)
          .fromTo("[data-print='l']", { xPercent: -160, rotate: -30 }, { xPercent: 0, rotate: -10, duration: 0.7 }, 0.3)
          .fromTo("[data-print='r']", { xPercent: 160, rotate: 30 }, { xPercent: 0, rotate: 9, duration: 0.7 }, 0.3)
          .fromTo("[data-cta-mark]", { rotate: -180, scale: 0.3 }, { rotate: 0, scale: 1, duration: 0.6, ease: "back.out(1.4)" }, 0.35);
      });
    },
    { scope: root },
  );

  const words = ["Your", "wall", "is", "waiting."];

  return (
    <section ref={root} className="relative overflow-hidden" aria-labelledby="cta-title">
      <div data-wipe className="relative bg-ink py-28 text-card md:py-40">
        {/* Side prints (decorative, large screens) */}
        <div data-print="l" aria-hidden className="absolute left-[3vw] top-[18%] hidden aspect-[3/4] w-[13vw] bg-card p-[0.6vw] shadow-lift lg:block">
          <div className="relative h-full w-full overflow-hidden">
            <Image src="/images/wanted-poster.jpg" alt="" fill sizes="14vw" className="object-cover" />
          </div>
        </div>
        <div data-print="r" aria-hidden className="absolute bottom-[14%] right-[3vw] hidden aspect-[3/4] w-[12vw] bg-card p-[0.6vw] shadow-lift lg:block">
          <div className="relative h-full w-full overflow-hidden">
            <Image src="/images/hexagon-posters.jpg" alt="" fill sizes="13vw" className="object-cover" />
          </div>
        </div>

        <div className="container-x relative flex flex-col items-center text-center">
          <div data-cta-mark className="w-16 md:w-20">
            <BrandMark variant="icon" tone="dark" alt="" className="h-auto w-full" />
          </div>
          <h2
            id="cta-title"
            className="mt-8 max-w-[11ch] text-[clamp(3rem,10vw,9.5rem)] font-black uppercase leading-[0.84] tracking-[-0.06em]"
          >
            {words.map((w, i) => (
              <span key={w} className="inline-block overflow-hidden pb-[0.06em] align-bottom">
                <span data-word className={`inline-block ${i === words.length - 1 ? "text-peel" : ""}`}>
                  {w}
                </span>
                {i < words.length - 1 && " "}
              </span>
            ))}
          </h2>
          <div data-cta-body className="mt-10 flex flex-col items-center">
            <p className="max-w-md text-base leading-relaxed text-card/70 md:text-lg">
              Start with one custom print or go all in with a mix pack. Pay when it arrives.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/shop" size="lg">
                Shop the collection
                <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-1" strokeWidth={2.5} />
              </ButtonLink>
              <Link
                href="/category/custom-posters"
                className="inline-flex h-14 items-center justify-center rounded-full border-2 border-card/80 px-8 font-display text-[0.95rem] font-bold tracking-tight text-card transition-colors duration-200 hover:bg-card hover:text-ink"
              >
                Create a custom poster
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
