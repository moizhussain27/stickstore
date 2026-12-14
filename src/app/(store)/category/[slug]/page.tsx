import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShopCatalog } from "@/components/shop/shop-catalog";
import { getActivePromotions, getCategories, getProducts } from "@/lib/catalog/queries";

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
    description: category.description ?? `Shop ${category.name} at STICKSTORE.`,
    openGraph: category.imageUrl ? { images: [{ url: category.imageUrl }] } : undefined,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [categories, products, promotions] = await Promise.all([
    getCategories(),
    getProducts(),
    getActivePromotions(),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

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
          {category.description && (
            <p className="mt-4 text-base leading-relaxed text-ink-soft">{category.description}</p>
          )}
        </div>
        <p className="label shrink-0 rounded-full border-2 border-ink bg-card px-4 py-2 shadow-sticker-sm">
          {products.filter((p) => p.categorySlug === slug).length} products
        </p>
      </header>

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
        />
      </Suspense>
    </section>
  );
}
