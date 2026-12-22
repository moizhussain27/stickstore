import { DEFAULT_ORDER_RULES } from "@/config/store-rules";

export type BankDetails = { bankName: string; accountTitle: string; accountNumber: string };

export type StoreSettings = {
  /** Delivery charge for Cash on Delivery. */
  shippingFee: number;
  /** Delivery charge for bank transfer. */
  bankTransferFee: number;
  /** Security fee a COD customer sends before we print; it comes off what they pay the rider. 0 turns it off. */
  codAdvance: number;
  freeShippingThreshold: number | null;
  minOrderTotal: number;
  bankTransferFreeThreshold: number | null;
  /** Null until every bank field is filled in; bank transfer stays hidden until then. */
  bank: BankDetails | null;
  /** False until the order-rules migration has been run. */
  migrated: boolean;
};

type Row = Record<string, unknown>;

const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Maps a `store_settings` row; databases without the order-rules columns get the defaults. */
export function mapStoreSettings(row: Row | null | undefined): StoreSettings {
  if (!row || !("min_order_total" in row)) {
    return { ...DEFAULT_ORDER_RULES, bank: null, migrated: false };
  }
  const bank = {
    bankName: text(row.bank_name),
    accountTitle: text(row.bank_account_title),
    accountNumber: text(row.bank_account_number),
  };
  return {
    shippingFee: num(row.shipping_fee) ?? 0,
    // Databases without the COD-charges migration keep one fee for both and no security fee.
    bankTransferFee: num(row.bank_transfer_fee) ?? num(row.shipping_fee) ?? 0,
    codAdvance: num(row.cod_advance) ?? 0,
    freeShippingThreshold: num(row.free_shipping_threshold),
    minOrderTotal: num(row.min_order_total) ?? 0,
    bankTransferFreeThreshold: num(row.bank_transfer_free_threshold),
    bank: bank.bankName && bank.accountTitle && bank.accountNumber ? bank : null,
    migrated: true,
  };
}
