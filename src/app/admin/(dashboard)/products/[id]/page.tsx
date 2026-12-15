import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteProductForm } from "@/components/admin/delete-product-form";
import { ImagesManager } from "@/components/admin/images-manager";
import { ProductForm } from "@/components/admin/product-form";
import { Card, Notice, PageHeader, Pill, adminButton } from "@/components/admin/ui";
import { VariantsEditor } from "@/components/admin/variants-editor";
import { getProduct, getProductCollectionIds, listCategories, listCollections, listProducts } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [product, categories, products, collections, collectionIds] = await Promise.all([
    getProduct(id),
    listCategories(),
    listProducts(),
    listCollections(),
    getProductCollectionIds(id),
  ]);
  if (!product) notFound();
  const promoGroups = [...new Set(products.map((p) => p.promoGroup).filter((g): g is string => Boolean(g)))].sort();
  const unpriced = product.variants.some((v) => v.isActive && v.price === null && product.basePrice === null);

  return (
    <>
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> All products
      </Link>
      <PageHeader
        eyebrow={product.categoryName}
        title={product.name}
        description={
          <span className="flex flex-wrap items-center gap-1.5">
            {!product.isActive && <Pill tone="muted">Hidden from store</Pill>}
            {product.orderCount > 0 && <Pill>{product.orderCount} order line{product.orderCount === 1 ? "" : "s"}</Pill>}
          </span>
        }
        actions={
          product.isActive ? (
            <Link href={`/product/${product.slug}`} target="_blank" className={adminButton("outline")}>
              <ExternalLink className="size-4" aria-hidden /> View in store
            </Link>
          ) : undefined
        }
      />

      <div className="space-y-5">
        {sp.created && <Notice tone="info">Product created. Now set its price, variants and photos below.</Notice>}
        {unpriced && (
          <Notice tone="warn">
            This product has no price yet, so customers can&apos;t add it to their bag. Set a product price or a price on every variant.
          </Notice>
        )}

        <ProductForm
          product={product}
          categories={categories}
          promoGroups={promoGroups}
          collections={collections}
          collectionIds={collectionIds}
        />
        {/* Remount after every save so new rows pick up their database ids */}
        <VariantsEditor key={JSON.stringify(product.variants)} productId={product.id} variants={product.variants} basePrice={product.basePrice} />
        <ImagesManager productId={product.id} images={product.images} />

        <Card title="Delete product" className="border-peel">
          <p className="mb-4 text-sm text-ink-soft">
            {product.orderCount > 0
              ? "This product appears in past orders, so it will be archived (hidden) instead of deleted to keep your order history intact."
              : "Permanently deletes the product, its variants and its photos. This can’t be undone."}
          </p>
          <DeleteProductForm productId={product.id} archive={product.orderCount > 0} />
        </Card>
      </div>
    </>
  );
}
