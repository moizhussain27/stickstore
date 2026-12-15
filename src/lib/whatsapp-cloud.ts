import "server-only";

import { formatPrice } from "@/lib/utils";
import { toWhatsAppNumber } from "@/lib/whatsapp";

/**
 * Automatic order confirmation through the official WhatsApp Business Cloud API (Meta).
 * Off until these server-only env vars are set:
 *   WHATSAPP_CLOUD_TOKEN       — permanent access token (System User) with whatsapp_business_messaging
 *   WHATSAPP_PHONE_NUMBER_ID   — the sender's Phone number ID (WhatsApp Manager → API setup)
 *   WHATSAPP_TEMPLATE_NAME     — approved "Utility" template, default "order_confirmation"
 *   WHATSAPP_TEMPLATE_LANG     — template language code, default "en"
 *   WHATSAPP_API_VERSION       — Graph API version, default "v23.0"
 * The template body must have 3 variables: {{1}} first name, {{2}} order number, {{3}} total.
 * Business-initiated messages must use an approved template (WhatsApp policy).
 */
export const isWhatsAppCloudConfigured = Boolean(process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);

export async function sendOrderConfirmation(order: {
  customerName: string;
  phone: string;
  whatsapp: string | null;
  orderNumber: string;
  total: number;
}): Promise<{ sent: boolean; error?: string }> {
  if (!isWhatsAppCloudConfigured) return { sent: false, error: "not-configured" };
  const to = toWhatsAppNumber(order.whatsapp || order.phone);
  if (!to) return { sent: false, error: "no-number" };

  const version = process.env.WHATSAPP_API_VERSION || "v23.0";
  const firstName = order.customerName.trim().split(/\s+/)[0] || "there";

  try {
    const res = await fetch(`https://graph.facebook.com/${version}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: process.env.WHATSAPP_TEMPLATE_NAME || "order_confirmation",
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
          components: [
            {
              type: "body",
              parameters: [
                { type: "text", text: firstName },
                { type: "text", text: order.orderNumber },
                { type: "text", text: formatPrice(order.total) ?? String(order.total) },
              ],
            },
          ],
        },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const body = await res.text();
      console.error(`[whatsapp] confirmation for ${order.orderNumber} failed: ${res.status} ${body.slice(0, 300)}`);
      return { sent: false, error: `http-${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.error(`[whatsapp] confirmation for ${order.orderNumber} failed:`, err);
    return { sent: false, error: "network" };
  }
}
