import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopCatalog } from "@/components/shop/shop-catalog";
import { categoryArt } from "@/config/home";
import { getWelcomeOffer } from "@/lib/catalog/welcome-offer";
import { getActivePromotions, getCategories, getCollections, getProducts } from "@/lib/catalog/queries";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return { title: "Category Not Found" };
  return {
    title: category.name,
    description: categoryArt[slug]?.description ?? category.description ?? `Shop ${category.name} at STICKSTORE.`,
    openGraph: category.imageUrl ? { images: [{ url: category.imageUrl }] } : undefined,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [categories, products, promotions, offer, collections] = await Promise.all([
    getCategories(),
    getProducts(),
    getActivePromotions(),
    getWelcomeOffer(),
    getCollections(),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  // Main themes with designs in this category; a theme includes its own sub-themes (Anime → Naruto).
  const here = new Set(products.filter((p) => p.categorySlug === slug).map((p) => p.id));
  const themes = collections
    .filter((c) => !c.parentId)
    .map((c) => {
      const family = collections.filter((x) => x.id === c.id || x.parentId === c.id);
      return { slug: c.slug, name: c.name, productIds: [...new Set(family.flatMap((x) => x.productIds))].filter((id) => here.has(id)) };
    })
    .filter((t) => t.productIds.length > 0);

  return (
    <section className="container-x pb-24 pt-8 md:pb-32 md:pt-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-medium text-ink-soft">
        <Link href="/" className="hover:text-peel">Home</Link>
        <span aria-hidden>/</span>
        <Link href="/shop" className="hover:text-peel">Shop</Link>
        <span aria-hidden>/</span>
        <span className="font-semibold text-ink">{category.name}</span>
      </nav>

      <header className="mb-10 flex flex-col justify-between gap-6 border-b-2 border-ink pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="label mb-3 text-peel">Category</p>
          <h1 className="text-[clamp(2.3rem,5.2vw,4.2rem)] font-black">{category.name}</h1>
          {/* Our own wording wins where we keep it up to date in code (current prices and deals). */}
          {(categoryArt[slug]?.description ?? category.description) && (
            <p className="mt-4 text-base leading-relaxed text-ink-soft">{categoryArt[slug]?.description ?? category.description}</p>
          )}
        </div>
        <p className="label shrink-0 rounded-full border-2 border-ink bg-card px-4 py-2 shadow-sticker-sm">
          {products.filter((p) => p.categorySlug === slug).length} products
        </p>
      </header>

      {offer && slug === "posters" && (
        <p className="mb-8 rounded-2xl bg-sun px-5 py-4 text-sm text-ink sm:text-base">
          <strong className="font-display font-black">
            Get {offer.total}, pay for {offer.buy}.
          </strong>{" "}
          Add a few you love and tap “Fill the rest”. We&apos;ll pick the others for you.
        </p>
      )}

      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-paper-deep" />
            ))}
          </div>
        }
      >
        <ShopCatalog
          products={products}
          categories={categories}
          promotions={promotions}
          lockedCategorySlug={slug}
          themes={themes}
        />
      </Suspense>
    </section>
  );
}
