import Link from "next/link";
import type { AdminOrderSummary } from "@/lib/admin/queries";
import { formatPrice } from "@/lib/utils";
import { QuickStatus } from "./quick-status";

const date = new Intl.DateTimeFormat("en-PK", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** Orders list with a status picker on every row: a table on wide screens, two-line rows on phones. */
export function OrdersTable({ orders, compact }: { orders: AdminOrderSummary[]; compact?: boolean }) {
  return (
    <div className="-mx-5 overflow-x-auto md:-mx-6">
      <table className="block w-full text-left text-sm md:table">
        <thead className="hidden md:table-header-group">
          <tr className="border-b-2 border-ink text-xs uppercase tracking-[0.08em] text-ink-mute">
            <th className="px-5 py-2.5 font-bold md:px-6">Order</th>
            <th className="px-3 py-2.5 font-bold">Customer</th>
            {!compact && <th className="px-3 py-2.5 font-bold">City</th>}
            <th className="px-3 py-2.5 font-bold">Status</th>
            <th className="px-5 py-2.5 text-right font-bold md:px-6">Total</th>
          </tr>
        </thead>
        <tbody className="block divide-y divide-line md:table-row-group">
          {orders.map((o) => (
            <tr key={o.id} className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-5 py-3.5 hover:bg-paper md:table-row">
              <td className="order-1 md:px-6 md:py-3">
                <Link href={`/admin/orders/${o.id}`} className="whitespace-nowrap font-mono text-sm font-semibold after:absolute after:inset-0 group-hover:text-peel">
                  {o.orderNumber}
                </Link>
                <span className="block text-xs text-ink-mute">{date.format(new Date(o.createdAt))}</span>
              </td>
              <td className="order-3 min-w-0 md:px-3 md:py-3">
                <span className="block truncate font-semibold md:whitespace-normal">{o.customerName}</span>
                <span className="block text-xs text-ink-mute">{o.phone}</span>
              </td>
              {!compact && <td className="hidden px-3 py-3 text-ink-soft md:table-cell">{o.city}</td>}
              <td className="order-4 md:px-3 md:py-3">
                <QuickStatus orderId={o.id} orderNumber={o.orderNumber} status={o.status} />
              </td>
              <td className="order-2 text-right font-mono font-semibold md:px-6 md:py-3">
                {formatPrice(o.total)}
                <span className="block text-xs font-normal text-ink-mute">{o.itemCount} items{o.paymentMethod === "bank_transfer" ? " · Bank" : ""}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
