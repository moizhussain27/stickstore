import { revalidateTag } from "next/cache";
import { after, NextResponse } from "next/server";
import { validateCartOnServer } from "@/lib/cart/server";
import { CATALOG_TAG } from "@/lib/catalog/queries";
import { notifyNewOrder } from "@/lib/orders/notify";
import { RECENT_ORDERS_TAG } from "@/lib/orders/recent";
import { clientIp, recordOrder, tooManyOrders } from "@/lib/checkout/rate-limit";
import { createOrderPayloadSchema } from "@/lib/checkout/schema";
import { signOrderToken } from "@/lib/checkout/token";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * POST /api/orders
 * Creates a Cash on Delivery or bank transfer order exclusively from server-validated catalogue
 * prices, centralized promotion engine calculations, and atomic `place_order` RPC.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = createOrderPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your delivery details and try again.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { customer, items, paymentMethod } = parsed.data;

    // 0. Bots: the hidden field is filled in, or this connection has placed too many orders lately.
    if (customer.hpCheck) {
      return NextResponse.json({ error: "Could not place your order. Please try again." }, { status: 400 });
    }
    const ip = clientIp(request);
    if (await tooManyOrders(ip)) {
      return NextResponse.json(
        {
          error:
            "Too many orders from this connection. Please wait a few minutes, or message us on WhatsApp and we'll take your order.",
        },
        { status: 429 },
      );
    }

    // 1. Re-run authoritative server-side pricing & promotion validation
    const evaluation = await validateCartOnServer(items, paymentMethod);
    if (paymentMethod === "bank_transfer" && !evaluation.delivery.bankTransferEnabled) {
      return NextResponse.json(
        { error: "Bank transfer isn't available right now. Please choose Cash on Delivery." },
        { status: 422 },
      );
    }
    if (!evaluation.canCheckout) {
      return NextResponse.json(
        {
          error:
            evaluation.issues[0]?.message ??
            "Your bag could not be checked out. Please review the items below.",
          issues: evaluation.issues,
          evaluation,
        },
        { status: 422 },
      );
    }

    // 2. Ensure Supabase + service role are connected before creating a real order
    if (!isSupabaseConfigured || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        {
          error:
            "Database is not connected yet. Configure Supabase credentials in .env.local to accept live orders.",
        },
        { status: 503 },
      );
    }

    // 3. Build authoritative order payload strictly from server evaluation
    const pOrder = {
      customer_name: customer.fullName,
      phone: customer.phone,
      whatsapp: customer.differentWhatsapp ? customer.whatsapp || null : null,
      email: customer.email || null,
      address: customer.address,
      city: customer.city,
      postal_code: customer.postalCode || null,
      notes: customer.notes || null,
      subtotal: evaluation.totals.grossSubtotal,
      discount_total: evaluation.totals.discountTotal,
      shipping_total: evaluation.totals.shippingTotal,
      total: evaluation.totals.finalTotal,
      payment_method: paymentMethod,
    };

    // Studio designs, grouped by variant (several designs can share one product variant).
    const designsByVariant = new Map<string, { quantity: number; lines: string[]; needs_artwork: boolean; spec: Record<string, unknown> }[]>();
    const plainUnits = new Map<string, number>();
    for (const item of items) {
      if (item.design) {
        const list = designsByVariant.get(item.variantId) ?? [];
        list.push({ quantity: item.quantity, lines: item.design.lines, needs_artwork: item.design.needsArtwork, spec: item.design.spec });
        designsByVariant.set(item.variantId, list);
      } else {
        plainUnits.set(item.variantId, (plainUnits.get(item.variantId) ?? 0) + item.quantity);
      }
    }
    const customizationFor = (variantId: string, isCustomizable: boolean) => {
      if (!isCustomizable) return null;
      const designs = designsByVariant.get(variantId);
      if (!designs?.length) return { pending_whatsapp_artwork: true };
      return {
        pending_whatsapp_artwork: designs.some((d) => d.needs_artwork) || (plainUnits.get(variantId) ?? 0) > 0,
        designs,
      };
    };

    const pItems = evaluation.items.map((line) => ({
      product_id: line.productId,
      variant_id: line.variantId,
      product_name: line.productName,
      variant_name: line.variantName,
      promo_group: line.promoGroup,
      unit_price: line.unitPrice,
      quantity: line.totalQuantity, // physical units shipped (paid + free)
      free_quantity: line.freeQuantity,
      line_total: line.payableLineTotal,
      customization: customizationFor(line.variantId, line.isCustomizable),
    }));

    const admin = createAdminClient();
    const { data, error } = await admin.rpc("place_order", {
      p_order: pOrder,
      p_items: pItems,
    });

    if (error) {
      const msg = error.message ?? "";
      if (msg.includes("OUT_OF_STOCK")) {
        revalidateTag(CATALOG_TAG, { expire: 0 });
        return NextResponse.json(
          {
            error:
              "One of the items in your bag just ran out of stock. Please review your quantities and try again.",
          },
          { status: 409 },
        );
      }
      console.error("[POST /api/orders] place_order failed:", error);
      return NextResponse.json({ error: "Could not place order. Please try again." }, { status: 500 });
    }

    const row = Array.isArray(data) ? data[0] : data;
    const orderId = row?.order_id as string | undefined;
    const orderNumber = row?.order_number as string | undefined;
    if (!orderId || !orderNumber) {
      return NextResponse.json({ error: "Order created without confirmation ID." }, { status: 500 });
    }

    // Refresh stock counts in the background: the next visitor doesn't wait for every page to be
    // rebuilt, and place_order checks the real stock anyway.
    revalidateTag(CATALOG_TAG, "max");
    // Fresh entry for the storefront's real "recent orders" feed.
    revalidateTag(RECENT_ORDERS_TAG, { expire: 0 });
    await recordOrder(ip);
    // Email the shop once the customer has their confirmation, so a slow mail server never holds them up.
    after(() => notifyNewOrder({ orderId, orderNumber, total: evaluation.totals.finalTotal, paymentMethod }));

    const token = signOrderToken(orderNumber);
    const redirectUrl = `/order/${encodeURIComponent(orderNumber)}?t=${encodeURIComponent(token)}`;

    return NextResponse.json(
      {
        orderId,
        orderNumber,
        token,
        redirectUrl,
        // For the ad report: the products' price after offers, without delivery.
        purchase: {
          value: evaluation.totals.payableSubtotal,
          items: evaluation.items.map((l) => ({ id: l.productId, quantity: l.totalQuantity })),
        },
      },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[POST /api/orders]", err);
    return NextResponse.json({ error: "Unexpected error while placing your order." }, { status: 500 });
  }
}
