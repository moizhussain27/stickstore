import { ArrowUpRight, Layers } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { formatPrice, fromPrice } from "@/lib/utils";
import type { Product } from "@/types/catalog";

const packHighlights: Record<string, { count: string; note: string }> = {
  "mix-pack-21": { count: "21", note: "A4 + A5 + A6 starter bundle" },
  "mix-pack-50": { count: "50", note: "Full bedroom wall refresh" },
  "mix-pack-100": { count: "100", note: "Floor-to-ceiling takeover" },
};

export function MixPacksSection({ packs }: { packs: Product[] }) {
  if (!packs.length) return null;

  return (
    <section className="container-x py-20 md:py-28" aria-labelledby="mix-title">
      <div className="overflow-hidden rounded-[1.75rem] border-2 border-ink bg-card shadow-sticker-lg">
        <div className="grid lg:grid-cols-12">
          {/* Left image showcase */}
          <div className="relative min-h-[20rem] border-b-2 border-ink bg-paper-deep lg:col-span-5 lg:min-h-[34rem] lg:border-b-0 lg:border-r-2">
            <Image
              src="/images/mix-pack.jpg"
              alt="Bundle of assorted STICKSTORE posters tied with string"
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
            <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-card px-3.5 py-1.5 shadow-sticker-sm">
              <Layers className="size-3.5 text-peel" strokeWidth={2.5} />
              <span className="label text-[0.65rem]">Curated Wall Bundles</span>
            </div>
          </div>

          {/* Right interactive pack tiers */}
          <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7 lg:p-12">
            <div>
              <Reveal>
                <p className="label mb-3 text-peel">Mix Packs</p>
                <h2 id="mix-title" className="text-[clamp(2rem,4.4vw,3.4rem)] font-black">
                  One bundle. Whole wall covered.
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft">
                  Skip picking posters one by one. Grab a ready-curated stack of 21, 50, or 100 prints across mixed sizes.
                </p>
              </Reveal>

              <ul className="mt-8 grid gap-3 sm:grid-cols-3">
                {packs.map((pack, i) => {
                  const meta = packHighlights[pack.slug] ?? { count: String(i + 1), note: pack.tagline ?? "" };
                  const price = formatPrice(fromPrice(pack.basePrice, pack.variants));
                  return (
                    <li key={pack.id}>
                      <Reveal delay={i * 0.06} className="h-full">
                        <Link
                          href={`/product/${pack.slug}`}
                          className="peel-corner group flex h-full flex-col justify-between rounded-2xl border-2 border-ink bg-paper p-5 transition-[transform,box-shadow,background-color] duration-200 hover:-translate-y-1 hover:bg-card hover:shadow-sticker"
                        >
                          <div>
                            <div className="flex items-start justify-between">
                              <span className="font-display text-4xl font-black leading-none tracking-[-0.05em] text-ink group-hover:text-peel">
                                {meta.count}
                              </span>
                              <ArrowUpRight className="size-4 text-ink-mute transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-peel" />
                            </div>
                            <p className="label mt-1.5 text-[0.62rem] text-ink-mute">Posters</p>
                            <p className="mt-3 text-xs leading-relaxed text-ink-soft">{meta.note}</p>
                          </div>
                          <p className="mt-5 font-mono text-xs font-semibold text-ink">
                            {price ?? "Price soon"}
                          </p>
                        </Link>
                      </Reveal>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-xs text-ink-soft">
              <span>Note: Mix packs are bundled items and excluded from BOGO poster offers.</span>
              <Link
                href="/category/mix-packs"
                className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-ink underline decoration-2 underline-offset-4 hover:text-peel"
              >
                Explore all mix packs <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
