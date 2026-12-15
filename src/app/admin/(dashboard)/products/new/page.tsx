import type { Metadata } from "next";
import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { Notice, PageHeader } from "@/components/admin/ui";
import { listCategories, listCollections, listProducts } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  const [categories, products, collections] = await Promise.all([listCategories(), listProducts(), listCollections()]);
  const promoGroups = [...new Set(products.map((p) => p.promoGroup).filter((g): g is string => Boolean(g)))].sort();

  return (
    <>
      <PageHeader
        eyebrow={"Products"}
        title="Add product"
        description="Create the product first — you can add variants, prices, stock and photos on the next screen."
      />
      {categories.length === 0 ? (
        <Notice tone="warn">
          Create a category first. <Link href="/admin/categories" className="font-bold underline">Go to categories →</Link>
        </Notice>
      ) : (
        <ProductForm categories={categories} promoGroups={promoGroups} collections={collections} />
      )}
    </>
  );
}
