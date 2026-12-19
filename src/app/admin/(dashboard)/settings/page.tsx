import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { Card, PageHeader } from "@/components/admin/ui";
import { getStoreSettings } from "@/lib/admin/queries";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings();
  const contact = [
    ["Contact email", siteConfig.contact.email],
    ["Phone", siteConfig.contact.phone],
    ["WhatsApp", siteConfig.contact.whatsapp],
    ...siteConfig.social.map((s) => [s.label, s.href] as const),
  ];

  return (
    <>
      <PageHeader eyebrow="Store" title="Settings" />
      <div className="space-y-5">
        <Card title="Orders, delivery & payment" description="Applied to every new cart and checkout.">
          {!settings.migrated && (
            <p className="mb-5 rounded-2xl bg-peel-soft p-4 text-sm leading-relaxed text-ink">
              <strong>One step left:</strong> run <code>supabase/migrations/20261221000000_order_rules_bank_transfer.sql</code> in
              the Supabase SQL Editor. Until then the store uses the values below, they can&apos;t be changed here, and bank
              transfer stays off.
            </p>
          )}
          <SettingsForm key={settings.updatedAt ?? "s"} settings={settings} />
        </Card>
        <Card
          title="Contact & social links"
          description="These come from your hosting environment settings (NEXT_PUBLIC_CONTACT_*, NEXT_PUBLIC_*_URL). Blank ones are hidden on the store."
        >
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {contact.map(([label, value]) => (
              <div key={label}>
                <dt className="label text-ink-mute">{label}</dt>
                <dd className="mt-0.5 break-all">{value || <span className="text-ink-mute">Not set</span>}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </>
  );
}
