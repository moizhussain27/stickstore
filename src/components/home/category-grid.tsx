import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/catalog";

const accents = [
  "bg-peel text-card",
  "bg-ink text-card",
  "bg-card text-ink",
  "bg-card text-ink",
  "bg-ink text-card",
  "bg-peel text-card",
];

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <section className="container-x py-20 md:py-28" aria-labelledby="cat-title">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-14">
        <div>
          <p className="label mb-3 text-peel">Shop by category</p>
          <h2 id="cat-title" className="text-[clamp(2.2rem,5vw,4rem)] font-black">
            Pick your format.
          </h2>
        </div>
        <Link
          href="/shop"
          className="group inline-flex items-center gap-2 font-display text-sm font-bold underline decoration-2 underline-offset-[6px] hover:decoration-peel"
        >
          Browse all categories
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <ul className="grid grid-cols-2 gap-3.5 md:grid-cols-12 md:gap-5">
        {categories.map((c, i) => {
          const large = i < 2;
          return (
            <li key={c.id} className={cn(large ? "col-span-2 md:col-span-6" : "col-span-1 md:col-span-3")}>
              <Reveal delay={(i % 4) * 0.05} className="h-full">
                <Link
                  href={`/category/${c.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] border-2 border-ink bg-card transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-quint)] hover:-translate-y-1.5 hover:shadow-sticker-lg"
                >
                  <div className={cn("relative overflow-hidden bg-paper-deep", large ? "aspect-[16/10]" : "aspect-[4/5]")}>
                    {c.imageUrl && (
                      <Image
                        src={c.imageUrl}
                        alt=""
                        fill
                        sizes={large ? "(min-width:768px) 46vw, 92vw" : "(min-width:768px) 22vw, 46vw"}
                        className="object-cover transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:scale-[1.06]"
                      />
                    )}
                    {typeof c.productCount === "number" && (
                      <span className="label absolute left-3 top-3 rounded-full border border-ink/15 bg-card/90 px-2.5 py-1 text-[0.62rem] text-ink backdrop-blur-sm">
                        {c.productCount} {c.productCount === 1 ? "item" : "items"}
                      </span>
                    )}
                  </div>
                  <div
                    className={cn(
                      "flex flex-1 items-center justify-between gap-3 border-t-2 border-ink px-4 py-3.5 md:px-5 md:py-4",
                      accents[i % accents.length],
                    )}
                  >
                    <div className="min-w-0">
                      <h3 className={cn("font-black leading-tight", large ? "text-xl md:text-2xl" : "text-base md:text-lg")}>
                        {c.name}
                      </h3>
                      {large && c.description && <p className="mt-1 line-clamp-1 text-xs opacity-85 md:text-sm">{c.description}</p>}
                    </div>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-current transition-transform duration-300 ease-[var(--ease-spring)] group-hover:rotate-45 md:size-10">
                      <ArrowUpRight className="size-4" strokeWidth={2.5} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
