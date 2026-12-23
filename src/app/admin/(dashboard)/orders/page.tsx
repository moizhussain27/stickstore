import type { Metadata } from "next";
import Link from "next/link";
import { OrdersTable } from "@/components/admin/orders-table";
import { Card, EmptyState, Input, LinkButton, PageHeader, adminButton } from "@/components/admin/ui";
import { listOrders, ORDER_STATUSES, ORDERS_PAGE_SIZE } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders" };

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const { orders, total } = await listOrders({ q, status, page });
  const pages = Math.max(1, Math.ceil(total / ORDERS_PAGE_SIZE));

  const href = (patch: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    const next = { q, status, page: undefined as number | undefined, ...patch };
    if (next.q) params.set("q", String(next.q));
    if (next.status) params.set("status", String(next.status));
    if (next.page && Number(next.page) > 1) params.set("page", String(next.page));
    const s = params.toString();
    return `/admin/orders${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <PageHeader eyebrow="Sales" title="Orders" description="Search by order number, customer name or phone. Change a status right in the list, or tap an order to see its items." actions={<LinkButton href="/admin/orders/new" variant="peel">New order</LinkButton>} />

      <form className="mb-4 flex flex-wrap gap-2" role="search">
        {status && <input type="hidden" name="status" value={status} />}
        <Input name="q" defaultValue={q} placeholder="SS-10001, name or 0300…" className="w-full sm:w-80" aria-label="Search orders" />
        <button type="submit" className={adminButton("ink")}>
          Search
        </button>
        {(q || status) && (
          <Link href="/admin/orders" className={adminButton("ghost")}>
            Clear
          </Link>
        )}
      </form>

      <nav aria-label="Filter by status" className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        {["", ...ORDER_STATUSES].map((s) => (
          <Link
            key={s || "all"}
            href={href({ status: s || undefined })}
            aria-current={status === s ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border-2 px-3.5 py-1.5 text-sm font-bold capitalize transition-colors",
              status === s ? "border-ink bg-ink text-card" : "border-line bg-card hover:border-ink",
            )}
          >
            {s || "All"}
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <EmptyState title={q || status ? "No matching orders" : "No orders yet"}>
          {q || status ? "Try another search or status." : "Orders placed at checkout will appear here."}
        </EmptyState>
      ) : (
        <Card>
          <OrdersTable orders={orders} />
          <div className="mt-4 flex items-center justify-between text-sm text-ink-soft">
            <span>
              {total} order{total === 1 ? "" : "s"}
            </span>
            {pages > 1 && (
              <span className="flex items-center gap-2">
                {page > 1 && (
                  <Link href={href({ page: page - 1 })} className={adminButton("outline", "sm")}>
                    ← Newer
                  </Link>
                )}
                <span className="font-mono text-xs">
                  {page} / {pages}
                </span>
                {page < pages && (
                  <Link href={href({ page: page + 1 })} className={adminButton("outline", "sm")}>
                    Older →
                  </Link>
                )}
              </span>
            )}
          </div>
        </Card>
      )}
    </>
  );
}
