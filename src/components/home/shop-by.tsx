import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ThemeArt } from "@/config/theme-art";
import { cn } from "@/lib/utils";

export type ShopByTile = {
  slug: string;
  name: string;
  description: string | null;
  art: ThemeArt | null;
  count: number;
  children: { slug: string; name: string }[];
};

/** Desktop rows: four tall tiles at a time, with the last tiles in rows of three (7 → 4 + 3) so every row is full. */
function rowSizes(total: number): number[] {
  if (total <= 4) return total ? [total] : [];
  if (total === 5) return [3, 2];
  const threes = (4 - (total % 4)) % 4;
  return [...Array((total - threes * 3) / 4).fill(4), ...Array(threes).fill(3)];
}

const DESKTOP: Record<number, string> = {
  1: "lg:col-span-12 lg:h-[clamp(19rem,26vw,23rem)]",
  2: "lg:col-span-6 lg:h-[clamp(19rem,26vw,23rem)]",
  3: "lg:col-span-4 lg:h-[clamp(19rem,26vw,23rem)]",
  4: "lg:col-span-3 lg:h-[clamp(24rem,32vw,29rem)]",
};

/** "Shop by": poster tiles for the themes (Anime, Marvel, Cars…). Hidden when there are none. */
export function ShopBy({ tiles }: { tiles: ShopByTile[] }) {
  if (!tiles.length) return null;
  const perRow = rowSizes(tiles.length).flatMap((n) => Array<number>(n).fill(n));
  return (
    <section id="shop-by" aria-labelledby="shop-by-title" className="container-x scroll-mt-16 py-20 md:scroll-mt-20 md:py-28">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
        <h2 id="shop-by-title" className="text-[clamp(2.2rem,5vw,3.8rem)] font-black leading-none">
          Shop by theme
        </h2>
        <p className="max-w-sm text-sm leading-relaxed text-ink-soft">Pick a vibe and find every design that fits it.</p>
      </div>

      <ul className="grid grid-cols-2 gap-3 sm:gap-3.5 lg:grid-cols-12">
        {tiles.map((t, i) => {
          // Phones and tablets have two columns: an odd last tile takes the full row.
          const fullRow = i === tiles.length - 1 && tiles.length % 2 === 1;
          return (
            <li key={t.slug} className={cn("h-64 sm:h-96", fullRow && "col-span-2", DESKTOP[perRow[i]])}>
              <Link
                href={`/collections/${t.slug}`}
                className="group relative flex h-full flex-col justify-end overflow-hidden rounded-3xl bg-black p-4 text-card sm:p-6"
              >
                {t.art ? (
                  <>
                    {/* A whole picture keeps clear of the arrow and the text; a cropped one fills the tile. */}
                    <span
                      className={cn(
                        "absolute",
                        t.art.contain ? "inset-x-3 bottom-24 top-14 sm:inset-x-10 sm:bottom-36 lg:inset-x-16 lg:bottom-[9.5rem] lg:top-5" : "inset-0",
                      )}
                    >
                      <Image
                        src={t.art.src}
                        alt=""
                        fill
                        sizes="(min-width:1024px) 34vw, (min-width:640px) 50vw, 100vw"
                        style={{ objectPosition: t.art.position }}
                        className={cn(
                          "transition-transform duration-700 ease-[var(--ease-out-quint)]",
                          t.art.contain ? "object-contain" : "object-cover group-hover:scale-105",
                        )}
                      />
                    </span>
                    {!t.art.contain && (
                      <span
                        aria-hidden
                        className={cn(
                          "absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,#000_12%,rgb(0_0_0/0.82)_38%,rgb(0_0_0/0.45)_62%,transparent)]",
                          t.children.length > 0 ? "h-3/4 sm:h-[95%]" : "h-3/4",
                        )}
                      />
                    )}
                  </>
                ) : (
                  <span aria-hidden className="absolute -left-2 top-16 select-none whitespace-nowrap font-display text-[6.5rem] font-black leading-none text-card/10">
                    {t.name}
                  </span>
                )}
                <span
                  aria-hidden
                  className="absolute right-3.5 top-3.5 grid size-9 place-items-center rounded-full bg-card text-ink transition-transform duration-300 group-hover:rotate-45 sm:right-5 sm:top-5 sm:size-10"
                >
                  <ArrowUpRight className="size-5" />
                </span>
                <div className="relative">
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-[#ff6b4d] sm:text-[0.7rem]">
                    {t.count > 0 ? `${t.count} design${t.count === 1 ? "" : "s"}` : "Coming soon"}
                  </p>
                  <h3 className="mt-1.5 font-display text-[1.6rem] font-black sm:text-[2.1rem]">{t.name}</h3>
                  {t.description && <p className="mt-2 text-sm leading-snug text-card/80 max-sm:hidden">{t.description}</p>}
                  {t.children.length > 0 && (
                    <p className="mt-3 flex flex-wrap gap-1.5 max-sm:hidden">
                      {t.children.map((c) => (
                        <span key={c.slug} className="rounded-full bg-card/20 px-2.5 py-1.5 text-[0.7rem] font-semibold leading-none">
                          {c.name}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
