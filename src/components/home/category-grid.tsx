import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/catalog";

const accents = ["bg-tomato", "bg-sun", "bg-cobalt text-paper", "bg-card", "bg-sun", "bg-tomato"];

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <section className="container-x py-20 md:py-28" aria-labelledby="cat-title">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-14">
        <div>
          <p className="label mb-3 text-ink-mute">Shop by category</p>
          <h2 id="cat-title" className="text-[clamp(2.4rem,5.5vw,4.5rem)] font-extrabold">
            Pick your poison.
          </h2>
        </div>
        <Link href="/shop" className="group inline-flex items-center gap-2 font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-tomato">
          See everything
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-5">
        {categories.map((c, i) => {
          const large = i < 2;
          return (
            <li key={c.id} className={cn(large ? "col-span-2 md:col-span-6" : "col-span-1 md:col-span-3")}>
              <Reveal delay={(i % 4) * 0.06} className="h-full">
                <Link
                  href={`/category/${c.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] border-2 border-ink bg-paper-deep transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-quint)] hover:-translate-y-1 hover:shadow-sticker-lg"
                >
                  <div className={cn("relative overflow-hidden", large ? "aspect-[16/10]" : "aspect-[4/5]")}>
                    {c.imageUrl && (
                      <Image
                        src={c.imageUrl}
                        alt=""
                        fill
                        sizes={large ? "(min-width:768px) 46vw, 92vw" : "(min-width:768px) 22vw, 46vw"}
                        className="object-cover transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:scale-[1.06]"
                      />
                    )}
                  </div>
                  <div className={cn("flex flex-1 items-center justify-between gap-3 border-t-2 border-ink px-4 py-3.5 md:px-5 md:py-4", accents[i % accents.length])}>
                    <div className="min-w-0">
                      <h3 className={cn("font-extrabold leading-none", large ? "text-2xl md:text-3xl" : "text-lg md:text-xl")}>{c.name}</h3>
                      {large && c.description && <p className="mt-1.5 line-clamp-1 text-sm opacity-80">{c.description}</p>}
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
