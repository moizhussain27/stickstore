"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "@/lib/admin/auth";
import { check, run, str, type ActionState } from "@/lib/admin/action";
import { ORDER_STATUSES } from "@/lib/admin/queries";
import { CATALOG_TAG } from "@/lib/catalog/queries";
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
