import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product/product-grid";
import { toCards } from "@/lib/catalog/card";
import { getActivePromotions, getCollectionBySlug, getCollections } from "@/lib/catalog/queries";
import { cn } from "@/lib/utils";

export async function generateStaticParams() {
  const collections = await getCollections();
  // Cache Components needs at least one param; "anime" simply 404s until collections exist.
  return collections.length ? collections.map((c) => ({ slug: c.slug })) : [{ slug: "anime" }];
}

const KINDS: Record<string, string> = { posters: "Posters", "keychains-pvc-cards": "Keychains", "sticker-packs": "Stickers", "name-slips": "Name Slips", "coloring-books": "Coloring Books" };
/** "Posters, Keychains & Stickers": only what this theme really has. */
function kindsOf(products: { categorySlug: string }[]) {
  const kinds = Object.entries(KINDS).filter(([slug]) => products.some((p) => p.categorySlug === slug)).map(([, name]) => name);
  return kinds.length > 1 ? `${kinds.slice(0, -1).join(", ")} & ${kinds.at(-1)}` : (kinds[0] ?? "Collection");
}

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCollectionBySlug(slug);
  if (!data) return { title: "Collection Not Found" };
  return {
    title: `${data.collection.name} ${kindsOf(data.products)}`,
    alternates: { canonical: `/collections/${slug}` },
    description: data.collection.description ?? `Shop ${data.collection.name} posters, keychains and stickers at STICKSTORE.`,
  };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const [data, promotions] = await Promise.all([getCollectionBySlug(slug), getActivePromotions()]);
  if (!data) notFound();
  const { collection, parent, children, products } = data;
  const siblings = parent ? (await getCollections()).filter((c) => c.parentId === parent.id) : children;

  return (
    <section className="container-x pb-24 pt-8 md:pb-32 md:pt-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-ink-soft">
        <Link href="/" className="hover:text-peel">Home</Link>
        <span aria-hidden>/</span>
        <Link href="/shop" className="hover:text-peel">Shop</Link>
        {parent && (
          <>
            <span aria-hidden>/</span>
            <Link href={`/collections/${parent.slug}`} className="hover:text-peel">{parent.name}</Link>
          </>
        )}
        <span aria-hidden>/</span>
        <span className="font-semibold text-ink">{collection.name}</span>
      </nav>

      <header className="mb-8 flex flex-col justify-between gap-6 border-b-2 border-ink pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="label mb-3 text-peel">{parent ? parent.name : "Shop by theme"}</p>
          <h1 className="text-[clamp(2.3rem,5.2vw,4.2rem)] font-black uppercase tracking-[-0.04em]">{collection.name}</h1>
          {collection.description && <p className="mt-4 text-base leading-relaxed text-ink-soft">{collection.description}</p>}
        </div>
        <p className="label shrink-0 rounded-full border-2 border-ink bg-card px-4 py-2 shadow-sticker-sm">
          {products.length} product{products.length === 1 ? "" : "s"}
        </p>
      </header>

      {siblings.length > 0 && (
        <nav aria-label={`${parent?.name ?? collection.name} collections`} className="no-scrollbar -mx-4 mb-10 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
          {parent && (
            <Link href={`/collections/${parent.slug}`} className="shrink-0 rounded-full border-2 border-line bg-card px-4 py-2 font-display text-sm font-bold hover:border-ink">
              All {parent.name}
            </Link>
          )}
          {siblings.map((c) => (
            <Link
              key={c.id}
              href={`/collections/${c.slug}`}
              aria-current={c.id === collection.id ? "page" : undefined}
              className={cn(
                "shrink-0 rounded-full border-2 px-4 py-2 font-display text-sm font-bold transition-colors",
                c.id === collection.id ? "border-ink bg-ink text-card" : "border-line bg-card hover:border-ink",
              )}
            >
              {c.name}
            </Link>
          ))}
        </nav>
      )}

      {products.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-line px-6 py-16 text-center">
          <p className="font-display text-xl font-black">New {collection.name} designs are on the way.</p>
          <p className="mt-2 text-sm text-ink-soft">
            Meanwhile, <Link href="/customized" className="font-bold text-peel underline">customize your own poster</Link>.
          </p>
        </div>
      ) : (
        <ProductGrid products={toCards(products, promotions)} />
      )}
    </section>
  );
}
