"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Numbered step section. Collapsible on small screens, always open from lg up. */
export function StepSection({ n, title, aside, children, defaultOpen = true }: { n: string; title: string; aside?: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <section className="border-t border-white/10 py-5 first:border-t-0 first:pt-1" data-studio-step>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="group flex flex-1 items-center gap-3 text-left lg:pointer-events-none"
        >
          <span className="font-mono text-[0.7rem] text-peel">{n}</span>
          <span className="font-display text-[0.8rem] font-extrabold uppercase tracking-[0.14em] text-white">{title}</span>
          <ChevronDown className={cn("ml-auto size-4 text-white/50 transition-transform lg:hidden", open && "rotate-180")} aria-hidden />
        </button>
        {aside}
      </div>
      <div id={id} className={cn("mt-4 space-y-4", !open && "hidden lg:block")}>
        {children}
      </div>
    </section>
  );
}

export function FieldLabel({ children, htmlFor, hint }: { children: ReactNode; htmlFor?: string; hint?: ReactNode }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-white/55">
        {children}
      </label>
      {hint && <span className="text-[0.7rem] text-white/40">{hint}</span>}
    </div>
  );
}

/** Radio group rendered as a segmented control. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  size = "md",
}: {
  label: string;
  value: T;
  options: { value: T; label: ReactNode; sub?: ReactNode; disabled?: boolean }[];
  onChange: (v: T) => void;
  size?: "sm" | "md";
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="sr-only">{label}</legend>
      <div className="flex flex-wrap gap-1 rounded-xl bg-white/[0.04] p-1 ring-1 ring-white/10">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <label
              key={o.value}
              className={cn(
                "relative flex flex-1 cursor-pointer select-none flex-col items-center justify-center rounded-lg px-3 text-center transition-[background-color,color,box-shadow] duration-200",
                size === "sm" ? "min-h-9 py-1.5 text-xs" : "min-h-11 py-2 text-[0.8rem]",
                active ? "bg-white text-ink shadow-[0_6px_20px_-8px_rgba(230,62,38,0.65)]" : "text-white/70 hover:bg-white/[0.06] hover:text-white",
                o.disabled && "pointer-events-none opacity-40",
                "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-peel",
              )}
            >
              <input type="radio" name={name} value={o.value} checked={active} disabled={o.disabled} onChange={() => onChange(o.value)} className="sr-only" />
              <span className="font-display font-bold">{o.label}</span>
              {o.sub && <span className={cn("mt-0.5 text-[0.65rem]", active ? "text-ink/60" : "text-white/45")}>{o.sub}</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Colour swatches (radio group). */
export function SwatchPicker({ label, value, options, onChange }: { label: string; value: string; options: { id: string; label: string; swatch: string }[]; onChange: (id: string) => void }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-white/55">
        {label} <span className="ml-1 normal-case tracking-normal text-white/40">{options.find((o) => o.id === value)?.label}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = o.id === value;
          return (
            <label key={o.id} title={o.label} className="relative cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-peel rounded-full">
              <input type="radio" name={name} checked={active} onChange={() => onChange(o.id)} className="sr-only" aria-label={o.label} />
              <span
                className={cn(
                  "block size-9 rounded-full ring-1 ring-white/20 transition-transform duration-200",
                  active ? "scale-100 ring-2 ring-white ring-offset-2 ring-offset-[#121214]" : "hover:scale-105",
                )}
                style={{ background: o.swatch }}
              />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Slider({ label, value, min, max, step, onChange, format }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <FieldLabel htmlFor={id} hint={format ? format(value) : value}>
        {label}
      </FieldLabel>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-range w-full"
        style={{ ["--pct" as string]: `${pct}%` }}
      />
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  max,
  placeholder,
  multiline,
  dir,
  fontFamily,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  max: number;
  placeholder?: string;
  multiline?: boolean;
  dir?: "rtl" | "ltr" | "auto";
  fontFamily?: string;
}) {
  const id = useId();
  const cls =
    "w-full rounded-xl border-0 bg-white/[0.05] px-3.5 py-3 text-[0.95rem] text-white placeholder:text-white/30 ring-1 ring-white/10 transition focus:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-peel";
  return (
    <div>
      <FieldLabel htmlFor={id} hint={`${value.length}/${max}`}>
        {label}
      </FieldLabel>
      {multiline ? (
        <textarea id={id} value={value} maxLength={max} rows={3} dir={dir} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cn(cls, "resize-none")} style={{ fontFamily }} />
      ) : (
        <input id={id} value={value} maxLength={max} dir={dir} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={cls} style={{ fontFamily }} />
      )}
    </div>
  );
}
