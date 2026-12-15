"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin/auth";
import { bool, check, int, optStr, run, slugify, slugSchema, str, type ActionState } from "@/lib/admin/action";
import { CATALOG_TAG } from "@/lib/catalog/queries";
import { supabaseUrl } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

const categorySchema = z.object({
  name: z.string().min(1, "Name is required.").max(120),
  slug: slugSchema,
  description: z.string().max(600).nullable(),
  image_url: z.string().max(1000).nullable(),
  sort_order: z.number().int(),
  is_active: z.boolean(),
});

export async function saveCategory(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    await assertAdmin();
    const supabase = await createClient();
    const id = str(fd, "id");
    const name = str(fd, "name");
    let imageUrl = optStr(fd, "image_url");

    const file = fd.get("image");
    if (file instanceof File && file.size > 0) {
      const ext = IMAGE_TYPES[file.type];
      if (!ext) throw new Error("Images must be JPG, PNG, WebP or AVIF.");
      if (file.size > 5 * 1024 * 1024) throw new Error("Images must be 5 MB or smaller.");
      const path = `categories/${crypto.randomUUID()}.${ext}`;
      const up = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (up.error) throw new Error(`Upload failed: ${up.error.message}`);
      imageUrl = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }

    // The storefront renders category images with next/image, which only allows this site's
    // own files and your Supabase Storage bucket — anything else would break the page.
    if (imageUrl && !imageUrl.startsWith("/") && !imageUrl.startsWith(`${supabaseUrl}/storage/v1/object/public/`)) {
      throw new Error("Use one of your product photos or upload an image — links to other websites aren't supported.");
    }

    const values = categorySchema.parse({
      name,
      slug: str(fd, "slug") || slugify(name),
      description: optStr(fd, "description"),
      image_url: imageUrl,
      sort_order: int(fd, "sort_order"),
      is_active: bool(fd, "is_active"),
    });

    if (id) {
      z.string().uuid().parse(id);
      check(await supabase.from("categories").update(values).eq("id", id));
    } else {
      check(await supabase.from("categories").insert(values));
    }
    updateTag(CATALOG_TAG);
    return { message: id ? "Category saved." : "Category created." };
  });
}

export async function deleteCategory(categoryId: string): Promise<ActionState> {
  return run(async () => {
    z.string().uuid().parse(categoryId);
    await assertAdmin();
    const supabase = await createClient();
    const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("category_id", categoryId);
    if ((count ?? 0) > 0) throw new Error("Move or delete this category's products first, or just hide the category.");
    check(await supabase.from("categories").delete().eq("id", categoryId));
    updateTag(CATALOG_TAG);
    return { message: "Category deleted." };
  });
}
