"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin/auth";
import { bool, check, int, optStr, run, str, type ActionState } from "@/lib/admin/action";
import { CATALOG_TAG } from "@/lib/catalog/queries";
import { createClient } from "@/lib/supabase/server";

const isoOrNull = z
  .string()
  .nullable()
  .refine((v) => v === null || !Number.isNaN(Date.parse(v)), "Invalid date.");

const promotionSchema = z
  .object({
    name: z.string().min(1, "Give the offer a name.").max(120),
    description: z.string().max(600).nullable(),
    buy_quantity: z.number().int().min(1, "“Buy” must be at least 1.").max(1000),
    free_quantity: z.number().int().min(1, "“Get free” must be at least 1.").max(1000),
    is_active: z.boolean(),
    starts_at: isoOrNull,
    ends_at: isoOrNull,
    sort_order: z.number().int(),
  })
  .refine((v) => !v.starts_at || !v.ends_at || Date.parse(v.ends_at) > Date.parse(v.starts_at), {
    message: "The end date must be after the start date.",
  });

export async function savePromotion(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    await assertAdmin();
    const supabase = await createClient();
    const id = str(fd, "id");
    const values = promotionSchema.parse({
      name: str(fd, "name"),
      description: optStr(fd, "description"),
      buy_quantity: int(fd, "buy_quantity", 0),
      free_quantity: int(fd, "free_quantity", 0),
      is_active: bool(fd, "is_active"),
      starts_at: optStr(fd, "starts_at"),
      ends_at: optStr(fd, "ends_at"),
      sort_order: int(fd, "sort_order"),
    });
    const productIds = z.array(z.string().uuid()).parse(fd.getAll("product_ids").map(String));

    let promotionId = id;
    if (id) {
      z.string().uuid().parse(id);
      check(await supabase.from("promotions").update(values).eq("id", id));
    } else {
      const { data } = check(await supabase.from("promotions").insert(values).select("id").single());
      promotionId = data!.id as string;
    }

    // Replace the eligible-product list.
    check(await supabase.from("promotion_products").delete().eq("promotion_id", promotionId));
    if (productIds.length) {
      check(await supabase.from("promotion_products").insert(productIds.map((product_id) => ({ promotion_id: promotionId, product_id }))));
    }
    updateTag(CATALOG_TAG);
    return { message: id ? "Offer saved." : "Offer created." };
  });
}

export async function setPromotionActive(promotionId: string, active: boolean): Promise<ActionState> {
  return run(async () => {
    z.string().uuid().parse(promotionId);
    await assertAdmin();
    const supabase = await createClient();
    check(await supabase.from("promotions").update({ is_active: active }).eq("id", promotionId));
    updateTag(CATALOG_TAG);
    return { message: active ? "Offer is live." : "Offer paused." };
  });
}

export async function deletePromotion(promotionId: string): Promise<ActionState> {
  return run(async () => {
    z.string().uuid().parse(promotionId);
    await assertAdmin();
    const supabase = await createClient();
    check(await supabase.from("promotions").delete().eq("id", promotionId));
    updateTag(CATALOG_TAG);
    return { message: "Offer deleted." };
  });
}
