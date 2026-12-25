import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PixelProductView } from "@/components/analytics/meta-pixel";
import { ProductRail } from "@/components/home/product-rail";
import { BookPicker } from "@/components/product/book-picker";
import { ProductDetail } from "@/components/product/product-detail";
import { StickerSheet } from "@/components/product/sticker-sheet";
import { isColoringBooks } from "@/lib/catalog/coloring-books";
import { isStickerSheet } from "@/lib/catalog/stickers";
import { JsonLd, breadcrumbLd, productLd } from "@/lib/seo";
import { fromPrice } from "@/lib/utils";
import { RecentOrderToast } from "@/components/product/recent-order-toast";
import { getActivePromotions, getCollections, getProductBySlug, getProducts, getStoreSettings, isListed } from "@/lib/catalog/queries";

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
    alternates: { canonical: `/product/${slug}` },
    description: product.description ?? product.tagline ?? `Order ${product.name} from STICKSTORE.`,
    openGraph: product.images[0]
      ? { images: [{ url: product.images[0].url, alt: product.images[0].alt ?? product.name }] }
      : undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, allProducts, promotions, settings, collections] = await Promise.all([
    getProductBySlug(slug),
    getProducts(),
    getActivePromotions(),
    getStoreSettings(),
    getCollections(),
  ]);

  if (!product) notFound();

  // Same theme first (the closest one), then the same category, then the rest. Counting on from
  // this product, so neighbouring pages don't all show the same four.
  const listed = allProducts.filter(isListed);
  const at = listed.findIndex((p) => p.id === product.id);
  const next = [...listed.slice(at + 1), ...listed.slice(0, Math.max(0, at))].filter((p) => p.id !== product.id);
  const theme = collections.filter((c) => c.productIds.includes(product.id)).sort((x, y) => x.productIds.length - y.productIds.length)[0];
  const closeness = (p: (typeof next)[number]) => (theme?.productIds.includes(p.id) ? 2 : 0) + (p.categorySlug === product.categorySlug ? 1 : 0);
  const related = [3, 2, 1, 0].flatMap((n) => next.filter((p) => closeness(p) === n)).slice(0, 4);

  const Detail = isColoringBooks(product) ? BookPicker : isStickerSheet(product) ? StickerSheet : ProductDetail;

  return (
    <>
      <JsonLd data={productLd(product)} />
      <PixelProductView productId={product.id} name={product.name} price={fromPrice(product.basePrice, product.variants)} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: product.categoryName, path: `/category/${product.categorySlug}` },
          { name: product.name, path: `/product/${product.slug}` },
        ])}
      />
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

        <Detail
          product={product}
          promotions={promotions.filter((p) => p.productIds.includes(product.id)).map((p) => ({ ...p, productIds: [product.id] }))}
          minOrderTotal={settings.minOrderTotal}
          deliveryRules={{
            fee: settings.shippingFee,
            bankFee: settings.bankTransferFee,
            codFreeFrom: settings.freeShippingThreshold,
            bankTransferFreeFrom: settings.bankTransferFreeThreshold ?? settings.freeShippingThreshold,
            bankTransferEnabled: settings.bank !== null,
            codAdvance: settings.codAdvance,
          }}
        />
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
