"use client";

import { ArrowDown, ArrowRight, Banknote, Camera, Gift } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { ButtonLink } from "@/components/ui/button";
import { MQ, gsap, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";

type FloatingPrint = {
  src: string;
  className: string;
  rotate: number;
  /** how far (in vh) the print travels up while the hero scrolls */
  lift: number;
  spin: number;
  depth: number;
  delay: number;
  tape?: boolean;
};

const prints: FloatingPrint[] = [
  {
    src: "/images/wanted-poster.jpg",
    className: "left-[-3%] top-[-9%] w-[31%] lg:motion-reduce:w-[15%] scene:left-[25.5vw] scene:top-[39vh] scene:w-[10vw]",
    rotate: -9,
    lift: 95,
    spin: -22,
    depth: 18,
    delay: 0.55,
    tape: true,
  },
  {
    src: "/images/keychain-card.jpg",
    className: "bottom-[-10%] right-[-2%] w-[27%] lg:motion-reduce:w-[13%] scene:bottom-auto scene:right-[22.5vw] scene:top-[68vh] scene:w-[9.5vw]",
    rotate: 8,
    lift: 130,
    spin: 26,
    depth: 26,
    delay: 0.7,
  },
  {
    src: "/images/sticker-pack.jpg",
    className: "right-[3%] top-[-12%] w-[24%] lg:motion-reduce:w-[12%] scene:right-[5vw] scene:top-[13vh] scene:w-[8.5vw]",
    rotate: 6,
    lift: 70,
    spin: 14,
    depth: 12,
    delay: 0.85,
    tape: true,
  },
];

function Perk({ icon: Icon, tone, className, children }: { icon: typeof Gift; tone: string; className?: string; children: React.ReactNode }) {
  return (
    <li className={cn("anim-fade-up inline-flex items-center gap-2 rounded-xl border border-line bg-card py-1.5 pl-1.5 pr-3 text-xs font-semibold shadow-paper", className)}>
      <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-lg", tone)}>
        <Icon className="size-4" />
      </span>
      {children}
    </li>
  );
}

/**
 * Cinematic opening. On large screens (motion allowed) the stage is sticky for ~110vh:
 * the collage "card" opens to a full-bleed wall, the headline splits apart and the
 * floating prints drift away at different depths. Elsewhere it is a static layout with
 * a light CSS entrance. Entrance animations live on inner elements so they never fight
 * GSAP's scroll transforms on the outer ones.
 */
export function HeroScene({ offerLine }: { offerLine: string | null }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.scene, () => {
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });

        tl.fromTo(
          q("[data-media]"),
          { clipPath: "inset(54% 35% 7% 35% round 20px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.7 },
          0,
        )
          .fromTo(q("[data-media-img]"), { scale: 1.32 }, { scale: 1, duration: 0.7 }, 0)
          .to(q("[data-line='1']"), { xPercent: -55, autoAlpha: 0, duration: 0.55 }, 0)
          .to(q("[data-line='2']"), { xPercent: 55, autoAlpha: 0, duration: 0.55 }, 0)
          .to(q("[data-fade]"), { y: -50, autoAlpha: 0, duration: 0.3, stagger: 0.03 }, 0);

        q<HTMLElement>("[data-print]").forEach((el) => {
          tl.to(
            el,
            {
              yPercent: -Number(el.dataset.lift) * 4,
              rotate: Number(el.dataset.spin),
              autoAlpha: 0,
              duration: 0.75,
            },
            0,
          );
        });

        tl.fromTo(q("[data-shade]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0.6).fromTo(
          q("[data-caption] p"),
          { y: 60, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.3, stagger: 0.06 },
          0.66,
        );
      });

      // Subtle pointer depth on the floating prints (desktop mouse only).
      mm.add(`${MQ.scene} and ${MQ.finePointer}`, () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-depth]", root.current);
        const movers = items.map((el) => ({
          depth: Number(el.dataset.depth),
          x: gsap.quickTo(el, "x", { duration: 0.8, ease: "power3" }),
          y: gsap.quickTo(el, "y", { duration: 0.8, ease: "power3" }),
        }));
        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          movers.forEach((m) => {
            m.x(nx * m.depth * -2);
            m.y(ny * m.depth * -2);
          });
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="scene-hero relative scene:-mt-[4.75rem]" aria-labelledby="hero-title">
      <div className="scene-stage relative overflow-x-clip pb-14 pt-6 md:pt-10 scene:overflow-hidden scene:p-0">
        {/* ── Copy ─────────────────────────────────────────── */}
        <div className="container-x relative z-20 scene:static">
          <p
            data-fade
            className="label inline-flex items-center gap-2.5 text-ink-soft scene:absolute scene:left-[max(2.5rem,calc((100vw-88rem)/2+2.5rem))] scene:top-[12.5vh]"
          >
            <span className="anim-fade-up inline-flex items-center gap-2.5">
              <span className="inline-block size-2.5 rounded-[3px] bg-peel" aria-hidden />
              Peel it. Stick it.
            </span>
          </p>

          <h1
            id="hero-title"
            className="mt-4 font-black uppercase leading-[0.84] tracking-[-0.055em] text-[clamp(3.5rem,17vw,7.5rem)] scene:mt-0 scene:text-[11.6vw]"
          >
            <span
              data-line="1"
              className="block overflow-hidden pb-[0.04em] scene:absolute scene:left-[max(2.5rem,calc((100vw-88rem)/2+2.5rem))] scene:top-[15.5vh]"
            >
              <span className="anim-rise block [animation-delay:80ms]">Make it</span>
            </span>{" "}
            <span
              data-line="2"
              className="block overflow-hidden pb-[0.04em] text-peel scene:absolute scene:right-[max(2.5rem,calc((100vw-88rem)/2+2.5rem))] scene:top-[30.5vh]"
            >
              <span className="anim-rise relative isolate inline-block [animation-delay:200ms]">
                {/* Marker swipe behind the word */}
                <span aria-hidden className="anim-swipe absolute inset-x-0 bottom-[0.02em] -z-10 h-[0.2em] -rotate-1 rounded-full bg-sun" />
                yours.
              </span>
            </span>
          </h1>

          <div className="mt-6 max-w-md scene:absolute scene:left-[max(2.5rem,calc((100vw-88rem)/2+2.5rem))] scene:top-[60vh] scene:mt-0 scene:w-[max(21vw,19rem)] scene:max-w-[22rem]">
            <p data-fade className="text-base leading-relaxed text-ink-soft md:text-lg scene:text-[clamp(0.95rem,1.15vw,1.1rem)]">
              <span className="anim-fade-up block [animation-delay:420ms]">
                Custom posters from your photos, PVC keychains, sticker packs and wall-sized mix packs — printed by
                STICKSTORE, paid for on delivery.
              </span>
            </p>
            <div data-fade className="mt-7">
              <div className="anim-fade-up flex flex-wrap gap-3 whitespace-nowrap [animation-delay:540ms]">
                <ButtonLink href="/shop" size="lg">
                  Shop the collection
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-1" strokeWidth={2.5} />
                </ButtonLink>
                <ButtonLink href="/customized" size="lg" variant="outline">
                  Customize your own
                </ButtonLink>
              </div>
            </div>
          </div>

          <ul
            data-fade
            className="mt-6 flex flex-wrap gap-2 scene:absolute scene:right-[max(2.5rem,calc((100vw-88rem)/2+2.5rem))] scene:top-[62vh] scene:mt-0 scene:hidden scene:flex-col scene:items-end xl:scene:flex"
          >
            <Perk icon={Banknote} tone="bg-leaf text-card" className="[animation-delay:620ms]">Cash on Delivery</Perk>
            <Perk icon={Camera} tone="bg-peel text-card" className="[animation-delay:690ms]">Made from your photo</Perk>
            {offerLine && <Perk icon={Gift} tone="bg-sun text-ink" className="[animation-delay:760ms]">{offerLine}</Perk>}
            <li className="anim-fade-up mt-5 hidden items-center justify-end gap-2 font-display text-xs font-bold uppercase tracking-[0.16em] text-ink [animation-delay:860ms] scene:inline-flex">
              Scroll to explore
              <ArrowDown className="anim-cue size-4" strokeWidth={2.5} aria-hidden />
            </li>
          </ul>
        </div>

        {/* ── Media card → full-bleed wall ─────────────────── */}
        <div className="container-x relative mt-12 scene:contents">
          <div className="anim-card-in [animation-delay:150ms] scene:contents">
            <div
              data-media
              className="relative z-10 aspect-[4/3] overflow-hidden lg:motion-reduce:aspect-[2/1] rounded-[1.25rem] border-2 border-ink bg-paper-deep scene:absolute scene:inset-0 scene:aspect-auto scene:rounded-none scene:border-0 scene:[clip-path:inset(54%_35%_7%_35%_round_20px)]"
            >
              <div data-media-img className="absolute inset-0 will-change-transform">
                <Image
                  src="/images/hero-wall-collage.jpg"
                  alt="A wall styled with STICKSTORE posters, hexagon prints, a wanted poster, keychains and stickers"
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 100vw, 92vw"
                  className="object-cover"
                />
              </div>
              <div
                data-shade
                aria-hidden
                className="invisible absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgb(17_17_17/0.78))] opacity-0"
              />
              <div
                data-caption
                className="absolute inset-x-0 bottom-0 hidden scene:block"
              >
                <div className="container-x flex items-end justify-between gap-8 pb-[7vh]">
                  <p className="invisible max-w-[14ch] font-display text-[5.2vw] font-black uppercase leading-[0.88] tracking-[-0.05em] text-card opacity-0">
                    Every wall starts blank.
                  </p>
                  <p className="invisible max-w-[22rem] pb-2 text-right text-base leading-relaxed text-card/80 opacity-0">
                    Six ways to fill it — from a single custom print to a hundred-poster mix pack.
                  </p>
                </div>
              </div>
            </div>

            {/* Floating prints (decorative) */}
            {prints.map((p) => (
              <div
                key={p.src}
                data-print
                data-lift={p.lift}
                data-spin={p.spin}
                aria-hidden
                className={cn("pointer-events-none absolute z-20 aspect-[3/4]", p.className)}
              >
                <div data-depth={p.depth} className="h-full w-full">
                  <div
                    className="anim-drop h-full w-full"
                    style={{ animationDelay: `${p.delay}s`, ["--from-r" as string]: `${p.rotate * 2}deg` }}
                  >
                    <div
                      className="relative h-full w-full bg-card p-[5%] shadow-lift ring-1 ring-ink/10"
                      style={{ transform: `rotate(${p.rotate}deg)` }}
                    >
                      <div className="relative h-full w-full overflow-hidden">
                        <Image src={p.src} alt="" fill sizes="(min-width: 1024px) 12vw, 30vw" className="object-cover" />
                      </div>
                      {p.tape && <span className="tape -top-2.5 left-1/2 -translate-x-1/2 rotate-[-4deg]" />}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
