"use client";

import { setOrderStatus } from "@/app/admin/actions/orders";
import { ActionForm, SubmitButton } from "./form";
import { Select } from "./ui";

const statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"] as const;

export function OrderStatusForm({ orderId, status }: { orderId: string; status: string }) {
  return (
    <ActionForm
      action={setOrderStatus.bind(null, orderId)}
      className="flex flex-col gap-3"
    >
      <Select name="status" defaultValue={status} aria-label="Order status" className="capitalize">
        {statuses.map((s) => (
          <option key={s} value={s} className="capitalize">
            {s}
          </option>
        ))}
      </Select>
      <SubmitButton variant="peel" pendingLabel="Updating…">
        Update status
      </SubmitButton>
      <p className="text-xs leading-relaxed text-ink-mute">
        Cancelling returns tracked stock to inventory. Re-opening a cancelled order takes it again.
      </p>
    </ActionForm>
  );
}
