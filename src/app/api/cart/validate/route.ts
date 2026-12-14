import { NextResponse } from "next/server";
import { z } from "zod";
import { validateCartOnServer } from "@/lib/cart/server";

const requestSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().min(1).max(120),
        quantity: z.number().int().min(1).max(500),
      }),
    )
    .max(100),
});

/**
 * POST /api/cart/validate
 * Accepts ONLY `{ items: [{ variantId, quantity }] }` and returns authoritative
 * prices, free promotional items, stock checks, and totals computed on the server.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid cart payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const evaluation = await validateCartOnServer(parsed.data.items);
    return NextResponse.json(evaluation, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("[POST /api/cart/validate]", err);
    return NextResponse.json({ error: "Could not validate cart." }, { status: 500 });
  }
}
