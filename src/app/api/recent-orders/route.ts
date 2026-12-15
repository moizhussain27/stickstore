import { NextResponse } from "next/server";
import { getRecentOrders } from "@/lib/orders/recent";

/** Public, privacy-minimal feed of real recent orders for the storefront toasts. */
export async function GET() {
  const orders = await getRecentOrders();
  return NextResponse.json({ orders }, { headers: { "Cache-Control": "public, max-age=60" } });
}
