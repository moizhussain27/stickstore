"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { ProductImage } from "@/components/product/product-image";
import { MQ, gsap, useGSAP } from "@/lib/motion/gsap";

export type ShowcaseProduct = {
  id: string;
  slug: string;
  name: string;
  category: string;
  image: string | null;
  alt: string;
  price: string | null;
  offer: string | null;
  custom: boolean;
};

const ratios = ["aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[3/4]", "aspect-[4/5]", "aspect-square"];
const columnShift = [
  { from: 0, to: -70 },
  { from: 140, to: -140 },
  { from: 50, to: -110 },
];

/**
 * Featured products as an editorial three-column collage. Columns drift at different
 * speeds (large screens) and every image is unveiled with a clip-path wipe as it
 * enters. Tablets/phones get a two-column grid with the same wipe; reduced motion is static.
 */
export function FeaturedCollage({ products }: { products: ShowcaseProduct[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.scene, () => {
        gsap.utils.toArray<HTMLElement>("[data-col]", root.current).forEach((col, i) => {
          const s = columnShift[i % columnShift.length];
          gsap.fromTo(
            col,
            { y: s.from },
            { y: s.to, ease: "none", scrollTrigger: { trigger: "[data-grid]", start: "top bottom", end: "bottom top", scrub: 0.6 } },
          );
        });
      });
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>("[data-tile]", root.current).forEach((tile) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: tile, start: "top 90%", once: true } });
          tl.fromTo(
            tile.querySelector("[data-wipe]"),
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.out" },
          )
            .fromTo(tile.querySelector("[data-zoom]"), { scale: 1.3 }, { scale: 1, duration: 1.4, ease: "expo.out" }, 0)
            .from(tile.querySelectorAll("[data-meta]"), { y: 16, autoAlpha: 0, duration: 0.7, stagger: 0.06, ease: "power3.out" }, 0.25);
        });
        gsap.from("[data-feat-title] > span > span", {
          yPercent: 105,
          stagger: 0.08,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-feat-title]", start: "top 85%" },
        });
      });
    },
    { scope: root },
  );

  if (!products.length) return null;
  const columns = [0, 1, 2].map((c) => products.filter((_, i) => i % 3 === c));

  return (
    <section ref={root} id="featured" className="relative scroll-mt-16 overflow-x-clip py-24 md:py-36" aria-labelledby="featured-title">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="label mb-4 flex items-center gap-3 text-ink-soft">
              <span className="h-px w-8 bg-ink" aria-hidden />
              Featured
            </p>
            <h2
              id="featured-title"
              data-feat-title
              className="text-[clamp(2.7rem,8vw,7.5rem)] font-black uppercase leading-[0.86] tracking-[-0.055em]"
            >
              <span className="block overflow-hidden pb-[0.05em]">
                <span className="block">Fresh off</span>
              </span>
              <span className="block overflow-hidden pb-[0.05em]">
                <span className="block text-peel">the press.</span>
              </span>
            </h2>
          </div>
          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 font-display text-sm font-bold uppercase tracking-[0.12em] underline decoration-2 underline-offset-[7px] hover:decoration-peel"
          >
            Shop all products
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div data-grid className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-24 md:grid-cols-3 md:gap-x-6 lg:gap-x-10">
          {columns.map((col, c) => (
            <div key={c} data-col className="max-md:contents md:flex md:flex-col md:gap-16">
              {col.map((p) => {
                const index = products.indexOf(p);
                return <Tile key={p.id} product={p} index={index} ratio={ratios[index % ratios.length]} />;
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Tile({ product: p, index, ratio }: { product: ShowcaseProduct; index: number; ratio: string }) {
  return (
    <Link
      href={`/product/${p.slug}`}
      data-tile
      className="group block outline-none"
      aria-label={`${p.name}${p.price ? `, from ${p.price}` : ""}`}
    >
      <div data-wipe className={`relative overflow-hidden rounded-[0.6rem] bg-paper-deep ${ratio}`}>
        <div data-zoom className="absolute inset-0">
          <ProductImage
            src={p.image}
            label={p.name}
            alt={p.alt}
            fill
            sizes="(min-width: 768px) 30vw, 48vw"
            className="object-cover transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
          />
        </div>
        {p.offer && (
          <span className="absolute left-3 top-3 -rotate-2 rounded-full bg-peel px-2.5 py-1 font-display text-[0.65rem] font-extrabold uppercase tracking-wide text-card md:text-xs">
            {p.offer}
          </span>
        )}
        {p.custom && (
          <span className="label absolute right-3 top-3 rounded-full bg-ink px-2.5 py-1.5 text-[0.58rem] text-card">Custom</span>
        )}
        <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between bg-ink px-4 py-3 font-display text-xs font-bold uppercase tracking-[0.14em] text-card transition-transform duration-500 ease-[var(--ease-out-quint)] group-hover:translate-y-0 group-focus-visible:translate-y-0 max-md:hidden">
          View product <ArrowUpRight className="size-4 text-peel" aria-hidden />
        </span>
      </div>
      <div className="mt-3 flex flex-col gap-1 md:mt-4 md:flex-row md:items-start md:justify-between md:gap-3">
        <div className="min-w-0">
          <p data-meta className="label flex gap-2 text-ink-mute">
            <span className="font-mono text-peel">{String(index + 1).padStart(2, "0")}</span>
            <span className="truncate">{p.category}</span>
          </p>
          <h3
            data-meta
            className="mt-1.5 font-display text-base font-extrabold leading-tight tracking-[-0.02em] transition-colors group-hover:text-peel md:text-xl"
          >
            {p.name}
          </h3>
        </div>
        <p data-meta className="shrink-0 font-mono text-xs font-semibold md:pt-5 md:text-sm">
          {p.price ?? <span className="text-ink-mute">Price soon</span>}
        </p>
      </div>
    </Link>
  );
}
