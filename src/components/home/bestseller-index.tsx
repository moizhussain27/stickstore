"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { MQ, gsap, useGSAP } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils";
import type { ShowcaseProduct } from "./featured-collage";

/**
 * Best sellers as a typographic index. On desktop with a mouse, a print preview
 * follows the cursor and swaps to the hovered row; rows draw their rule and slide
 * their title in as they enter. Touch screens show an inline thumbnail instead.
 */
export function BestsellerIndex({ products }: { products: ShowcaseProduct[] }) {
  const root = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const mover = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>("[data-row]", root.current).forEach((row) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 92%", once: true } });
          tl.fromTo(row.querySelector("[data-rule]"), { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "expo.out" }).from(
            row.querySelectorAll("[data-slide]"),
            { yPercent: 110, duration: 0.9, stagger: 0.05, ease: "expo.out" },
            0.1,
          );
        });
      });
      mm.add(`${MQ.finePointer} and (min-width: 768px)`, () => {
        gsap.set(preview.current, { xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0 });
        mover.current = {
          x: gsap.quickTo(preview.current, "x", { duration: 0.55, ease: "power3" }),
          y: gsap.quickTo(preview.current, "y", { duration: 0.55, ease: "power3" }),
        };
        return () => {
          mover.current = null;
        };
      });
    },
    { scope: root },
  );

  const onMove = (e: React.PointerEvent) => {
    if (!mover.current || !root.current) return;
    const r = root.current.getBoundingClientRect();
    mover.current.x(e.clientX - r.left);
    mover.current.y(e.clientY - r.top);
  };
  const show = (i: number) => {
    setActive(i);
    if (mover.current) gsap.to(preview.current, { autoAlpha: 1, scale: 1, rotate: i % 2 ? 4 : -4, duration: 0.45, ease: "power3.out" });
  };
  const hide = () => {
    if (mover.current) gsap.to(preview.current, { autoAlpha: 0, scale: 0.6, duration: 0.35, ease: "power3.in" });
  };

  if (!products.length) return null;

  return (
    <section
      ref={root}
      id="bestsellers"
      className="relative scroll-mt-16 border-y-2 border-ink bg-card py-24 md:py-32"
      aria-labelledby="best-title"
      onPointerMove={onMove}
    >
      <div className="container-x">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="label mb-4 flex items-center gap-3 text-ink-soft">
              <span className="h-px w-8 bg-ink" aria-hidden />
              Best sellers
            </p>
            <h2 id="best-title" className="text-[clamp(2.5rem,6.4vw,5.8rem)] font-black uppercase leading-[0.88] tracking-[-0.05em]">
              The ones everyone <span className="text-peel">sticks with.</span>
            </h2>
          </div>
          <Link
            href="/shop?sort=featured"
            className="group inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.12em] underline decoration-2 underline-offset-[7px] hover:decoration-peel md:col-span-4 md:justify-self-end"
          >
            See all
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <ol className="mt-14 md:mt-20" onPointerLeave={hide}>
          {products.map((p, i) => (
            <li key={p.id} data-row className="relative">
              <span data-rule aria-hidden className="absolute inset-x-0 top-0 h-px origin-left bg-ink/25" />
              <Link
                href={`/product/${p.slug}`}
                onPointerEnter={() => show(i)}
                onFocus={() => setActive(i)}
                className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-5 outline-none md:grid-cols-12 md:gap-6 md:py-8"
              >
                <span className="relative size-14 shrink-0 overflow-hidden rounded-md bg-paper-deep md:hidden">
                  {p.image && <Image src={p.image} alt="" fill sizes="56px" className="object-cover" />}
                </span>
                <span className="hidden overflow-hidden font-mono text-sm text-ink-mute md:col-span-1 md:block">
                  <span data-slide className="block">{String(i + 1).padStart(2, "0")}</span>
                </span>
                <span className="min-w-0 overflow-hidden md:col-span-6">
                  <span data-slide className="block">
                    <span className="block font-display text-[clamp(1.25rem,3.6vw,3.4rem)] font-black uppercase leading-[0.95] tracking-[-0.045em] transition-[color,transform] duration-500 ease-[var(--ease-out-quint)] group-hover:translate-x-3 group-hover:text-peel group-focus-visible:text-peel">
                      {p.name}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs text-ink-mute md:hidden">{p.category}</span>
                </span>
                <span className="hidden overflow-hidden text-sm text-ink-soft md:col-span-3 md:block">
                  <span data-slide className="block">{p.category}</span>
                </span>
                <span className="flex items-center justify-end gap-4 overflow-hidden md:col-span-2">
                  <span data-slide className="hidden font-mono text-sm font-semibold sm:block">
                    {p.price ?? <span className="text-ink-mute">Price soon</span>}
                  </span>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink transition-colors duration-300 group-hover:border-peel group-hover:bg-peel group-hover:text-card md:size-12">
                    <ArrowUpRight className="size-4 md:size-5" strokeWidth={2.5} aria-hidden />
                  </span>
                </span>
              </Link>
            </li>
          ))}
          <li aria-hidden className="h-px bg-ink/25" />
        </ol>
      </div>

      {/* Cursor-following preview (fine pointers only; hidden from assistive tech) */}
      <div
        ref={preview}
        aria-hidden
        className="pointer-events-none invisible absolute left-0 top-0 z-20 hidden aspect-[3/4] w-[clamp(12rem,18vw,17rem)] overflow-hidden rounded-[0.5rem] border-2 border-ink bg-paper-deep opacity-0 shadow-lift md:block"
      >
        {products.map((p, i) =>
          p.image ? (
            <Image
              key={p.id}
              src={p.image}
              alt=""
              fill
              sizes="18vw"
              className={cn("object-cover transition-opacity duration-300", i === active ? "opacity-100" : "opacity-0")}
            />
          ) : null,
        )}
      </div>
    </section>
  );
}
