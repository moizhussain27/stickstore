import type { Metadata } from "next";
import { removeDevice, sendTestNotification } from "@/app/admin/actions/app";
import { signOut, signOutEverywhere } from "@/app/admin/actions/auth";
import { ActionForm, SubmitButton } from "@/components/admin/form";
import { InstallApp, TurnOnNotifications } from "@/components/admin/phone-app";
import { Card, Notice, PageHeader, adminButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { getPushPublicKey } from "@/lib/orders/push";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Phone app" };

const day = new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeZone: "Asia/Karachi" });

export default async function PhoneAppPage() {
  const admin = await requireAdmin();
  const [publicKey, devices] = await Promise.all([
    getPushPublicKey(),
    createAdminClient().from("push_subscriptions").select("id, label, created_at").eq("user_id", admin.id).order("created_at"),
  ]);

  return (
    <>
      <PageHeader eyebrow="On your phone" title="Phone app" description="Keep the admin panel on your home screen and get a notification for every new order." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="1. Install the app">
          <InstallApp />
        </Card>

        <Card title="2. Order notifications">
          {publicKey ? (
            <TurnOnNotifications publicKey={publicKey} />
          ) : (
            <Notice tone="warn">
              The database is missing the phone app update. Run <code>20270103000000_admin_app.sql</code> in the Supabase SQL Editor.
            </Notice>
          )}
          {!!devices.data?.length && (
            <>
              <ul className="mt-5 divide-y divide-line border-t border-line">
                {devices.data.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <span>
                      <span className="font-semibold">{d.label}</span>
                      <span className="block text-xs text-ink-mute">Since {day.format(new Date(d.created_at))}</span>
                    </span>
                    <ActionForm action={removeDevice.bind(null, d.id)} confirm={`Stop notifications on ${d.label}?`}>
                      <SubmitButton variant="outline" size="sm">
                        Remove
                      </SubmitButton>
                    </ActionForm>
                  </li>
                ))}
              </ul>
              <ActionForm action={sendTestNotification} className="mt-3">
                <SubmitButton variant="outline" pendingLabel="Sending…">
                  Send a test notification
                </SubmitButton>
              </ActionForm>
            </>
          )}
        </Card>

        <Card title="Lost your phone?" description="Signs out every phone and computer at once and stops all notifications. Your password and authenticator code are needed to come back in.">
          <ActionForm action={signOutEverywhere} confirm="Sign out every device, including this one?">
            <SubmitButton variant="danger" pendingLabel="Signing out…">
              Sign out everywhere
            </SubmitButton>
          </ActionForm>
        </Card>

        <Card title="This device" description={admin.email ?? undefined}>
          <form action={signOut}>
            <button type="submit" className={adminButton("outline")}>
              Sign out
            </button>
          </form>
        </Card>
      </div>
    </>
  );
}
