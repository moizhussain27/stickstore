"use client";

import { useState } from "react";
import { saveProduct } from "@/app/admin/actions/products";
import type { AdminCategory, AdminCollection, AdminProduct } from "@/lib/admin/queries";
import { ActionForm, SubmitButton } from "./form";
import { Card, Checkbox, Field, Input, Select, Textarea } from "./ui";

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").replace(/[\s_]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");

/** Create / edit a product's core details. */
export function ProductForm({
  product,
  categories,
  promoGroups,
  collections,
  collectionIds = [],
}: {
  product?: AdminProduct;
  categories: AdminCategory[];
  promoGroups: string[];
  /** null = collections table not created yet (picker hidden). */
  collections?: AdminCollection[] | null;
  collectionIds?: string[];
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const shownSlug = slugTouched ? slug : slugify(name);

  return (
    <ActionForm action={saveProduct}>
      {product && <input type="hidden" name="id" value={product.id} />}
      <Card title="Details">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Product name" htmlFor="name">
            <Input id="name" name="name" required maxLength={160} value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="URL name (slug)" htmlFor="slug" hint={`Shown as /product/${shownSlug || "…"}`}>
            <Input
              id="slug"
              name="slug"
              required
              maxLength={80}
              value={shownSlug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
            />
          </Field>
          <Field label="Category" htmlFor="category_id">
            <Select id="category_id" name="category_id" required defaultValue={product?.categoryId ?? ""}>
              <option value="" disabled>
                Choose a category…
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {!c.isActive ? " (hidden)" : ""}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Short tagline" htmlFor="tagline">
            <Input id="tagline" name="tagline" maxLength={200} defaultValue={product?.tagline ?? ""} placeholder="Send a photo, get a poster." />
          </Field>
          <Field label="Description" htmlFor="description" className="md:col-span-2">
            <Textarea id="description" name="description" rows={4} maxLength={4000} defaultValue={product?.description ?? ""} />
          </Field>
        </div>
      </Card>

      <Card title="Pricing & offers" className="mt-5">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Price (PKR)" htmlFor="base_price" hint="Used by any variant without its own price. Leave blank until you're ready to sell.">
            <Input id="base_price" name="base_price" inputMode="decimal" defaultValue={product?.basePrice ?? ""} placeholder="e.g. 450" />
          </Field>
          <Field label="Old price (crossed out)" htmlFor="compare_at_price" hint="Optional. Must be higher than the price: 400 here and 300 as the price shows 400 crossed out next to 300.">
            <Input id="compare_at_price" name="compare_at_price" inputMode="decimal" defaultValue={product?.compareAtPrice ?? ""} />
          </Field>
          <Field
            label="Offer group"
            htmlFor="promo_group"
            hint="Free items only match the same group (A4 unlocks A4). Leave blank to exclude from offers."
          >
            <Input id="promo_group" name="promo_group" list="promo-groups" defaultValue={product?.promoGroup ?? ""} placeholder="e.g. custom-a4" />
            <datalist id="promo-groups">
              {promoGroups.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
          </Field>
        </div>
      </Card>

      {collections && collections.length > 0 && (
        <Card title="Themes" description="Where this product appears under Shop by theme (e.g. Anime → Dragon Ball)." className="mt-5">
          <input type="hidden" name="collections_present" value="1" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {collections
              .filter((c) => !c.parentId)
              .map((top) => (
                <div key={top.id} className="rounded-xl border-2 border-line bg-paper/50 p-3">
                  <Checkbox name="collection_ids" value={top.id} label={top.name} defaultChecked={collectionIds.includes(top.id)} />
                  <div className="ml-6 mt-2 space-y-1.5">
                    {collections
                      .filter((c) => c.parentId === top.id)
                      .map((c) => (
                        <Checkbox key={c.id} name="collection_ids" value={c.id} label={c.name} defaultChecked={collectionIds.includes(c.id)} />
                      ))}
                  </div>
                </div>
              ))}
          </div>
        </Card>
      )}

      <Card title="Visibility" className="mt-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Checkbox name="is_active" label="Visible in store" defaultChecked={product?.isActive ?? true} hint="Untick to hide without deleting." />
          <Checkbox name="is_customizable" label="Custom (from photo)" defaultChecked={product?.isCustomizable} hint="Customer sends artwork on WhatsApp." />
          <Checkbox name="is_featured" label="Featured" defaultChecked={product?.isFeatured} hint="Shown on the homepage." />
          <Checkbox name="is_bestseller" label="Best seller" defaultChecked={product?.isBestseller} hint="Shown in Best sellers." />
        </div>
        <Field label="Sort order" htmlFor="sort_order" hint="Lower numbers show first." className="mt-5 max-w-40">
          <Input id="sort_order" name="sort_order" type="number" defaultValue={product?.sortOrder ?? 0} />
        </Field>
      </Card>

      <div className="mt-5 flex items-center gap-3">
        <SubmitButton variant="peel" pendingLabel="Saving…">
          {product ? "Save product" : "Create product"}
        </SubmitButton>
      </div>
    </ActionForm>
  );
}
