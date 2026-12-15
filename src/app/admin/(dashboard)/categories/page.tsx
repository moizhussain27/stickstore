import type { Metadata } from "next";
import Link from "next/link";
import { CategoryForm } from "@/components/admin/category-form";
import { Card, PageHeader, Pill } from "@/components/admin/ui";
import { listCategories, listProducts } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const [categories, products] = await Promise.all([listCategories(), listProducts()]);
  const imageChoices = [...new Set(products.flatMap((p) => p.images.map((i) => i.url)))];

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Categories"
        description="Categories appear in the shop menu and the homepage journey, in sort order."
      />

      <div className="space-y-5">
        {categories.map((c) => (
          <Card
            key={c.id}
            title={c.name}
            actions={
              <span className="flex items-center gap-2">
                {!c.isActive && <Pill tone="muted">Hidden</Pill>}
                <Link href={`/admin/products?category=${c.id}`} className="text-sm font-semibold underline-offset-4 hover:underline">
                  {c.productCount} product{c.productCount === 1 ? "" : "s"}
                </Link>
              </span>
            }
          >
            <CategoryForm key={`${c.id}-${c.sortOrder}-${c.imageUrl}`} category={c} imageChoices={imageChoices} />
          </Card>
        ))}

        <Card title="New category" className="border-dashed">
          <CategoryForm imageChoices={imageChoices} />
        </Card>
      </div>
    </>
  );
}
