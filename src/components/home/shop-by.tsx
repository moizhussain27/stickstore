import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export type ShopByTile = {
  slug: string;
  name: string;
  description: string | null;
  image: string | null;
  count: number;
  children: { slug: string; name: string }[];
};

/**
 * Desktop grid of 6 columns: two wide tiles, then rows of three. A short last row is
 * widened so it always fills the row (2 left → halves, 1 left → full width).
 */
function tileSpan(i: number, total: number) {
  // Tablet (2 columns): an odd last tile spans the full row.
  const sm = i === total - 1 && total % 2 === 1 ? "sm:col-span-2 " : "";
  return sm + desktopSpan(i, total);
}
function desktopSpan(i: number, total: number) {
  if (i < 2) return "lg:col-span-3";
  const rest = total - 2;
  const leftover = rest % 3;
  const inLastRow = i - 2 >= rest - leftover;
  if (inLastRow && leftover === 2) return "lg:col-span-3";
  if (inLastRow && leftover === 1) return "lg:col-span-6";
  return "lg:col-span-2";
}

/** "Shop by" — themed collections (Cars, Anime, Sports, Islamic, Aesthetic…). Hidden when there are none. */
export function ShopBy({ tiles }: { tiles: ShopByTile[] }) {
  if (!tiles.length) return null;
  return (
    <section id="shop-by" aria-labelledby="shop-by-title" className="container-x scroll-mt-16 py-20 md:scroll-mt-20 md:py-28">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label mb-3 text-peel">Themes</p>
          <h2 id="shop-by-title" className="text-[clamp(2.2rem,5vw,3.8rem)] font-black leading-none">
            Shop by
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-ink-soft">Pick a vibe and find every design that fits it.</p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {tiles.map((t, i) => (
          <li key={t.slug} className={tileSpan(i, tiles.length)}>
            <Link
              href={`/collections/${t.slug}`}
              className="group relative flex h-full min-h-64 flex-col justify-end overflow-hidden rounded-[1.75rem] border-2 border-ink bg-ink p-6 text-card shadow-sticker transition-transform duration-300 hover:-translate-y-1"
            >
              {t.image ? (
                <>
                  <Image
                    src={t.image}
                    alt=""
                    fill
                    sizes="(min-width:1024px) 50vw, (min-width:640px) 50vw, 100vw"
                    className="object-cover opacity-70 transition-[transform,opacity] duration-700 group-hover:scale-105 group-hover:opacity-85"
                  />
                  <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
                </>
              ) : (
                <span aria-hidden className="absolute -left-2 top-16 select-none whitespace-nowrap font-display text-[6.5rem] font-black leading-none text-card/[0.06]">
                  {t.name}
                </span>
              )}
              <span aria-hidden className="absolute right-5 top-5 grid size-10 place-items-center rounded-full bg-card text-ink transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="size-5" />
              </span>
              <div className="relative">
                <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-peel">
                  {t.count > 0 ? `${t.count} design${t.count === 1 ? "" : "s"}` : "Coming soon"}
                </p>
                <h3 className="mt-1 font-display text-3xl font-black">{t.name}</h3>
                {t.description && <p className="mt-1 text-sm text-card/70">{t.description}</p>}
                {t.children.length > 0 && (
                  <p className="mt-3 flex flex-wrap gap-1.5">
                    {t.children.map((c) => (
                      <span key={c.slug} className="rounded-full bg-card/10 px-2.5 py-1 text-[0.7rem] font-semibold text-card/85 ring-1 ring-card/15">
                        {c.name}
                      </span>
                    ))}
                  </p>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
