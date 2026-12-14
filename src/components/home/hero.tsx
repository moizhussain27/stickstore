"use client";

import { m, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { BrandMark } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button";
import { SparkSticker, Starburst } from "@/components/ui/stickers";

const ease = [0.22, 1, 0.36, 1] as const;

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
        initial={{ opacity: 0, y: 56, rotate: rotate - 10, scale: 0.92 }}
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
    <div className="relative h-full w-full overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-lift">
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
      <div className="container-x grid items-center gap-12 pb-16 pt-6 md:pt-12 lg:grid-cols-12 lg:gap-6 lg:pb-24">
        {/* Left: Editorial headline & actions */}
        <div className="relative z-10 lg:col-span-6">
          <m.p
            className="label mb-5 inline-flex items-center gap-2.5 text-ink-soft"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }}
          >
            <span className="inline-block size-2.5 rounded-[3px] bg-peel" />
            Custom Posters · Keychains · Stickers
          </m.p>

          <h1 className="text-[clamp(2.9rem,7.2vw,6.2rem)] font-black leading-[0.92] tracking-[-0.045em]">
            {["Peel it.", "Stick it.", "Make it"].map((line, i) => (
              <m.span
                key={line}
                className="block"
                initial={{ opacity: 0, y: "0.35em" }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.06 + i * 0.08, ease }}
              >
                {line}
              </m.span>
            ))}
            <m.span
              className="relative inline-block"
              initial={{ opacity: 0, y: "0.35em" }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3, ease }}
            >
              <span className="relative z-10 text-peel">yours.</span>
              <svg
                className="absolute -bottom-[0.06em] left-[-0.02em] z-0 h-[0.22em] w-[104%]"
                viewBox="0 0 300 26"
                preserveAspectRatio="none"
                aria-hidden
              >
                <m.path
                  d="M4 18 C 80 6, 190 6, 296 14"
                  fill="none"
                  stroke="var(--color-ink)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.72, ease }}
                />
              </svg>
            </m.span>
          </h1>

          <m.p
            className="mt-6 max-w-[31rem] text-base leading-relaxed text-ink-soft md:text-lg"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.38, ease }}
          >
            Turn your favorite photos into custom posters, wanted prints, hexagons, and PVC keychains — or grab sticker and wall mix packs ready to go.
          </m.p>

          <m.div
            className="mt-8 flex flex-wrap items-center gap-3.5"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.46, ease }}
          >
            <ButtonLink href="/shop" size="lg">
              Shop Everything
              <ArrowRight className="size-4 transition-transform duration-300 group-hover/btn:translate-x-1" strokeWidth={2.5} />
            </ButtonLink>
            <ButtonLink href="/category/custom-posters" size="lg" variant="outline">
              Custom Posters
            </ButtonLink>
          </m.div>

          <m.ul
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 text-xs font-medium text-ink-soft"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            {["Cash on Delivery", "Buy 1 Get 1 Free offers", "Custom & Ready-to-Hang"].map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Check className="size-3.5 text-peel" strokeWidth={3} />
                {item}
              </li>
            ))}
          </m.ul>
        </div>

        {/* Right: Layered tactile collage stage */}
        <div
          ref={stage}
          className="relative mx-auto aspect-square w-full max-w-[34rem] lg:col-span-6 lg:max-w-none"
          aria-hidden
        >
          <Layer x={x} y={y} depth={-8} rotate={-8} delay={0.22} className="left-[2%] top-[9%] aspect-[3/4] w-[44%]">
            <Print src="/images/custom-portrait.jpg" alt="" sizes="(min-width:1024px) 22vw, 44vw" priority />
          </Layer>
          <Layer x={x} y={y} depth={-14} rotate={7} delay={0.34} className="right-[2%] top-[2%] aspect-[3/4] w-[40%]">
            <Print src="/images/hexagon-posters.jpg" alt="" sizes="(min-width:1024px) 20vw, 40vw" />
          </Layer>
          <Layer x={x} y={y} depth={-22} rotate={-2} delay={0.44} className="left-[26%] top-[24%] z-10 aspect-[3/4] w-[48%]">
            <Print src="/images/wanted-poster.jpg" alt="" sizes="(min-width:1024px) 24vw, 48vw" priority />
            <span className="tape -top-3 left-1/2 -translate-x-1/2 -rotate-3" />
          </Layer>
          <Layer x={x} y={y} depth={-30} rotate={9} delay={0.56} className="bottom-[0%] right-[3%] z-20 aspect-[3/4] w-[30%]">
            <Print src="/images/keychain-card.jpg" alt="" sizes="(min-width:1024px) 15vw, 30vw" />
          </Layer>

          {/* Offer starburst */}
          <Layer x={x} y={y} depth={-38} rotate={-11} delay={0.78} className="bottom-[7%] left-[-1%] z-30 w-[29%]">
            <div className="animate-float [--r:0deg]">
              <Starburst top="BUY 1" bottom="GET 1 FREE" />
            </div>
          </Layer>

          {/* Official STICKSTORE brand icon floating seal */}
          <Layer x={x} y={y} depth={-32} rotate={8} delay={0.88} className="right-[31%] top-[-2%] z-30 w-[16%]">
            <div className="animate-float [--r:6deg] [animation-delay:-2s] drop-shadow-[4px_4px_0_rgb(17_17_17/0.22)]">
              <BrandMark variant="icon" tone="light" alt="" className="h-full w-full" />
            </div>
          </Layer>

          {/* Peel spark accent */}
          <Layer x={x} y={y} depth={-24} rotate={12} delay={0.96} className="right-[-1%] top-[44%] z-30 w-[11%]">
            <div className="animate-float [--r:4deg] [animation-delay:-3.5s]">
              <SparkSticker />
            </div>
          </Layer>
        </div>
      </div>
    </section>
  );
}
