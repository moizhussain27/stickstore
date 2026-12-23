"use client";

import { Plus, Trash2 } from "lucide-react";
import { useMemo, useRef, useState, useTransition } from "react";
import { createManualOrder, type ManualOrder } from "@/app/admin/actions/orders";
import type { OrderChoice } from "@/lib/admin/queries";
import { formatPrice } from "@/lib/utils";
import { FormMessage, type FormState } from "./form";
import { adminButton, Card, Field, Input, Select, Textarea } from "./ui";

type Payment = ManualOrder["paymentMethod"];
type Fees = Record<Payment, { fee: number; freeFrom: number | null }>;
/** Numbers stay as typed text until saving, so a box can be emptied and refilled. */
type Line = { key: number; variantId: string | null; name: string; price: string; quantity: string };

const n = (s: string) => (s.trim() === "" ? NaN : Number(s.replace(/,/g, "")));
const or0 = (v: number) => (Number.isFinite(v) ? v : 0);
const RESULTS = 8;

export function NewOrderForm({ choices, fees }: { choices: OrderChoice[]; fees: Fees }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [search, setSearch] = useState("");
  const [payment, setPayment] = useState<Payment>("cod");
  const [discount, setDiscount] = useState("");
  /** null = follow the shop's delivery rules; anything typed wins. */
  const [typedShipping, setTypedShipping] = useState<string | null>(null);
  const [state, setState] = useState<FormState>({});
  const [pending, start] = useTransition();
  const nextKey = useRef(1);

  const found = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return null;
    const hits = choices.filter((c) => {
      const text = `${c.name} ${c.variant ?? ""}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
    return { shown: hits.slice(0, RESULTS), more: Math.max(0, hits.length - RESULTS) };
  }, [choices, search]);

  const subtotal = lines.reduce((s, l) => s + or0(n(l.price)) * or0(n(l.quantity)), 0);
  const off = or0(n(discount));
  const rule = fees[payment];
  const usualShipping = rule.freeFrom !== null && subtotal - off >= rule.freeFrom ? 0 : rule.fee;
  const shipping = typedShipping ?? String(usualShipping);
  const total = subtotal - off + or0(n(shipping));

  const add = (line: Omit<Line, "key" | "quantity">) => {
    setLines((all) => {
      const same = line.variantId ? all.find((l) => l.variantId === line.variantId) : undefined;
      if (same) return all.map((l) => (l === same ? { ...l, quantity: String(or0(n(l.quantity)) + 1) } : l));
      return [...all, { ...line, key: nextKey.current++, quantity: "1" }];
    });
    setSearch("");
  };
  const change = (key: number, patch: Partial<Line>) => setLines((all) => all.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  const save = (fd: FormData) =>
    start(async () => {
      const text = (k: string) => String(fd.get(k) ?? "");
      setState(
        await createManualOrder({
          fullName: text("fullName"),
          phone: text("phone"),
          address: text("address"),
          city: text("city"),
          notes: text("notes"),
          paymentMethod: payment,
          status: text("status") === "confirmed" ? "confirmed" : "pending",
          discount: discount.trim() ? n(discount) : 0,
          shipping: shipping.trim() ? n(shipping) : 0,
          items: lines.map((l) => ({ variantId: l.variantId, name: l.name, price: n(l.price), quantity: n(l.quantity) })),
        }),
      );
    });

  return (
    // onSubmit rather than action: React would clear the boxes after an error.
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(new FormData(e.currentTarget));
      }}
      className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]"
    >
      <div className="space-y-5">
        <Card title="Items">
          <Field label="Find a product" htmlFor="find">
            <Input
              id="find"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              // Enter in the search box must not save a half-filled order.
              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
              placeholder="Type a name, e.g. naruto a4"
              autoComplete="off"
            />
          </Field>
          {found && (
            <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border-2 border-line">
              {found.shown.map((c) => (
                <li key={c.variantId}>
                  <button
                    type="button"
                    onClick={() => add({ variantId: c.variantId, name: c.variant ? `${c.name} (${c.variant})` : c.name, price: c.price === null ? "" : String(c.price) })}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-sm hover:bg-paper-deep"
                  >
                    <span>
                      {c.name}
                      {c.variant && <span className="text-ink-soft"> · {c.variant}</span>}
                    </span>
                    <span className="shrink-0 font-mono text-xs">{formatPrice(c.price) ?? "No price"}</span>
                  </button>
                </li>
              ))}
              {!found.shown.length && <li className="px-3.5 py-2.5 text-sm text-ink-soft">Nothing found. Add it as your own item below.</li>}
              {found.more > 0 && <li className="px-3.5 py-2 text-xs text-ink-mute">{found.more} more. Type a little more to narrow it down.</li>}
            </ul>
          )}
          <button type="button" onClick={() => add({ variantId: null, name: "", price: "" })} className={`${adminButton("outline", "sm")} mt-3`}>
            <Plus className="size-4" aria-hidden /> Add your own item
          </button>

          {lines.length > 0 && (
            <ul className="mt-5 divide-y divide-line border-t-2 border-ink">
              {lines.map((l) => (
                <li key={l.key} className="grid grid-cols-[1fr_5rem_auto] items-end gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_7rem_5rem_auto]">
                  <div className="col-span-3 min-w-0 sm:col-span-1">
                    {l.variantId ? (
                      <p className="py-2 text-sm font-semibold">{l.name}</p>
                    ) : (
                      <Input aria-label="Item name" placeholder="Item name" value={l.name} onChange={(e) => change(l.key, { name: e.target.value })} />
                    )}
                  </div>
                  <Field label="Price each">
                    <Input aria-label={`Price of ${l.name || "item"}`} inputMode="decimal" value={l.price} onChange={(e) => change(l.key, { price: e.target.value })} />
                  </Field>
                  <Field label="Qty">
                    <Input aria-label={`Quantity of ${l.name || "item"}`} inputMode="numeric" value={l.quantity} onChange={(e) => change(l.key, { quantity: e.target.value })} />
                  </Field>
                  <button
                    type="button"
                    aria-label={`Remove ${l.name || "item"}`}
                    onClick={() => setLines((all) => all.filter((x) => x.key !== l.key))}
                    className="grid size-11 place-items-center rounded-xl text-ink-mute hover:bg-paper-deep hover:text-peel"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Customer">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="fullName">
              <Input id="fullName" name="fullName" required maxLength={120} autoComplete="off" />
            </Field>
            <Field label="Phone / WhatsApp" htmlFor="phone">
              <Input id="phone" name="phone" type="tel" required maxLength={24} placeholder="0300 1234567" autoComplete="off" />
            </Field>
            <Field label="Address" htmlFor="address" className="sm:col-span-2">
              <Textarea id="address" name="address" rows={2} required maxLength={400} autoComplete="off" />
            </Field>
            <Field label="City" htmlFor="city">
              <Input id="city" name="city" required maxLength={80} autoComplete="off" />
            </Field>
            <Field label="Note (optional)" htmlFor="notes">
              <Input id="notes" name="notes" maxLength={600} autoComplete="off" />
            </Field>
          </div>
        </Card>
      </div>

      <div>
        <Card title="Payment" className="lg:sticky lg:top-6">
          <div className="space-y-4">
            <Field label="Paid by" htmlFor="payment">
              <Select id="payment" value={payment} onChange={(e) => setPayment(e.target.value as Payment)}>
                <option value="cod">Cash on Delivery</option>
                <option value="bank_transfer">Bank transfer</option>
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Discount" htmlFor="discount">
                <Input id="discount" inputMode="decimal" placeholder="0" value={discount} onChange={(e) => setDiscount(e.target.value)} />
              </Field>
              <Field label="Delivery" htmlFor="shipping">
                <Input id="shipping" inputMode="decimal" value={shipping} onChange={(e) => setTypedShipping(e.target.value)} />
              </Field>
            </div>
            <Field label="Status" htmlFor="status">
              <Select id="status" name="status" defaultValue="confirmed">
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
              </Select>
            </Field>
            <dl className="space-y-1.5 border-t-2 border-ink pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Items</dt>
                <dd className="font-mono">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between font-display text-lg font-black">
                <dt>Total</dt>
                <dd className="font-mono">{formatPrice(total)}</dd>
              </div>
            </dl>
            <button type="submit" disabled={pending || !lines.length} className={`${adminButton("peel")} w-full`}>
              {pending ? "Saving…" : "Save order"}
            </button>
            {!lines.length && <p className="text-xs text-ink-mute">Add at least one item first.</p>}
            <FormMessage state={state} />
          </div>
        </Card>
      </div>
    </form>
  );
}
