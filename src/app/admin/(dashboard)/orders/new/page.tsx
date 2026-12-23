import type { Metadata } from "next";
import { NewOrderForm } from "@/components/admin/new-order-form";
import { PageHeader } from "@/components/admin/ui";
import { getStoreSettings, listOrderChoices } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "New order" };

export default async function NewOrderPage() {
  const [choices, settings] = await Promise.all([listOrderChoices(), getStoreSettings()]);
  return (
    <>
      <PageHeader eyebrow="Sales" title="New order" description="For orders from WhatsApp or Instagram. You set the prices, discount and delivery." />
      <NewOrderForm
        choices={choices}
        fees={{
          cod: { fee: settings.shippingFee, freeFrom: settings.freeShippingThreshold },
          bank_transfer: { fee: settings.bankTransferFee, freeFrom: settings.bankTransferFreeThreshold },
        }}
      />
    </>
  );
}
