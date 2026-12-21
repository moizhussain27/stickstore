"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import type { FormatChip } from "@/lib/catalog/formats";
import { MQ, gsap, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

export type JourneyPanel = {
  slug: string;
  name: string;
  headline: string;
  description: string | null;
  image: string;
  extraImages: string[];
  formatsLabel: string;
  formats: FormatChip[];
};

const pad = (n: number) => String(n).padStart(2, "0");
const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

/**
 * Shop-by-category as a horizontal journey driven by vertical scroll (large screens):
 * a sticky 100vh stage whose track translates sideways. Section height is set in CSS
 * (globals.css → .scene-journey) so nothing shifts when JS boots. Each panel alternates
 * composition and has its own inner parallax. Tablets/phones get a native swipe
 * carousel; reduced motion on desktop gets a static grid.
 */
export function CategoryJourney({ panels }: { panels: JourneyPanel[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.scene, () => {
        const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
        const bar = root.current!.querySelector<HTMLElement>("[data-bar]")!;
        const counter = root.current!.querySelector<HTMLElement>("[data-counter]")!;
        const n = panels.length;
        let last = -1;

        const move = gsap.to(track, {
          x: () => -(track.scrollWidth - window.innerWidth),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              bar.style.transform = `scaleX(${self.progress})`;
              const idx = Math.min(n, Math.max(1, Math.ceil(self.progress * n + 0.35)));
              if (idx !== last) {
                last = idx;
                counter.textContent = pad(idx);
              }
            },
          },
        });

        gsap.utils.toArray<HTMLElement>("[data-panel]", track).forEach((panel, i) => {
          const st = { containerAnimation: move, trigger: panel, start: "left right", end: "right left", scrub: true };
          gsap.fromTo(panel.querySelector("[data-img]"), { xPercent: -9 }, { xPercent: 9, ease: "none", scrollTrigger: st });
          gsap.fromTo(panel.querySelector("[data-num]"), { xPercent: 40 }, { xPercent: -40, ease: "none", scrollTrigger: st });
          const extras = panel.querySelectorAll("[data-extra]");
          if (extras.length) {
            gsap.fromTo(
              extras,
              { rotate: (j) => (j ? 14 : -14), x: 0 },
              { rotate: (j) => (j ? 4 : -5), x: (j) => (j ? 40 : -40), ease: "none", scrollTrigger: st },
            );
          }
          gsap.from(panel.querySelectorAll("[data-reveal]"), {
            y: 50,
            autoAlpha: 0,
            stagger: 0.06,
            ease: "power3.out",
            duration: 0.9,
            scrollTrigger: {
              containerAnimation: move,
              trigger: panel,
              start: i % 2 ? "left 70%" : "left 75%",
              toggleActions: "play none none reverse",
            },
          });
        });
      });

      mm.add(`(max-width: 1023.98px) and ${MQ.motion}`, () => {
        gsap.from("[data-intro] > *", {
          y: 30,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-intro]", start: "top 85%" },
        });
      });
    },
    { scope: root, dependencies: [panels.length] },
  );

  return (
    <section
      ref={root}
      id="categories"
      className="scene-journey relative scroll-mt-16 bg-ink text-card"
      style={{ ["--n" as string]: panels.length }}
      aria-labelledby="journey-title"
    >
      <div className="scene-stage">
        <div data-track className="will-change-transform scene:flex scene:h-full scene:w-max">
          {/* Intro */}
          <div
            data-intro
            className="container-x pb-10 pt-20 md:pt-28 scene:mx-0 scene:flex scene:w-[var(--intro-w)] scene:max-w-none scene:shrink-0 scene:flex-col scene:justify-between scene:py-[14vh] scene:pl-[max(2.5rem,calc((100vw-88rem)/2+2.5rem))] scene:pr-[4vw]"
          >
            <p className="label flex items-center gap-3 text-card/55">
              <span className="h-px w-8 bg-peel" aria-hidden />
              Shop by category
            </p>
            <h2
              id="journey-title"
              className="mt-5 text-[clamp(2.6rem,8vw,4.5rem)] font-black uppercase leading-[0.88] tracking-[-0.05em] scene:mt-0 scene:text-[clamp(3.2rem,5.4vw,6.2rem)]"
            >
              {WORDS[panels.length] ?? panels.length} ways to make it <span className="text-peel">yours.</span>
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-card/65 md:text-base scene:mt-0">
              Custom prints made from your photos, ready-made designs, stickers and coloring books.
              <span className="mt-4 hidden items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.16em] text-card scene:flex">
                Keep scrolling <ArrowRight className="size-4 text-peel" aria-hidden />
              </span>
              <span className="mt-4 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.16em] text-card lg:hidden">
                Swipe to browse <ArrowRight className="size-4 text-peel" aria-hidden />
              </span>
            </p>
          </div>

          {/* Panels */}
          <ol className="no-scrollbar flex snap-x snap-mandatory scroll-px-[clamp(1rem,4vw,2.5rem)] gap-4 overflow-x-auto px-[clamp(1rem,4vw,2.5rem)] pb-20 md:gap-5 lg:motion-reduce:mx-auto lg:motion-reduce:grid lg:motion-reduce:max-w-[88rem] lg:motion-reduce:grid-cols-2 lg:motion-reduce:overflow-visible xl:motion-reduce:grid-cols-3 scene:contents">
            {panels.map((panel, i) => (
              <li
                key={panel.slug}
                data-panel
                className="relative w-[84vw] shrink-0 snap-start sm:w-[58vw] md:w-[44vw] lg:motion-reduce:w-auto scene:h-full scene:w-[var(--panel-w)] scene:border-l scene:border-card/12"
              >
                <Panel panel={panel} index={i} total={panels.length} />
              </li>
            ))}
          </ol>
        </div>

        {/* Progress (scene only) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden scene:block" aria-hidden>
          <div className="container-x flex items-center gap-5 pb-7">
            <span className="font-mono text-xs text-card/70">
              <span data-counter className="text-card">01</span> / {pad(panels.length)}
            </span>
            <span className="relative h-px flex-1 bg-card/20">
              <span data-bar className="absolute inset-0 origin-left scale-x-0 bg-peel" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Panel({ panel, index, total }: { panel: JourneyPanel; index: number; total: number }) {
  const flip = index % 2 === 1;
  const href = `/category/${panel.slug}`;

  return (
    <article
      className={cn(
        "group/panel relative flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-card/15 bg-card/[0.03]",
        "scene:grid scene:grid-cols-12 scene:items-center scene:gap-[2.5vw] scene:rounded-none scene:border-0 scene:bg-transparent scene:px-[4vw] scene:pb-[10vh] scene:pt-[15vh]",
      )}
      aria-labelledby={`cat-${panel.slug}`}
    >
      {/* Giant outline index */}
      <span
        data-num
        aria-hidden
        className={cn(
          "pointer-events-none absolute hidden select-none font-display text-[30vw] font-black leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1.5px_rgb(255_255_255/0.05)] scene:block",
          flip ? "-left-[2vw] top-[-6vh]" : "-right-[2vw] bottom-[-10vh]",
        )}
      >
        {pad(index + 1)}
      </span>

      {/* Visual */}
      <div
        className={cn(
          "relative scene:col-span-7 scene:h-[68vh]",
          flip ? "scene:order-2 scene:self-end" : "scene:self-start",
        )}
      >
        {panel.extraImages.map((src, j) => (
          <div
            key={src}
            data-extra
            aria-hidden
            className={cn(
              "absolute hidden aspect-[3/4] w-[42%] bg-card p-[3%] shadow-lift scene:block",
              // extras peek out on the panel's outer side so they never cover the copy
              flip
                ? j === 0 ? "-right-[7%] top-[5%]" : "-right-[4%] bottom-[3%]"
                : j === 0 ? "-left-[7%] top-[5%]" : "-left-[4%] bottom-[3%]",
            )}
          >
            <div className="relative h-full w-full overflow-hidden">
              <Image src={src} alt="" fill sizes="14vw" className="object-cover" />
            </div>
          </div>
        ))}
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden
          className="relative block aspect-[4/5] overflow-hidden bg-paper-deep scene:aspect-auto scene:h-full scene:w-full scene:rounded-[0.4rem] scene:shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)]"
        >
          <div data-img className="absolute inset-[-10%] will-change-transform">
            <Image
              src={panel.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 30vw, 84vw"
              className="object-cover transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover/panel:scale-[1.04]"
            />
          </div>
        </Link>
      </div>

      {/* Copy */}
      <div className={cn("relative flex flex-1 flex-col p-5 md:p-6 scene:col-span-5 scene:p-0", flip && "scene:order-1")}>
        <p data-reveal className="label flex items-center gap-3 text-card/50">
          <span className="font-mono text-peel">{pad(index + 1)}</span>
          <span className="h-px w-6 bg-card/30" aria-hidden />
          {pad(total)}
        </p>
        <h3
          id={`cat-${panel.slug}`}
          data-reveal
          className="mt-3 text-[clamp(1.9rem,7vw,2.6rem)] font-black uppercase leading-[0.9] tracking-[-0.045em] scene:mt-5 scene:text-[clamp(2.4rem,3.6vw,4.4rem)]"
        >
          {panel.name}
        </h3>
        <p data-reveal className="mt-3 font-display text-lg font-bold tracking-tight text-peel scene:text-[clamp(1.1rem,1.5vw,1.5rem)]">
          {panel.headline}
        </p>
        {panel.description && (
          <p data-reveal className="mt-3 max-w-sm text-sm leading-relaxed text-card/65 scene:text-[0.95rem]">
            {panel.description}
          </p>
        )}

        {panel.formats.length > 0 && (
          <div data-reveal className="mt-5 scene:mt-8">
            <p className="label mb-3 text-card/45">{panel.formatsLabel}</p>
            <ul className="flex flex-wrap gap-2">
              {panel.formats.map((f) => (
                <li key={f.label}>
                  <Link
                    href={f.href}
                    className="inline-flex items-center rounded-full border border-card/25 px-3.5 py-1.5 font-display text-xs font-bold tracking-tight text-card/90 transition-colors duration-200 hover:border-peel hover:bg-peel hover:text-card md:text-sm"
                  >
                    {f.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div data-reveal className="mt-auto pt-6 scene:mt-10 scene:pt-0">
          <Link
            href={href}
            className="group/cta inline-flex items-center gap-3 font-display text-sm font-extrabold uppercase tracking-[0.12em]"
          >
            <span className="grid size-11 place-items-center rounded-full bg-peel text-card transition-transform duration-300 ease-[var(--ease-spring)] group-hover/cta:rotate-45 scene:size-12">
              <ArrowUpRight className="size-5" strokeWidth={2.5} aria-hidden />
            </span>
            Shop {panel.name}
          </Link>
        </div>
      </div>
    </article>
  );
}
