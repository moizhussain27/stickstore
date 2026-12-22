import { NextResponse } from "next/server";
import { z } from "zod";
import { fillBag } from "@/lib/cart/fill-bag";
import { getActivePromotions, getCollections, getProducts } from "@/lib/catalog/queries";
import { bagLinesSchema } from "@/lib/checkout/schema";

const requestSchema = z.object({ items: bagLinesSchema, promoGroup: z.string().min(1).max(80) });

/** POST /api/cart/fill — picks the designs for "Fill the rest for me". Prices are re-checked by /api/cart/validate. */
export async function POST(request: Request) {
  try {
    const parsed = requestSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid bag." }, { status: 400 });
    const [products, promotions, collections] = await Promise.all([getProducts(), getActivePromotions(), getCollections()]);
    const lines = fillBag(parsed.data.items, parsed.data.promoGroup, { products, promotions, collections });
    return NextResponse.json({ lines }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[POST /api/cart/fill]", err);
    return NextResponse.json({ error: "Could not fill the bag." }, { status: 500 });
  }
}
