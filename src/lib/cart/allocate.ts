import type { CartItem } from "@/components/cart/cart-context";
import type { EvaluatedCartLine } from "@/lib/promotions/engine";

/**
 * Payable amount for one bag item. The server prices per variant; when several Studio
 * designs share a variant, the line's payable units are shared out in bag order.
 */
export function itemPayable(item: CartItem, items: CartItem[], line: EvaluatedCartLine | undefined): number | null {
  if (!line) return item.unitPrice !== null ? item.unitPrice * item.quantity : null;
  const siblings = items.filter((i) => i.variantId === item.variantId);
  if (siblings.length <= 1) return line.payableLineTotal;
  if (line.unitPrice === null || line.payableLineTotal === null) return null;
  if (line.unitPrice === 0) return 0;
  let units = Math.round(line.payableLineTotal / line.unitPrice);
  for (const s of siblings) {
    const take = Math.min(s.quantity, Math.max(0, units));
    if (s.key === item.key) return take * line.unitPrice;
    units -= take;
  }
  return null;
}
