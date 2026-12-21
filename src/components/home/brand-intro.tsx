"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useRef } from "react";
import { BrandMark } from "@/components/layout/logo";
import { MQ, gsap, useGSAP } from "@/lib/motion/gsap";

type Segment = { text: string; accent?: boolean } | { image: string; alt: string };

const statement: Segment[] = [
  { text: "STICKSTORE prints the things that make a space feel like yours —" },
  { image: "/images/real/gojo-set.webp", alt: "A set of our Gojo posters" },
  { text: "custom posters", accent: true },
  { text: "from your own photos," },
  { image: "/images/journey/keychain-gojo.webp", alt: "Our Gojo keychain" },
  { text: "keychains", accent: true },
  { text: "for your pocket and" },
  { image: "/images/real/stickers.webp", alt: "Our Solo Leveling sticker sheets" },
  { text: "stickers", accent: true },
  { text: "for everything else. Pick a format, send your picture, pay when it arrives." },
];

/**
 * Brand statement. Each word brightens as it scrolls through the viewport (scrubbed,
 * not pinned), and small product chips pop into the sentence. Static & fully legible
 * with reduced motion or without JS.
 */
export function BrandIntro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const units = gsap.utils.toArray<HTMLElement>("[data-unit]", root.current);
        gsap.fromTo(
          units,
          { opacity: 0.13 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: { trigger: "[data-statement]", start: "top 82%", end: "bottom 48%", scrub: 0.4 },
          },
        );
        gsap.fromTo(
          gsap.utils.toArray<HTMLElement>("[data-chip]", root.current),
          { scale: 0.2, rotate: -25 },
          {
            scale: 1,
            rotate: (i) => [-6, 5, -4][i % 3],
            ease: "back.out(2)",
            stagger: 0.35,
            scrollTrigger: { trigger: "[data-statement]", start: "top 78%", end: "bottom 55%", scrub: 0.4 },
          },
        );
        gsap.fromTo(
          "[data-mark]",
          { rotate: -18, y: 40 },
          { rotate: 6, y: -40, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative py-24 md:py-36" aria-labelledby="intro-title">
      <div className="container-x grid gap-10 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-3">
          <h2 id="intro-title" className="label flex items-center gap-3 text-ink-soft">
            <span className="h-px w-8 bg-ink" aria-hidden />
            About STICKSTORE
          </h2>
          <div data-mark className="mt-8 hidden w-24 md:block lg:w-28">
            <BrandMark variant="icon" tone="light" alt="" className="h-auto w-full drop-shadow-[5px_5px_0_rgb(17_17_17/0.18)]" />
          </div>
        </div>

        <div className="md:col-span-9">
          <p
            data-statement
            className="font-display text-[clamp(1.7rem,3.6vw,3.4rem)] font-extrabold leading-[1.1] tracking-[-0.035em] text-ink"
          >
            {statement.map((seg, i) =>
              "image" in seg ? (
                <span
                  key={i}
                  data-unit
                  className="mx-[0.12em] inline-block h-[0.82em] w-[1.25em] -translate-y-[0.06em] align-baseline"
                >
                  <span data-chip className="relative block h-full w-full overflow-hidden rounded-full border-2 border-ink">
                    <Image src={seg.image} alt={seg.alt} fill sizes="80px" className="object-cover" />
                  </span>
                </span>
              ) : (
                <Fragment key={i}>
                  {seg.text.split(" ").map((word, w) => (
                    <Fragment key={w}>
                      <span data-unit className={seg.accent ? "text-peel" : undefined}>
                        {word}
                      </span>{" "}
                    </Fragment>
                  ))}
                </Fragment>
              ),
            )}
          </p>

          <Link
            href="/about"
            className="group mt-10 inline-flex items-center gap-3 font-display text-sm font-bold uppercase tracking-[0.14em]"
          >
            <span className="grid size-11 place-items-center rounded-full border-2 border-ink transition-colors duration-300 group-hover:bg-ink group-hover:text-card">
              →
            </span>
            Our story
          </Link>
        </div>
      </div>
    </section>
  );
}
