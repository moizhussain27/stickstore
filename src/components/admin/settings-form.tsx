"use client";

import { saveSettings } from "@/app/admin/actions/settings";
import { ActionForm, SubmitButton } from "./form";
import { Field, Input } from "./ui";

export function SettingsForm({ shippingFee, freeShippingThreshold }: { shippingFee: number; freeShippingThreshold: number | null }) {
  return (
    <ActionForm action={saveSettings} className="max-w-xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Shipping fee (PKR)" htmlFor="shipping_fee" hint="Charged per order. Use 0 for free delivery.">
          <Input id="shipping_fee" name="shipping_fee" inputMode="decimal" defaultValue={shippingFee} required />
        </Field>
        <Field label="Free shipping from (PKR)" htmlFor="free_shipping_threshold" hint="Orders at or above this total ship free. Leave blank to turn off.">
          <Input id="free_shipping_threshold" name="free_shipping_threshold" inputMode="decimal" defaultValue={freeShippingThreshold ?? ""} />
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
