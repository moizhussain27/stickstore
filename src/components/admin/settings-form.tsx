"use client";

import { saveSettings } from "@/app/admin/actions/settings";
import { ActionForm, SubmitButton } from "./form";
import { Field, Input } from "./ui";

type Values = {
  minOrderTotal: number;
  shippingFee: number;
  bankTransferFee: number;
  codAdvance: number;
  freeShippingThreshold: number | null;
  bankTransferFreeThreshold: number | null;
  bankName: string;
  bankAccountTitle: string;
  bankAccountNumber: string;
};

export function SettingsForm({ settings }: { settings: Values }) {
  return (
    <ActionForm action={saveSettings} className="max-w-2xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Minimum order (PKR)" htmlFor="min_order_total" hint="What the customer pays for items, before delivery. Use 0 for no minimum.">
          <Input id="min_order_total" name="min_order_total" inputMode="decimal" defaultValue={settings.minOrderTotal} required />
        </Field>
        <Field label="Cash on Delivery: delivery fee (PKR)" htmlFor="shipping_fee" hint="Charged per order. Use 0 for free delivery.">
          <Input id="shipping_fee" name="shipping_fee" inputMode="decimal" defaultValue={settings.shippingFee} required />
        </Field>
        <Field label="Bank transfer: delivery fee (PKR)" htmlFor="bank_transfer_fee" hint="Leave blank to use the Cash on Delivery fee.">
          <Input id="bank_transfer_fee" name="bank_transfer_fee" inputMode="decimal" defaultValue={settings.bankTransferFee} />
        </Field>
        <Field label="Cash on Delivery: advance (PKR)" htmlFor="cod_advance" hint="Part of the total, sent before you print. The rider collects the rest. Use 0 for none.">
          <Input id="cod_advance" name="cod_advance" inputMode="decimal" defaultValue={settings.codAdvance} />
        </Field>
        <Field label="Cash on Delivery: free from (PKR)" htmlFor="free_shipping_threshold" hint="Leave blank to always charge the fee.">
          <Input id="free_shipping_threshold" name="free_shipping_threshold" inputMode="decimal" defaultValue={settings.freeShippingThreshold ?? ""} />
        </Field>
        <Field label="Bank transfer: free from (PKR)" htmlFor="bank_transfer_free_threshold" hint="Leave blank to use the Cash on Delivery amount.">
          <Input id="bank_transfer_free_threshold" name="bank_transfer_free_threshold" inputMode="decimal" defaultValue={settings.bankTransferFreeThreshold ?? ""} />
        </Field>
      </div>

      <h3 className="mt-7 font-display text-base font-extrabold">Your bank account</h3>
      <p className="mt-1 text-sm text-ink-soft">
        Customers who choose bank transfer see this after ordering. Bank transfer appears at checkout once all three are filled in.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Bank or wallet name" htmlFor="bank_name">
          <Input id="bank_name" name="bank_name" maxLength={80} defaultValue={settings.bankName} placeholder="e.g. Meezan Bank, JazzCash" />
        </Field>
        <Field label="Account title" htmlFor="bank_account_title">
          <Input id="bank_account_title" name="bank_account_title" maxLength={120} defaultValue={settings.bankAccountTitle} placeholder="Name on the account" />
        </Field>
        <Field label="Account number or IBAN" htmlFor="bank_account_number" className="sm:col-span-2">
          <Input id="bank_account_number" name="bank_account_number" maxLength={60} autoComplete="off" defaultValue={settings.bankAccountNumber} />
        </Field>
      </div>

      <div className="mt-5">
        <SubmitButton variant="peel" pendingLabel="Saving…">
          Save settings
        </SubmitButton>
      </div>
    </ActionForm>
  );
}
