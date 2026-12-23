"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin/auth";
import { check, run, str, type ActionState } from "@/lib/admin/action";
import { ORDER_STATUSES } from "@/lib/admin/queries";
import { CATALOG_TAG } from "@/lib/catalog/queries";
import { RECENT_ORDERS_TAG } from "@/lib/orders/recent";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * Status changes go through admin_set_order_status() so stock stays correct:
 * cancelling returns units to inventory, re-opening a cancelled order takes them again.
 */
export async function setOrderStatus(orderId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  return run(async () => {
    z.string().uuid().parse(orderId);
    const status = z.enum(ORDER_STATUSES as [string, ...string[]], { message: "Choose a valid status." }).parse(str(fd, "status"));
    await assertAdmin();
    const supabase = await createClient();
    check(await supabase.rpc("admin_set_order_status", { p_order_id: orderId, p_status: status }));
    // Stock may have changed → storefront availability must refresh too.
    updateTag(CATALOG_TAG);
    refresh();
    return { message: `Order marked as ${status}.` };
  });
}

/** Removes an order for good (test or fake orders). Real ones that fell through should be cancelled instead. */
export async function deleteOrder(orderId: string): Promise<ActionState> {
  return run(async () => {
    z.string().uuid().parse(orderId);
    await assertAdmin();
    const supabase = await createClient();
    check(await supabase.rpc("admin_delete_order", { p_order_id: orderId }));
    updateTag(CATALOG_TAG);
    updateTag(RECENT_ORDERS_TAG);
    redirect("/admin/orders");
  });
}

const amount = (label: string) => z.number({ message: `${label} must be a number.` }).min(0, `${label} can't be less than 0.`).max(10_000_000);

const manualOrderSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the customer's name.").max(120),
  phone: z.string().trim().regex(/^[+\d][\d\s\-()]{6,22}$/, "Enter the customer's phone number."),
  address: z.string().trim().min(3, "Enter the delivery address.").max(400),
  city: z.string().trim().min(2, "Enter the city.").max(80),
  notes: z.string().trim().max(600),
  paymentMethod: z.enum(["cod", "bank_transfer"]),
  status: z.enum(["pending", "confirmed"]),
  discount: amount("Discount"),
  shipping: amount("Delivery"),
  items: z
    .array(
      z.object({
        /** null = something that isn't on the website. */
        variantId: z.string().uuid().nullable(),
        name: z.string().trim().min(1, "Give every item a name.").max(160),
        price: amount("Price"),
        quantity: z.number({ message: "Quantity must be a number." }).int("Quantity must be a whole number.").min(1, "Quantity must be 1 or more.").max(5000),
      }),
    )
    .min(1, "Add at least one item.")
    .max(200),
});
export type ManualOrder = z.input<typeof manualOrderSchema>;

const cents = (n: number) => Math.round(n * 100) / 100;

/** An order typed in by the shop (WhatsApp, Instagram). Prices are the shop's own; no minimum or order limit applies. */
export async function createManualOrder(input: ManualOrder): Promise<ActionState> {
  return run(async () => {
    await assertAdmin();
    const order = manualOrderSchema.parse(input);
    const supabase = await createClient();

    // Names come from the catalogue, so the order matches the product even if the page was old.
    const ids = [...new Set(order.items.flatMap((i) => (i.variantId ? [i.variantId] : [])))];
    const known = new Map<string, { productId: string; product: string; variant: string }>();
    if (ids.length) {
      const { data } = check(await supabase.from("product_variants").select("id, name, product:products ( id, name )").in("id", ids));
      for (const v of (data ?? []) as unknown as { id: string; name: string; product: { id: string; name: string } }[])
        known.set(v.id, { productId: v.product.id, product: v.product.name, variant: v.name });
    }

    const items = order.items.map((i) => {
      const v = i.variantId ? known.get(i.variantId) : undefined;
      if (i.variantId && !v) throw new Error(`"${i.name}" is no longer in the shop. Remove it and add it again.`);
      return {
        product_id: v?.productId ?? null,
        variant_id: i.variantId,
        product_name: v?.product ?? i.name,
        variant_name: v?.variant ?? null,
        unit_price: cents(i.price),
        quantity: i.quantity,
        free_quantity: 0,
        line_total: cents(cents(i.price) * i.quantity),
      };
    });
    const subtotal = cents(items.reduce((s, i) => s + i.line_total, 0));
    if (order.discount > subtotal) throw new Error("The discount can't be more than the items cost.");

    // place_order only runs for the server; the admin check above is what allows it here.
    const db = createAdminClient();
    const { data, error } = await db.rpc("place_order", {
      p_order: {
        customer_name: order.fullName,
        phone: order.phone,
        address: order.address,
        city: order.city,
        notes: order.notes || null,
        subtotal,
        discount_total: cents(order.discount),
        shipping_total: cents(order.shipping),
        total: cents(subtotal - order.discount + order.shipping),
        payment_method: order.paymentMethod,
      },
      p_items: items,
    });
    if (error?.message.includes("OUT_OF_STOCK")) throw new Error("There isn't enough stock for one of these items.");
    const id = (Array.isArray(data) ? data[0] : data)?.order_id as string | undefined;
    if (error || !id) throw new Error("Could not save the order. Please try again.");

    // Marked before it can be confirmed, so it never shows in the shop's "just ordered" messages.
    const marked = await db.from("orders").update({ source: "manual" }).eq("id", id);
    if (!marked.error && order.status === "confirmed") await supabase.rpc("admin_set_order_status", { p_order_id: id, p_status: "confirmed" });
    updateTag(CATALOG_TAG);
    redirect(`/admin/orders/${id}`);
  });
}
