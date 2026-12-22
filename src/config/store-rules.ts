/**
 * Order rules used until the store's own values exist in the database
 * (supabase/migrations/20261221000000_order_rules_bank_transfer.sql). After that,
 * Admin → Settings is the source of truth and these are never read.
 */
export const DEFAULT_ORDER_RULES = {
  minOrderTotal: 900,
  shippingFee: 300,
  bankTransferFee: 250,
  codAdvance: 200,
  freeShippingThreshold: 5000,
  bankTransferFreeThreshold: 2000,
} as const;
