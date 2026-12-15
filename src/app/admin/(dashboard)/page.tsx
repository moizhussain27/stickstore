import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { OrdersTable } from "@/components/admin/orders-table";
import { Card, EmptyState, Notice, PageHeader, Stat } from "@/components/admin/ui";
import { friendlyDbError } from "@/lib/admin/action";
import { getDashboard, ORDER_STATUSES } from "@/lib/admin/queries";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

const statusColor: Record<string, string> = {
  pending: "bg-sun",
  confirmed: "bg-[#6f8fe0]",
  processing: "bg-[#a77de6]",
  shipped: "bg-[#4fb3b8]",
  delivered: "bg-leaf",
  cancelled: "bg-line",
};

export default async function AdminDashboardPage() {
  const { stats, statsError, recent, unpriced, lowStock } = await getDashboard();
  const by = stats?.byStatus ?? {};
  const totalForBar = ORDER_STATUSES.reduce((s, k) => s + (by[k] ?? 0), 0);
  const pending = by.pending ?? 0;

  return (
    <>
      <PageHeader eyebrow="Overview" title="Dashboard" description="Your store at a glance. Revenue excludes cancelled orders." />

      {statsError && (
        <div className="mb-6">
          <Notice tone="warn">{friendlyDbError({ message: statsError })}</Notice>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <Stat label="Revenue" value={formatPrice(stats?.revenue ?? 0)} hint={`${formatPrice(stats?.deliveredRevenue ?? 0)} delivered`} tone="ink" />
        <Stat label="Orders" value={stats?.totalOrders ?? 0} hint="All time" />
        <Stat label="Last 30 days" value={stats?.orders30d ?? 0} hint={`${formatPrice(stats?.revenue30d ?? 0)} revenue`} />
        <Link href="/admin/orders?status=pending" className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-peel">
          <Stat label="Waiting for you" value={pending} hint={pending ? "Pending orders to confirm →" : "No pending orders"} tone={pending ? "peel" : "default"} />
        </Link>
      </div>

      <Card className="mt-6" title="Orders by status">
        {totalForBar === 0 ? (
          <p className="text-sm text-ink-soft">No orders yet. They&apos;ll show up here as soon as customers check out.</p>
        ) : (
          <>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-paper-deep" aria-hidden>
              {ORDER_STATUSES.map((s) =>
                by[s] ? <span key={s} className={statusColor[s]} style={{ width: `${((by[s] ?? 0) / totalForBar) * 100}%` }} /> : null,
              )}
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
              {ORDER_STATUSES.map((s) => (
                <li key={s}>
                  <Link href={`/admin/orders?status=${s}`} className="group flex items-center gap-2.5">
                    <span className={`size-2.5 rounded-full ${statusColor[s]}`} aria-hidden />
                    <span className="text-sm capitalize text-ink-soft group-hover:text-ink">{s}</span>
                    <span className="ml-auto font-mono text-sm font-semibold">{by[s] ?? 0}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Card
          title="Recent orders"
          actions={
            <Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm font-bold hover:text-peel">
              All orders <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        >
          {recent.length ? <OrdersTable orders={recent} compact /> : <EmptyState title="No orders yet" />}
        </Card>

        <div className="space-y-6">
          <Card title="Needs a price" description="Customers can’t buy these until a price is set.">
            {unpriced.length === 0 ? (
              <p className="text-sm text-leaf">All active products have prices. ✓</p>
            ) : (
              <ul className="divide-y divide-line">
                {unpriced.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/products/${p.id}`} className="flex items-center justify-between gap-3 py-2.5 text-sm font-semibold hover:text-peel">
                      {p.name} <ArrowRight className="size-4 shrink-0" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Low stock" description="Tracked variants with 5 or fewer left.">
            {lowStock.length === 0 ? (
              <p className="text-sm text-ink-soft">Nothing running low.</p>
            ) : (
              <ul className="divide-y divide-line">
                {lowStock.map((v) => (
                  <li key={`${v.productId}-${v.variantName}`}>
                    <Link href={`/admin/products/${v.productId}#variants`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-peel">
                      <span>
                        <span className="font-semibold">{v.productName}</span>
                        <span className="block text-xs text-ink-mute">{v.variantName}</span>
                      </span>
                      <span className={`font-mono font-semibold ${v.stock === 0 ? "text-peel" : ""}`}>{v.stock}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
