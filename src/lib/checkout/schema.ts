import { z } from "zod";

const phoneRegex = /^[+\d][\d\s\-()]{6,22}$/;
/** A Pakistani mobile: 03XX-XXXXXXX, or the same with +92 / 0092 / 92 in front. */
const pkMobile = /^(?:\+92|0092|92|0)3\d{9}$/;
export const isPakistaniMobile = (v: string) => pkMobile.test(v.replace(/[\s\-()]/g, ""));

export const checkoutCustomerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
    phone: z
      .string()
      .trim()
      .max(30)
      .refine(isPakistaniMobile, "Enter a Pakistani mobile number, e.g. 0300-1234567."),
    differentWhatsapp: z.boolean().default(false),
    whatsapp: z.string().trim().max(30).optional().default(""),
    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .or(z.literal(""))
      .optional()
      .default(""),
    address: z.string().trim().min(8, "Please enter your complete street address.").max(400),
    city: z.string().trim().min(2, "Please enter your city.").max(80),
    postalCode: z.string().trim().max(20).optional().default(""),
    notes: z.string().trim().max(600).optional().default(""),
    /** Hidden from people, so only bots fill it in. An order with it filled is refused. */
    hpCheck: z.string().max(200).optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.differentWhatsapp) {
      if (!data.whatsapp || !phoneRegex.test(data.whatsapp)) {
        ctx.addIssue({
          code: "custom",
          path: ["whatsapp"],
          message: "Enter a valid WhatsApp number, or leave it empty.",
        });
      }
    }
  });

export type CheckoutCustomerInput = z.input<typeof checkoutCustomerSchema>;
export type CheckoutCustomer = z.output<typeof checkoutCustomerSchema>;

/** Most different lines in one bag (a few hundred designs picked one by one). */
export const MAX_BAG_LINES = 300;

/** What the browser may send about a bag: never prices. */
export const bagLinesSchema = z
  .array(z.object({ variantId: z.string().min(1).max(120), quantity: z.number().int().min(1).max(500) }))
  .max(MAX_BAG_LINES);

/** A Studio design attached to a bag line. Text only — photos are sent on WhatsApp. */
export const orderDesignSchema = z.object({
  lines: z.array(z.string().trim().max(220)).max(24),
  needsArtwork: z.boolean(),
  spec: z
    .record(z.string(), z.unknown())
    .refine((v) => JSON.stringify(v).length <= 8000, "Design details are too large."),
});

export const createOrderPayloadSchema = z.object({
  paymentMethod: z.enum(["cod", "bank_transfer"]).default("cod"),
  customer: checkoutCustomerSchema,
  items: z
    .array(
      z.object({
        variantId: z.string().min(1).max(120),
        quantity: z.number().int().min(1).max(500),
        design: orderDesignSchema.optional(),
      }),
    )
    .min(1, "Your bag is empty.")
    .max(MAX_BAG_LINES),
});

export type CreateOrderPayload = z.infer<typeof createOrderPayloadSchema>;
