import "server-only";
import nodemailer from "nodemailer";
import { paymentLabel } from "@/lib/payment";
import { siteConfig } from "@/config/site";

type NewOrder = { orderId: string; orderNumber: string; total: number; paymentMethod: string };

/** Gmail logins use Gmail's server; anything else is a mailbox on the Hostinger domain. */
function hostFor(user: string) {
  return process.env.SMTP_HOST || (/@gmail\.com$/i.test(user) ? "smtp.gmail.com" : "smtp.hostinger.com");
}

/**
 * Emails the shop owner that an order came in. Only the order number, total and payment method are
 * sent; customer details stay in the admin panel. Never throws: a mail problem must not touch the order.
 * Does nothing until SMTP_USER and SMTP_PASS are set.
 */
export async function notifyNewOrder({ orderId, orderNumber, total, paymentMethod }: NewOrder) {
  const user = process.env.SMTP_USER?.trim();
  const rawPass = process.env.SMTP_PASS?.trim();
  // Google shows app passwords in groups of four; the spaces are not part of the password.
  const pass = user && /@gmail\.com$/i.test(user) ? rawPass?.replace(/\s+/g, "") : rawPass;
  if (!user || !pass) {
    console.warn("[order email] skipped: SMTP_USER or SMTP_PASS is not set");
    return;
  }

  const amount = `Rs ${Math.round(total).toLocaleString("en-PK")}`;
  const port = Number(process.env.SMTP_PORT) || 465;
  try {
    const transport = nodemailer.createTransport({
      host: hostFor(user),
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      auth: { user, pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
    await transport.sendMail({
      from: { name: "Stickstore orders", address: user },
      to: process.env.ORDER_NOTIFY_TO?.trim() || user,
      subject: `New order ${orderNumber}: ${amount}`,
      text: [
        `Order: ${orderNumber}`,
        `Total: ${amount}`,
        `Payment: ${paymentLabel(paymentMethod)}`,
        "",
        "Open the order:",
        `${siteConfig.url}/admin/orders/${orderId}`,
      ].join("\n"),
    });
  } catch (err) {
    console.error("[order email] failed:", orderNumber, err instanceof Error ? err.message : err);
  }
}
