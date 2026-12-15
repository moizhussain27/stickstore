"use client";

import { useRef } from "react";
import { BrandMark } from "@/components/layout/logo";
import { reasons } from "@/config/home";
import { MQ, gsap, useGSAP } from "@/lib/motion/gsap";

/**
 * Why STICKSTORE: a sticky brand column (CSS sticky) beside reasons whose numbered
 * "stickers" spin onto the page as they scroll into view.
 */
export function WhyUs() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>("[data-reason]", root.current).forEach((item) => {
          const st = { trigger: item, start: "top 88%", end: "top 45%", scrub: 0.5 };
          gsap.fromTo(item.querySelector("[data-badge]"), { rotate: -120, scale: 0.3 }, { rotate: 0, scale: 1, ease: "back.out(1.6)", scrollTrigger: st });
          gsap.fromTo(item.querySelectorAll("[data-text]"), { x: 50, autoAlpha: 0 }, { x: 0, autoAlpha: 1, stagger: 0.15, ease: "power2.out", scrollTrigger: st });
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative py-24 md:py-36" aria-labelledby="why-title">
      <div className="container-x grid gap-14 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-32">
            <p className="label mb-4 flex items-center gap-3 text-ink-soft">
              <span className="h-px w-8 bg-ink" aria-hidden />
              Why choose us
            </p>
            <h2 id="why-title" className="text-[clamp(2.6rem,6vw,5.4rem)] font-black uppercase leading-[0.88] tracking-[-0.05em]">
              Printed <br />
              <span className="text-peel">your way.</span>
            </h2>
            <BrandMark
              variant="stacked"
              tone="light"
              alt="STICKSTORE"
              className="mt-10 hidden h-auto w-44 md:block lg:w-52"
              sizes="220px"
            />
          </div>
        </div>

        <ol className="md:col-span-7">
          {reasons.map((r, i) => (
            <li
              key={r.title}
              data-reason
              className="grid grid-cols-[auto_1fr] gap-5 border-t-2 border-ink py-8 md:gap-8 md:py-12"
            >
              <span
                data-badge
                aria-hidden
                className="grid size-14 place-items-center rounded-full border-2 border-ink bg-peel font-mono text-sm font-semibold text-card shadow-sticker-sm md:size-20 md:text-base"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 data-text className="font-display text-[clamp(1.5rem,2.8vw,2.4rem)] font-black uppercase leading-[0.95] tracking-[-0.04em]">
                  {r.title}
                </h3>
                <p data-text className="mt-3 max-w-md text-base leading-relaxed text-ink-soft">
                  {r.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
