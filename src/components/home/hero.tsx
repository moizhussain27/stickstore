"use client";

import { m, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { ButtonLink } from "@/components/ui/button";
import { BoltSticker, Starburst, SunSticker } from "@/components/ui/stickers";

const ease = [0.22, 1, 0.36, 1] as const;

/** Pointer-driven parallax layer. Depth scales how far it drifts. */
function Layer({
  x,
  y,
  depth,
  className,
  children,
  delay,
  rotate,
}: {
  x: MotionValue<number>;
  y: MotionValue<number>;
  depth: number;
  className: string;
  children: React.ReactNode;
  delay: number;
  rotate: number;
}) {
  const tx = useTransform(x, (v) => v * depth);
  const ty = useTransform(y, (v) => v * depth);
  return (
    <m.div className={`absolute ${className}`} style={{ x: tx, y: ty }}>
      <m.div
        initial={{ opacity: 0, y: 60, rotate: rotate - 12, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, rotate, scale: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 16, delay }}
        className="h-full w-full"
      >
        {children}
      </m.div>
    </m.div>
  );
}

function Print({ src, alt, sizes, priority }: { src: string; alt: string; sizes: string; priority?: boolean }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl border-2 border-ink bg-card shadow-lift">
      <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
    </div>
  );
}

export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 90, damping: 20, mass: 0.6 });
  const y = useSpring(my, { stiffness: 90, damping: 20, mass: 0.6 });

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section className="relative overflow-hidden" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="container-x grid items-center gap-10 pb-16 pt-8 md:pt-12 lg:grid-cols-12 lg:gap-6 lg:pb-24">
        {/* Copy */}
        <div className="relative z-10 lg:col-span-6">
          <m.p
            className="label mb-6 inline-flex items-center gap-2 text-ink-soft"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }}
          >
            <span className="inline-block size-2 rotate-45 bg-tomato" /> Posters · Keychains · Stickers
          </m.p>

          <h1 className="text-[clamp(3.1rem,8.6vw,7.4rem)] font-extrabold leading-[0.88] tracking-[-0.055em]">
            {["Your walls", "called. They’re"].map((line, i) => (
              <m.span
                key={line}
                className="block"
                initial={{ opacity: 0, y: "0.4em" }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08 + i * 0.08, ease }}
              >
                {line}
              </m.span>
            ))}
            <m.span
              className="relative inline-block"
              initial={{ opacity: 0, y: "0.4em" }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24, ease }}
            >
              <span className="relative z-10">bored.</span>
              {/* Marker swash drawn in after the word lands */}
              <svg className="absolute -bottom-[0.06em] left-[-0.04em] z-0 h-[0.42em] w-[104%]" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden>
                <m.path
                  d="M4 26 C 60 10, 140 8, 296 18 L 294 34 C 180 26, 90 28, 6 38 Z"
                  fill="var(--color-sun)"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.75, ease }}
                />
              </svg>
            </m.span>
          </h1>

          <m.p
            className="mt-7 max-w-[30rem] text-lg leading-relaxed text-ink-soft md:text-xl"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease }}
          >
            Custom posters from your photos, keychains, sticker packs and more. Pick a size, send us your idea, pay when it arrives.
          </m.p>

          <m.div
            className="mt-9 flex flex-wrap items-center gap-4"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5, ease }}
          >
            <ButtonLink href="/shop" size="lg">
              Shop everything
              <ArrowRight className="size-5 transition-transform duration-300 group-hover/btn:translate-x-1" strokeWidth={2.5} />
            </ButtonLink>
            <ButtonLink href="/category/custom-posters" size="lg" variant="outline">
              Make a custom poster
            </ButtonLink>
          </m.div>
        </div>

        {/* Stage */}
        <div ref={stage} className="relative mx-auto aspect-[1/1] w-full max-w-[34rem] lg:col-span-6 lg:max-w-none" aria-hidden>
          <Layer x={x} y={y} depth={-8} rotate={-9} delay={0.25} className="left-[2%] top-[10%] w-[44%] aspect-[3/4]">
            <Print src="/images/custom-portrait.jpg" alt="" sizes="(min-width:1024px) 22vw, 44vw" priority />
          </Layer>
          <Layer x={x} y={y} depth={-14} rotate={7} delay={0.38} className="right-[2%] top-[2%] w-[40%] aspect-[3/4]">
            <Print src="/images/hexagon-posters.jpg" alt="" sizes="(min-width:1024px) 20vw, 40vw" />
          </Layer>
          <Layer x={x} y={y} depth={-22} rotate={-2} delay={0.5} className="left-[27%] top-[26%] w-[48%] aspect-[3/4] z-10">
            <Print src="/images/wanted-poster.jpg" alt="" sizes="(min-width:1024px) 24vw, 48vw" priority />
            <span className="tape -top-3 left-1/2 -translate-x-1/2 -rotate-3" />
          </Layer>
          <Layer x={x} y={y} depth={-30} rotate={10} delay={0.62} className="bottom-[0%] right-[4%] w-[30%] aspect-[3/4] z-20">
            <Print src="/images/keychain-card.jpg" alt="" sizes="(min-width:1024px) 15vw, 30vw" />
          </Layer>

          {/* Floating stickers */}
          <Layer x={x} y={y} depth={-40} rotate={-12} delay={0.9} className="left-[-2%] bottom-[8%] z-30 w-[30%]">
            <div className="animate-float [--r:0deg]">
              <Starburst top="BUY 1" bottom="GET 1 FREE" />
            </div>
          </Layer>
          <Layer x={x} y={y} depth={-34} rotate={0} delay={1} className="right-[30%] top-[-2%] z-30 w-[17%]">
            <div className="animate-float [--r:-6deg] [animation-delay:-2s]">
              <SunSticker />
            </div>
          </Layer>
          <Layer x={x} y={y} depth={-26} rotate={14} delay={1.1} className="right-[-1%] top-[44%] z-30 w-[12%]">
            <div className="animate-float [--r:4deg] [animation-delay:-4s]">
              <BoltSticker />
            </div>
          </Layer>
        </div>
      </div>
    </section>
  );
}
