import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EmptyState, Input, LinkButton, Notice, PageHeader, Pill, Select, adminButton } from "@/components/admin/ui";
import { listCategories, listProducts } from "@/lib/admin/queries";
import { formatPrice, fromPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const cat = typeof sp.category === "string" ? sp.category : "";
  const [products, categories] = await Promise.all([listProducts(), listCategories()]);

  const shown = products.filter(
    (p) =>
      (!cat || p.categoryId === cat) &&
      (!q || p.name.toLowerCase().includes(q) || p.slug.includes(q) || p.variants.some((v) => v.sku?.toLowerCase().includes(q))),
  );

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        description="Prices, variants, stock and photos. Changes appear on the store immediately."
        actions={
          <LinkButton href="/admin/products/new" variant="peel">
            <Plus className="size-4" aria-hidden /> Add product
          </LinkButton>
        }
      />

      {sp.deleted && (
        <div className="mb-5">
          <Notice tone="info">Product deleted.</Notice>
        </div>
      )}

      <form className="mb-5 flex flex-wrap gap-2" role="search">
        <Input name="q" defaultValue={q} placeholder="Search name or SKU…" className="w-full sm:w-64" aria-label="Search products" />
        <Select name="category" defaultValue={cat} className="w-full sm:w-56" aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <button type="submit" className={adminButton("outline")}>
          Filter
        </button>
      </form>

      {shown.length === 0 ? (
        <EmptyState title={products.length ? "No products match" : "No products yet"}>
          {products.length ? "Try a different search or category." : "Add your first product to start selling."}
        </EmptyState>
      ) : (
        <ul className="divide-y-2 divide-line overflow-hidden rounded-2xl border-2 border-ink bg-card">
          {shown.map((p) => {
            const price = fromPrice(p.basePrice, p.variants.filter((v) => v.isActive));
            const unpriced = p.variants.some((v) => v.isActive && v.price === null && p.basePrice === null);
            const tracked = p.variants.filter((v) => v.trackStock);
            const stock = tracked.reduce((s, v) => s + v.stock, 0);
            return (
              <li key={p.id}>
                <Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-paper md:px-5">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-line bg-paper-deep">
                    {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="56px" unoptimized className="object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display font-extrabold">{p.name}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-ink-mute">
                      {p.categoryName} · {p.variants.length} variant{p.variants.length === 1 ? "" : "s"}
                      {!p.isActive && <Pill tone="muted">Hidden</Pill>}
                      {p.isFeatured && <Pill>Featured</Pill>}
                      {p.isBestseller && <Pill>Best seller</Pill>}
                      {p.promoGroup && <Pill tone="peel">Offers</Pill>}
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-right text-xs text-ink-mute sm:block">
                    {tracked.length ? `${stock} in stock` : "Made to order"}
                  </span>
                  <span className="w-24 shrink-0 text-right font-mono text-sm font-semibold">
                    {unpriced ? <Pill tone="warn">No price</Pill> : price !== null ? `from ${formatPrice(price)}` : "—"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
