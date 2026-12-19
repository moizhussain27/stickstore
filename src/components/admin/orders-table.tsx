import Link from "next/link";
import type { AdminOrderSummary } from "@/lib/admin/queries";
import { formatPrice } from "@/lib/utils";
import { StatusBadge } from "./ui";

const date = new Intl.DateTimeFormat("en-PK", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** Orders list: a table on wide screens, stacked rows on phones. */
export function OrdersTable({ orders, compact }: { orders: AdminOrderSummary[]; compact?: boolean }) {
  return (
    <div className="-mx-5 overflow-x-auto md:-mx-6">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead>
          <tr className="border-b-2 border-ink text-xs uppercase tracking-[0.08em] text-ink-mute">
            <th className="px-5 py-2.5 font-bold md:px-6">Order</th>
            <th className="px-3 py-2.5 font-bold">Customer</th>
            {!compact && <th className="px-3 py-2.5 font-bold">City</th>}
            <th className="px-3 py-2.5 font-bold">Status</th>
            <th className="px-5 py-2.5 text-right font-bold md:px-6">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {orders.map((o) => (
            <tr key={o.id} className="group relative hover:bg-paper">
              <td className="px-5 py-3 md:px-6">
                <Link href={`/admin/orders/${o.id}`} className="font-mono text-sm font-semibold after:absolute after:inset-0 group-hover:text-peel">
                  {o.orderNumber}
                </Link>
                <span className="block text-xs text-ink-mute">{date.format(new Date(o.createdAt))}</span>
              </td>
              <td className="px-3 py-3">
                <span className="font-semibold">{o.customerName}</span>
                <span className="block text-xs text-ink-mute">{o.phone}</span>
              </td>
              {!compact && <td className="px-3 py-3 text-ink-soft">{o.city}</td>}
              <td className="px-3 py-3">
                <StatusBadge status={o.status} />
              </td>
              <td className="px-5 py-3 text-right font-mono font-semibold md:px-6">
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
