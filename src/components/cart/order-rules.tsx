import { CalendarClock, Check, Landmark, Truck } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { FREE_BOX_NOTE, FREE_WITH_BOOKS } from "@/lib/catalog/coloring-books";
import { BOOK_SET, BOOK_SET_PRICE, COLORING_GROUP, SLIP_GROUP, SLIP_SET, SLIP_SET_PRICE, type CartEvaluation } from "@/lib/promotions/engine";
import { cn, formatPrice } from "@/lib/utils";

export type DeliveryRules = Pick<
  CartEvaluation["delivery"],
  "fee" | "bankFee" | "codFreeFrom" | "bankTransferFreeFrom" | "bankTransferEnabled" | "codAdvance"
>;

const feeRule = (fee: number, freeFrom: number | null) =>
  fee === 0
    ? "Free delivery."
    : `${formatPrice(fee)} delivery.${freeFrom !== null ? ` Free on orders of ${formatPrice(freeFrom)} or more.` : ""}`;

export const codRule = ({ fee, codFreeFrom }: DeliveryRules) => feeRule(fee, codFreeFrom);

export const bankRule = ({ bankFee, bankTransferFreeFrom }: DeliveryRules) => feeRule(bankFee, bankTransferFreeFrom);

/** The store's delivery rules in words (amounts come from Admin → Settings). */
export function DeliveryRulesList({ rules, className }: { rules: DeliveryRules; className?: string }) {
  return (
    <ul className={cn("space-y-2 text-xs leading-relaxed text-ink-soft", className)}>
      <li className="flex items-start gap-2.5">
        <CalendarClock className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
        <span>
          Delivered across Pakistan in <strong className="text-ink">{siteConfig.deliveryTime}</strong>.
        </span>
      </li>
      {rules.bankTransferEnabled && (
        <li className="flex items-start gap-2.5">
          <Landmark className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
          <span>
            <strong className="text-ink">Bank transfer:</strong> {bankRule(rules)}
          </span>
        </li>
      )}
      <li className="flex items-start gap-2.5">
        <Truck className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
        <span>
          <strong className="text-ink">Cash on Delivery:</strong> {codRule(rules)}
          {rules.codAdvance > 0 && ` ${formatPrice(rules.codAdvance)} of your total is paid in advance, the rest in cash to the rider.`}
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

/** Once the minimum order is reached: how far the bag is from free delivery, per way to pay. */
export function FreeDeliveryProgress({ evaluation, className }: { evaluation: CartEvaluation | null; className?: string }) {
  if (!evaluation || evaluation.hasUnpricedItems || evaluation.items.length === 0 || evaluation.minOrder.missing > 0) return null;
  const { fee, bankFee, codFreeFrom, bankTransferFreeFrom, bankTransferEnabled } = evaluation.delivery;
  if (fee === 0 && bankFee === 0) return null;
  const subtotal = evaluation.totals.payableSubtotal;
  const goals = [
    { from: bankTransferEnabled && bankTransferFreeFrom !== codFreeFrom ? bankTransferFreeFrom : null, label: "Bank transfer", pay: "bank transfer" },
    { from: codFreeFrom, label: "Cash on Delivery", pay: "Cash on Delivery" },
  ]
    .flatMap((g) => (g.from !== null && g.from > 0 ? [{ ...g, from: g.from, done: subtotal >= g.from }] : []))
    .sort((a, b) => a.from - b.from);
  if (goals.length === 0) return null;
  const top = goals[goals.length - 1].from;
  const next = goals.find((g) => !g.done);
  const won = goals.find((g) => g.done);
  return (
    <div role="status" className={cn("rounded-2xl bg-leaf/15 p-3.5 text-xs text-ink", className)}>
      <p>
        {!next ? (
          <strong>You have free delivery.</strong>
        ) : won ? (
          <>
            <strong>Free delivery with {won.pay}.</strong> Add <strong>{formatPrice(next.from - subtotal)}</strong> more to get it
            with {next.pay} too.
          </>
        ) : (
          <>
            Add <strong>{formatPrice(next.from - subtotal)}</strong> more for <strong>free delivery</strong>
            {goals.length > 1 && <> with {next.pay}</>}.
          </>
        )}
      </p>
      <div className="relative mt-2.5 h-2 rounded-full bg-card" aria-hidden>
        <div
          className="h-full rounded-full bg-leaf transition-[width] duration-300"
          style={{ width: `${Math.min(100, (subtotal / top) * 100)}%` }}
        />
        {goals.map((g) => (
          <span
            key={g.label}
            className={cn(
              "absolute top-1/2 grid size-5 -translate-x-full -translate-y-1/2 place-items-center rounded-full border-2 border-leaf",
              g.done ? "bg-leaf text-card" : "bg-card",
            )}
            style={{ left: `${(g.from / top) * 100}%` }}
          >
            {g.done && <Check className="size-3" strokeWidth={4} />}
          </span>
        ))}
      </div>
      <ul className="mt-2.5 flex text-right leading-tight">
        {goals.map((g, i) => (
          <li key={g.label} style={{ width: `${((g.from - (goals[i - 1]?.from ?? 0)) / top) * 100}%` }}>
            <strong className="block">{formatPrice(g.from)}</strong>
            {g.label}
            {g.done && <span className="sr-only">, reached</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** For a bag with coloring books: how many more bring the free color box, or that it's included. */
export function BooksNotice({ evaluation, onNavigate, className }: { evaluation: CartEvaluation | null; onNavigate?: () => void; className?: string }) {
  const books = evaluation?.items.filter((i) => i.promoGroup === COLORING_GROUP) ?? [];
  if (books.length === 0) return null;
  const more = BOOK_SET - books.reduce((n, b) => n + b.totalQuantity, 0);
  const cheaper = books.some((b) => (b.unitPrice ?? 0) > BOOK_SET_PRICE);
  return (
    <p role="status" className={cn("rounded-2xl bg-sun p-3.5 text-xs font-medium text-ink", className)}>
      {more <= 0 ? (
        <>
          <strong>Free {FREE_WITH_BOOKS} with your coloring books.</strong> {FREE_BOX_NOTE}
        </>
      ) : (
        <>
          Add {more} more coloring {more === 1 ? "book" : "books"} and get a <strong>free {FREE_WITH_BOOKS}</strong>
          {cheaper && <>, with every book at {formatPrice(BOOK_SET_PRICE)}</>}. {FREE_BOX_NOTE}{" "}
          <Link href={`/product/${books[0].productSlug}`} onClick={onNavigate} className="font-bold underline underline-offset-2">
            Pick more books
          </Link>
        </>
      )}
    </p>
  );
}

/** For a bag with name slips: how many more sheets bring the price of a set, or that it's reached. */
export function SlipsNotice({ evaluation, onNavigate, className }: { evaluation: CartEvaluation | null; onNavigate?: () => void; className?: string }) {
  const sheets = (evaluation?.items ?? []).filter((i) => i.promoGroup === SLIP_GROUP).reduce((n, i) => n + i.totalQuantity, 0);
  if (sheets === 0) return null;
  const more = SLIP_SET - sheets;
  return (
    <p role="status" className={cn("rounded-2xl bg-sun p-3.5 text-xs font-medium text-ink", className)}>
      {more <= 0 ? (
        <strong>Name slip sheets are {formatPrice(SLIP_SET_PRICE)} each in this order.</strong>
      ) : (
        <>
          Add {more} more name slip {more === 1 ? "sheet" : "sheets"}, any design, and get{" "}
          <strong>
            {SLIP_SET} for {formatPrice(SLIP_SET * SLIP_SET_PRICE)}
          </strong>
          .{" "}
          <Link href="/category/name-slips" onClick={onNavigate} className="font-bold underline underline-offset-2">
            Pick more sheets
          </Link>
        </>
      )}
    </p>
  );
}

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
