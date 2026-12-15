"use server";

import { updateTag } from "next/cache";
import { assertAdmin } from "@/lib/admin/auth";
import { check, money, run, type ActionState } from "@/lib/admin/action";
import { CATALOG_TAG } from "@/lib/catalog/queries";
import { createClient } from "@/lib/supabase/server";

export async function saveSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    await assertAdmin();
    const supabase = await createClient();
    const shippingFee = money(fd, "shipping_fee", "Shipping fee") ?? 0;
    const threshold = money(fd, "free_shipping_threshold", "Free-shipping amount");
    check(await supabase.from("store_settings").update({ shipping_fee: shippingFee, free_shipping_threshold: threshold }).eq("id", 1));
    // Shipping settings are read through the catalogue cache by the cart and checkout.
    updateTag(CATALOG_TAG);
    return { message: "Settings saved. New carts use them right away." };
  });
}
