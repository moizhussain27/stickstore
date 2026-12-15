"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin/auth";
import { bool, check, int, money, optStr, run, slugify, slugSchema, str, type ActionState } from "@/lib/admin/action";
import { CATALOG_TAG } from "@/lib/catalog/queries";
import { createClient } from "@/lib/supabase/server";

const BUCKET = "product-images";
const uuid = z.string().uuid("Invalid id.");

async function session() {
  await assertAdmin();
  return createClient();
}

/** Refresh storefront catalogue caches immediately after any catalogue change. */
function refreshCatalog() {
  updateTag(CATALOG_TAG);
}

// ─── product core fields ────────────────────────────────────────────────────
const productSchema = z.object({
  name: z.string().min(1, "Name is required.").max(160),
  slug: slugSchema,
  category_id: z.string().uuid("Choose a category."),
  tagline: z.string().max(200).nullable(),
  description: z.string().max(4000).nullable(),
  base_price: z.number().nullable(),
  compare_at_price: z.number().nullable(),
  promo_group: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Offer group may only use lowercase letters, numbers and dashes.")
    .nullable(),
  is_customizable: z.boolean(),
  is_featured: z.boolean(),
  is_bestseller: z.boolean(),
  is_active: z.boolean(),
  sort_order: z.number().int(),
});

export async function saveProduct(_prev: ActionState, fd: FormData): Promise<ActionState> {
  let createdId: string | null = null;
  const result = await run(async () => {
    const supabase = await session();
    const id = str(fd, "id");
    const name = str(fd, "name");
    const promo = optStr(fd, "promo_group");
    const values = productSchema.parse({
      name,
      slug: str(fd, "slug") || slugify(name),
      category_id: str(fd, "category_id"),
      tagline: optStr(fd, "tagline"),
      description: optStr(fd, "description"),
      base_price: money(fd, "base_price", "Price"),
      compare_at_price: money(fd, "compare_at_price", "Compare-at price"),
      promo_group: promo ? slugify(promo) : null,
      is_customizable: bool(fd, "is_customizable"),
      is_featured: bool(fd, "is_featured"),
      is_bestseller: bool(fd, "is_bestseller"),
      is_active: bool(fd, "is_active"),
      sort_order: int(fd, "sort_order"),
    });

    if (id) {
      uuid.parse(id);
      check(await supabase.from("products").update(values).eq("id", id));
      await saveProductCollections(supabase, id, fd);
      refreshCatalog();
      return { message: "Product saved." };
    }

    const { data } = check(await supabase.from("products").insert(values).select("id").single());
    createdId = data!.id as string;
    // Every product needs at least one variant to be purchasable.
    const { data: variant } = check(
      await supabase.from("product_variants").insert({ product_id: createdId, name: "Standard", sort_order: 0 }).select("id").single(),
    );
    check(await supabase.from("inventory").insert({ variant_id: variant!.id, track_stock: false, quantity: 0 }));
    await saveProductCollections(supabase, createdId, fd);
    refreshCatalog();
  });
  if (createdId && result.ok) redirect(`/admin/products/${createdId}?created=1`);
  return result;
}

/** Replaces the product's theme collections (only when the form showed the collection picker). */
async function saveProductCollections(supabase: Awaited<ReturnType<typeof createClient>>, productId: string, fd: FormData) {
  if (fd.get("collections_present") !== "1") return;
  const ids = z.array(uuid).parse(fd.getAll("collection_ids").map(String));
  check(await supabase.from("product_collections").delete().eq("product_id", productId));
  if (ids.length) {
    check(await supabase.from("product_collections").insert(ids.map((collection_id) => ({ product_id: productId, collection_id }))));
  }
}

export async function deleteProduct(productId: string): Promise<ActionState> {
  let deleted = false;
  const result = await run(async () => {
    uuid.parse(productId);
    const supabase = await session();

    const { count } = await supabase.from("order_items").select("id", { count: "exact", head: true }).eq("product_id", productId);
    if ((count ?? 0) > 0) {
      // Keep order history intact: hide the product instead of deleting it.
      check(await supabase.from("products").update({ is_active: false }).eq("id", productId));
      refreshCatalog();
      return { message: "This product has past orders, so it was archived (hidden from the store) instead of deleted." };
    }

    const { data: images } = await supabase.from("product_images").select("storage_path").eq("product_id", productId);
    const paths = (images ?? []).map((i) => i.storage_path).filter((p): p is string => Boolean(p));
    if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
    check(await supabase.from("products").delete().eq("id", productId));
    refreshCatalog();
    deleted = true;
  });
  if (deleted) redirect("/admin/products?deleted=1");
  return result;
}

// ─── variants, prices & stock ───────────────────────────────────────────────
const variantInput = z.object({
  id: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(1, "Every variant needs a name.").max(160),
  sku: z.string().trim().max(60).nullable().optional(),
  options: z.string().max(500).optional().default(""),
  price: z.union([z.number().min(0, "Prices must be 0 or more."), z.null()]),
  isActive: z.boolean(),
  trackStock: z.boolean(),
  stock: z.number().int().min(0, "Stock can't be negative.").max(1_000_000),
});

/** "Chain: With chain, Finish: Laminated" → { Chain: "With chain", Finish: "Laminated" } */
function parseOptions(text: string) {
  const out: Record<string, string> = {};
  for (const part of text.split(/[,\n]/)) {
    const [k, ...rest] = part.split(":");
    const key = k?.trim();
    const value = rest.join(":").trim();
    if (key && value) out[key] = value;
  }
  return out;
}

export async function saveVariants(productId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    uuid.parse(productId);
    const supabase = await session();
    const rows = z
      .array(variantInput)
      .min(1, "A product needs at least one variant.")
      .max(60)
      .parse(JSON.parse(str(fd, "variants") || "[]"));

    const { data: existing } = check(await supabase.from("product_variants").select("id").eq("product_id", productId));
    const existingIds = new Set((existing ?? []).map((v) => v.id as string));
    const keepIds = new Set(rows.map((r) => r.id).filter(Boolean) as string[]);
    for (const id of keepIds) if (!existingIds.has(id)) throw new Error("A variant doesn't belong to this product. Reload the page.");

    const removed = [...existingIds].filter((id) => !keepIds.has(id));
    if (removed.length) check(await supabase.from("product_variants").delete().in("id", removed));

    for (const [i, r] of rows.entries()) {
      const values = {
        product_id: productId,
        name: r.name,
        sku: r.sku?.trim() || null,
        options: parseOptions(r.options),
        price: r.price,
        is_active: r.isActive,
        sort_order: i,
      };
      let variantId = r.id ?? null;
      if (variantId) {
        check(await supabase.from("product_variants").update(values).eq("id", variantId).eq("product_id", productId));
      } else {
        const { data } = check(await supabase.from("product_variants").insert(values).select("id").single());
        variantId = data!.id as string;
      }
      check(
        await supabase
          .from("inventory")
          .upsert({ variant_id: variantId, track_stock: r.trackStock, quantity: r.trackStock ? r.stock : 0 }, { onConflict: "variant_id" }),
      );
    }
    refreshCatalog();
    return { message: "Prices, variants and stock saved." };
  });
}

// ─── images ─────────────────────────────────────────────────────────────────
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export async function uploadProductImage(productId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    uuid.parse(productId);
    const supabase = await session();
    const file = fd.get("image");
    if (!(file instanceof File) || file.size === 0) throw new Error("Choose an image to upload.");
    const ext = IMAGE_TYPES[file.type];
    if (!ext) throw new Error("Images must be JPG, PNG, WebP or AVIF.");
    if (file.size > MAX_IMAGE_BYTES) throw new Error("Images must be 5 MB or smaller.");

    const path = `${productId}/${crypto.randomUUID()}.${ext}`;
    const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
    if (up.error) throw new Error(`Upload failed: ${up.error.message}`);
    const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);

    const { data: last } = await supabase
      .from("product_images")
      .select("sort_order")
      .eq("product_id", productId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const alt = str(fd, "alt") || file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
    const insert = await supabase
      .from("product_images")
      .insert({ product_id: productId, url: pub.publicUrl, storage_path: path, alt, sort_order: (last?.sort_order ?? -1) + 1 });
    if (insert.error) {
      await supabase.storage.from(BUCKET).remove([path]);
      check(insert);
    }
    refreshCatalog();
    return { message: "Image uploaded." };
  });
}

export async function updateImageAlt(imageId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    uuid.parse(imageId);
    const supabase = await session();
    check(await supabase.from("product_images").update({ alt: optStr(fd, "alt") }).eq("id", imageId));
    refreshCatalog();
    return { message: "Saved." };
  });
}

export async function moveImage(imageId: string, direction: "up" | "down"): Promise<ActionState> {
  return run(async () => {
    uuid.parse(imageId);
    const supabase = await session();
    const { data: img } = check(await supabase.from("product_images").select("id, product_id").eq("id", imageId).single());
    const { data: all } = check(
      await supabase.from("product_images").select("id, sort_order").eq("product_id", img!.product_id).order("sort_order").order("created_at"),
    );
    const list = [...(all ?? [])];
    const i = list.findIndex((x) => x.id === imageId);
    const j = direction === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= list.length) return {};
    [list[i], list[j]] = [list[j], list[i]];
    for (const [k, row] of list.entries()) {
      if (row.sort_order !== k) check(await supabase.from("product_images").update({ sort_order: k }).eq("id", row.id));
    }
    refreshCatalog();
    return {};
  });
}

export async function deleteImage(imageId: string): Promise<ActionState> {
  return run(async () => {
    uuid.parse(imageId);
    const supabase = await session();
    const { data: img } = check(await supabase.from("product_images").select("storage_path").eq("id", imageId).single());
    check(await supabase.from("product_images").delete().eq("id", imageId));
    if (img?.storage_path) await supabase.storage.from(BUCKET).remove([img.storage_path]);
    refreshCatalog();
    return { message: "Image removed." };
  });
}
