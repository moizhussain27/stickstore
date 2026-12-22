"use server";

import { updateTag } from "next/cache";
import { assertAdmin } from "@/lib/admin/auth";
import { check, money, optStr, run, type ActionState } from "@/lib/admin/action";
import { CATALOG_TAG } from "@/lib/catalog/queries";
import { createClient } from "@/lib/supabase/server";

export async function saveSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    await assertAdmin();
    const supabase = await createClient();
    const shippingFee = money(fd, "shipping_fee", "Shipping fee") ?? 0;
    const threshold = money(fd, "free_shipping_threshold", "Free-shipping amount");
    const bank = {
      bank_name: optStr(fd, "bank_name"),
      bank_account_title: optStr(fd, "bank_account_title"),
      bank_account_number: optStr(fd, "bank_account_number"),
    };
    const filled = Object.values(bank).filter(Boolean).length;
    if (filled > 0 && filled < 3) throw new Error("Fill in all three bank fields, or leave all three blank to turn bank transfer off.");
    const res = await supabase
      .from("store_settings")
      .update({
        shipping_fee: shippingFee,
        bank_transfer_fee: money(fd, "bank_transfer_fee", "Bank transfer delivery fee"),
        cod_advance: money(fd, "cod_advance", "COD advance") ?? 0,
        free_shipping_threshold: threshold,
        min_order_total: money(fd, "min_order_total", "Minimum order") ?? 0,
        bank_transfer_free_threshold: money(fd, "bank_transfer_free_threshold", "Free delivery for bank transfer"),
        ...bank,
      })
      .eq("id", 1);
    if (res.error?.code === "PGRST204") {
      throw new Error("Run supabase/migrations/20261221000000_order_rules_bank_transfer.sql and 20261231000000_cod_charges.sql in the Supabase SQL Editor first, then save again.");
    }
    check(res);
    // Shipping settings are read through the catalogue cache by the cart and checkout.
    updateTag(CATALOG_TAG);
    return { message: "Settings saved. New carts use them right away." };
  });
}
