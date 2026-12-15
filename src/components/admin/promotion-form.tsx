"use client";

import { useState } from "react";
import { deletePromotion, savePromotion, setPromotionActive } from "@/app/admin/actions/promotions";
import type { AdminPromotion } from "@/lib/admin/queries";
import { ActionForm, SubmitButton } from "./form";
import { Checkbox, Field, Input, Textarea } from "./ui";

export type PromoProductOption = { id: string; name: string; categoryName: string; promoGroup: string | null; isActive: boolean };

/** ISO → value for <input type="datetime-local"> in the admin's own timezone. */
function toLocal(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const toIso = (local: string) => (local ? new Date(local).toISOString() : "");

export function PromotionForm({ promotion, products }: { promotion?: AdminPromotion; products: PromoProductOption[] }) {
  const k = promotion?.id ?? "new";
  const [starts, setStarts] = useState(toLocal(promotion?.startsAt ?? null));
  const [ends, setEnds] = useState(toLocal(promotion?.endsAt ?? null));
  const selected = new Set(promotion?.productIds ?? []);
  const byCategory = products.reduce<Record<string, PromoProductOption[]>>((acc, p) => {
    (acc[p.categoryName] ??= []).push(p);
    return acc;
  }, {});

  return (
    <>
      <ActionForm action={savePromotion} resetOnSuccess={!promotion}>
        {promotion && <input type="hidden" name="id" value={promotion.id} />}
        <input type="hidden" name="starts_at" value={toIso(starts)} />
        <input type="hidden" name="ends_at" value={toIso(ends)} />

        <div className="grid gap-4 md:grid-cols-4">
          <Field label="Offer name" htmlFor={`pn-${k}`} className="md:col-span-2">
            <Input id={`pn-${k}`} name="name" required maxLength={120} defaultValue={promotion?.name} placeholder="Buy 1 Get 1 Free" />
          </Field>
          <Field label="Buy" htmlFor={`pb-${k}`}>
            <Input id={`pb-${k}`} name="buy_quantity" type="number" min={1} required defaultValue={promotion?.buyQuantity ?? 1} />
          </Field>
          <Field label="Get free" htmlFor={`pf-${k}`}>
            <Input id={`pf-${k}`} name="free_quantity" type="number" min={1} required defaultValue={promotion?.freeQuantity ?? 1} />
          </Field>
          <Field label="Description (optional)" htmlFor={`pd-${k}`} className="md:col-span-4">
            <Textarea id={`pd-${k}`} name="description" rows={2} maxLength={600} defaultValue={promotion?.description ?? ""} />
          </Field>
          <Field label="Starts (optional)" htmlFor={`ps-${k}`}>
            <Input id={`ps-${k}`} type="datetime-local" value={starts} onChange={(e) => setStarts(e.target.value)} />
          </Field>
          <Field label="Ends (optional)" htmlFor={`pe-${k}`}>
            <Input id={`pe-${k}`} type="datetime-local" value={ends} onChange={(e) => setEnds(e.target.value)} />
          </Field>
          <Field label="Sort order" htmlFor={`po-${k}`}>
            <Input id={`po-${k}`} name="sort_order" type="number" defaultValue={promotion?.sortOrder ?? 0} />
          </Field>
          <div className="flex items-end pb-2">
            <Checkbox name="is_active" label="Live" defaultChecked={promotion?.isActive ?? true} />
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="text-xs font-bold uppercase tracking-[0.08em] text-ink-soft">Eligible products</legend>
          <p className="mt-1 text-xs text-ink-mute">
            Free items always match the product&apos;s offer group. Products without an offer group can&apos;t take part — set one on the product first.
          </p>
          <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Object.entries(byCategory).map(([cat, items]) => (
              <div key={cat} className="rounded-xl border-2 border-line bg-paper/50 p-3">
                <p className="label mb-2 text-ink-mute">{cat}</p>
                <ul className="space-y-1.5">
                  {items.map((p) => (
                    <li key={p.id}>
                      <label className={`flex items-start gap-2 text-sm ${p.promoGroup ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}>
                        <input
                          type="checkbox"
                          name="product_ids"
                          value={p.id}
                          defaultChecked={selected.has(p.id)}
                          disabled={!p.promoGroup}
                          className="mt-0.5 size-4 accent-peel"
                        />
                        <span>
                          {p.name}
                          {!p.isActive && <span className="text-ink-mute"> (hidden)</span>}
                          <span className="block font-mono text-[0.68rem] text-ink-mute">{p.promoGroup ?? "no offer group"}</span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </fieldset>

        <div className="mt-5">
          <SubmitButton variant={promotion ? "ink" : "peel"} pendingLabel="Saving…">
            {promotion ? "Save offer" : "Create offer"}
          </SubmitButton>
        </div>
      </ActionForm>

      {promotion && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <ActionForm action={setPromotionActive.bind(null, promotion.id, !promotion.isActive)}>
            <SubmitButton variant="outline" size="sm">
              {promotion.isActive ? "Pause offer" : "Make live"}
            </SubmitButton>
          </ActionForm>
          <ActionForm action={deletePromotion.bind(null, promotion.id)} confirm={`Delete the “${promotion.name}” offer?`}>
            <SubmitButton variant="danger" size="sm">
              Delete
            </SubmitButton>
          </ActionForm>
        </div>
      )}
    </>
  );
}
