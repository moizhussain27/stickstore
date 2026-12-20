import { Landmark, Truck } from "lucide-react";
import { FREE_WITH_BOOKS } from "@/lib/catalog/coloring-books";
import { COLORING_GROUP, type CartEvaluation } from "@/lib/promotions/engine";
import { cn, formatPrice } from "@/lib/utils";

export type DeliveryRules = Pick<
  CartEvaluation["delivery"],
  "fee" | "codFreeFrom" | "bankTransferFreeFrom" | "bankTransferEnabled"
>;

export function codRule({ fee, codFreeFrom }: DeliveryRules) {
  if (fee === 0) return "Free delivery.";
  return `${formatPrice(fee)} delivery.${codFreeFrom !== null ? ` Free on orders of ${formatPrice(codFreeFrom)} or more.` : ""}`;
}

export function bankRule({ fee, bankTransferFreeFrom }: DeliveryRules) {
  if (fee === 0) return "Free delivery.";
  if (bankTransferFreeFrom === null) return `${formatPrice(fee)} delivery.`;
  return `Pay by bank transfer and get FREE delivery on orders of ${formatPrice(bankTransferFreeFrom)} or more.`;
}

/** The store's delivery rules in words (amounts come from Admin → Settings). */
export function DeliveryRulesList({ rules, className }: { rules: DeliveryRules; className?: string }) {
  return (
    <ul className={cn("space-y-2 text-xs leading-relaxed text-ink-soft", className)}>
      {rules.bankTransferEnabled && (
        <li className="flex items-start gap-2.5">
          <Landmark className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
          <span>{bankRule(rules)}</span>
        </li>
      )}
      <li className="flex items-start gap-2.5">
        <Truck className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
        <span>
          <strong className="text-ink">Cash on Delivery:</strong> {codRule(rules)}
        </span>
      </li>
    </ul>
  );
}

/** Progress towards the minimum order. Renders nothing once it's reached. */
export function MinimumOrderNotice({ evaluation, className }: { evaluation: CartEvaluation | null; className?: string }) {
  if (!evaluation || evaluation.minOrder.missing <= 0) return null;
  const { required, missing } = evaluation.minOrder;
  const pct = Math.min(100, Math.round(((required - missing) / required) * 100));
  return (
    <div role="status" className={cn("rounded-2xl bg-peel-soft p-3.5 text-xs text-ink", className)}>
      <p>
        Minimum order is <strong>{formatPrice(required)}</strong>. Add{" "}
        <strong className="text-peel">{formatPrice(missing)}</strong> more to check out.
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-card" aria-hidden>
        <div className="h-full rounded-full bg-peel transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** For a bag with coloring books: how many are still missing, or the free color box once there are enough. */
export function BooksNotice({ evaluation, className }: { evaluation: CartEvaluation | null; className?: string }) {
  if (!evaluation?.items.some((i) => i.promoGroup === COLORING_GROUP)) return null;
  const issue = tooFewBooks(evaluation);
  return (
    <p role="status" className={cn("rounded-2xl p-3.5 text-xs font-medium text-ink", issue ? "bg-peel-soft" : "bg-sun", className)}>
      {issue?.message ?? <strong>Free {FREE_WITH_BOOKS} with your coloring books.</strong>}
    </p>
  );
}

export const tooFewBooks = (evaluation: CartEvaluation | null | undefined) => evaluation?.issues.find((i) => i.code === "TOO_FEW_BOOKS");

/** Where to pick more coloring books: the page the ones in the bag came from. */
export const moreBooksHref = (evaluation: CartEvaluation | null | undefined) =>
  `/product/${evaluation?.items.find((i) => i.promoGroup === COLORING_GROUP)?.productSlug ?? "coloring-book-pack"}`;

/** A price with the old one crossed out beside it. `was` shows only when it's higher. */
export function PriceWithWas({
  price,
  was,
  wasClassName,
}: {
  price: number | null;
  was?: number | null;
  wasClassName?: string;
}) {
  if (price === null) return null;
  const reduced = was !== null && was !== undefined && was > price;
  return (
    <>
      {reduced && (
        <>
          <span className="sr-only">Old price </span>
          <s className={cn("mr-1.5 font-normal text-ink-mute", wasClassName)}>{formatPrice(was)}</s>
          <span className="sr-only">now </span>
        </>
      )}
      {reduced && price === 0 ? "Free" : formatPrice(price)}
    </>
  );
}
