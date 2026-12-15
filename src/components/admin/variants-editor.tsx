"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { saveVariants } from "@/app/admin/actions/products";
import type { AdminVariant } from "@/lib/admin/queries";
import { ActionForm, SubmitButton } from "./form";
import { Card, inputClass } from "./ui";

type Row = {
  key: string;
  id: string | null;
  name: string;
  sku: string;
  options: string;
  price: string;
  isActive: boolean;
  trackStock: boolean;
  stock: string;
};

const toRow = (v: AdminVariant): Row => ({
  key: v.id,
  id: v.id,
  name: v.name,
  sku: v.sku ?? "",
  options: Object.entries(v.options)
    .map(([k, val]) => `${k}: ${val}`)
    .join(", "),
  price: v.price === null ? "" : String(v.price),
  isActive: v.isActive,
  trackStock: v.trackStock,
  stock: String(v.stock),
});

let seq = 0;

/** Edit variants, their prices and stock in one place, then save them together. */
export function VariantsEditor({ productId, variants, basePrice }: { productId: string; variants: AdminVariant[]; basePrice: number | null }) {
  const [rows, setRows] = useState<Row[]>(() => variants.map(toRow));
  const set = (i: number, patch: Partial<Row>) => setRows((r) => r.map((row, j) => (j === i ? { ...row, ...patch } : row)));
  const move = (i: number, d: -1 | 1) =>
    setRows((r) => {
      const j = i + d;
      if (j < 0 || j >= r.length) return r;
      const next = [...r];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const payload = JSON.stringify(
    rows.map((r) => ({
      id: r.id,
      name: r.name,
      sku: r.sku || null,
      options: r.options,
      price: r.price.trim() === "" ? null : Number(r.price.replace(/,/g, "")),
      isActive: r.isActive,
      trackStock: r.trackStock,
      stock: Number.parseInt(r.stock || "0", 10) || 0,
    })),
  );

  return (
    <Card
      title="Variants, prices & stock"
      description={
        <>
          Blank price = uses the product price{basePrice !== null ? ` (${basePrice})` : " (not set yet)"}. Untick “Track stock” for
          made-to-order items.
        </>
      }
    >
      <ActionForm action={saveVariants.bind(null, productId)}>
        <input type="hidden" name="variants" value={payload} />
        <ul className="space-y-3" id="variants">
          {rows.map((r, i) => (
            <li key={r.key} className="rounded-xl border-2 border-line bg-paper/50 p-3 md:p-4">
              <div className="grid gap-3 md:grid-cols-12">
                <label className="md:col-span-4">
                  <span className="mb-1 block text-[0.68rem] font-bold uppercase tracking-[0.08em] text-ink-mute">Name</span>
                  <input className={inputClass} value={r.name} onChange={(e) => set(i, { name: e.target.value })} required placeholder="e.g. With chain · Laminated" />
                </label>
                <label className="md:col-span-2">
                  <span className="mb-1 block text-[0.68rem] font-bold uppercase tracking-[0.08em] text-ink-mute">Price</span>
                  <input className={inputClass} inputMode="decimal" value={r.price} onChange={(e) => set(i, { price: e.target.value })} placeholder="Product price" />
                </label>
                <label className="md:col-span-2">
                  <span className="mb-1 block text-[0.68rem] font-bold uppercase tracking-[0.08em] text-ink-mute">SKU</span>
                  <input className={inputClass} value={r.sku} onChange={(e) => set(i, { sku: e.target.value })} placeholder="Optional" />
                </label>
                <label className="md:col-span-4">
                  <span className="mb-1 block text-[0.68rem] font-bold uppercase tracking-[0.08em] text-ink-mute">Options (for pickers)</span>
                  <input className={inputClass} value={r.options} onChange={(e) => set(i, { options: e.target.value })} placeholder="Chain: With chain, Finish: Laminated" />
                </label>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="size-4 accent-peel" checked={r.isActive} onChange={(e) => set(i, { isActive: e.target.checked })} />
                  Available
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="size-4 accent-peel" checked={r.trackStock} onChange={(e) => set(i, { trackStock: e.target.checked })} />
                  Track stock
                </label>
                {r.trackStock && (
                  <label className="flex items-center gap-2">
                    In stock
                    <input
                      className={`${inputClass} w-24 py-1.5`}
                      type="number"
                      min={0}
                      value={r.stock}
                      onChange={(e) => set(i, { stock: e.target.value })}
                    />
                  </label>
                )}
                <span className="ml-auto flex items-center gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-full p-2 hover:bg-paper-deep disabled:opacity-30" aria-label="Move up">
                    <ArrowUp className="size-4" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="rounded-full p-2 hover:bg-paper-deep disabled:opacity-30" aria-label="Move down">
                    <ArrowDown className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}
                    disabled={rows.length === 1}
                    className="rounded-full p-2 text-peel hover:bg-peel-soft disabled:opacity-30"
                    aria-label={`Remove variant ${r.name}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </span>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() =>
              setRows((r) => [
                ...r,
                { key: `new-${++seq}`, id: null, name: "", sku: "", options: "", price: "", isActive: true, trackStock: false, stock: "0" },
              ])
            }
            className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-dashed border-ink px-5 text-sm font-bold hover:bg-paper-deep"
          >
            <Plus className="size-4" aria-hidden /> Add variant
          </button>
          <SubmitButton variant="peel" pendingLabel="Saving…">
            Save variants
          </SubmitButton>
        </div>
      </ActionForm>
    </Card>
  );
}
