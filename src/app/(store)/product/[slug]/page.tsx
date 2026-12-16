import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductRail } from "@/components/home/product-rail";
import { ProductDetail } from "@/components/product/product-detail";
import { RecentOrderToast } from "@/components/product/recent-order-toast";
import { getActivePromotions, getProductBySlug, getProducts, isListed } from "@/lib/catalog/queries";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.description ?? product.tagline ?? `Order ${product.name} from STICKSTORE.`,
    openGraph: product.images[0]
      ? { images: [{ url: product.images[0].url, alt: product.images[0].alt ?? product.name }] }
      : undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, allProducts, promotions] = await Promise.all([
    getProductBySlug(slug),
    getProducts(),
    getActivePromotions(),
  ]);

  if (!product) notFound();

  // Prefer same category first, then featured products to fill 4 related cards.
  const listed = allProducts.filter(isListed);
  const sameCategory = listed.filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug);
  const others = listed.filter((p) => p.id !== product.id && p.categorySlug !== product.categorySlug);
  const related = [...sameCategory, ...others].slice(0, 4);

  return (
    <>
      <section className="container-x pb-16 pt-8 md:pb-20 md:pt-12">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs font-medium text-ink-soft">
          <Link href="/" className="hover:text-peel">Home</Link>
          <span aria-hidden>/</span>
          <Link href="/shop" className="hover:text-peel">Shop</Link>
          <span aria-hidden>/</span>
          <Link href={`/category/${product.categorySlug}`} className="hover:text-peel">
            {product.categoryName}
          </Link>
          <span aria-hidden>/</span>
          <span className="font-semibold text-ink">{product.name}</span>
        </nav>

        <ProductDetail product={product} promotions={promotions} />
        <RecentOrderToast />
      </section>

      <ProductRail
        id="related"
        eyebrow="You might also like"
        title="More from STICKSTORE."
        products={related}
        promotions={promotions}
        href={`/category/${product.categorySlug}`}
        linkLabel={`All ${product.categoryName}`}
        className="border-t-2 border-ink bg-card/60"
      />
    </>
  );
}
