import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** One quiet box of fields; the 1px gaps between cells are the dividing lines. */
export function FieldGroup({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-ink/20 bg-ink/15 sm:grid-cols-2">{children}</div>
  );
}

// text-base (16px): iPhones zoom the whole page in when a field's text is smaller.
const control =
  "block w-full scroll-mb-40 scroll-mt-28 bg-transparent text-base text-ink placeholder:text-ink/35 focus:outline-none";

type Shared = { id: string; label: string; error?: string; /** Spans both columns. */ wide?: boolean };

function Cell({ id, label, error, wide, children }: Shared & { children: ReactNode }) {
  return (
    <div
      className={cn(
        "min-w-0 bg-card px-4 py-3 focus-within:shadow-[inset_0_0_0_2px_var(--color-ink)]",
        wide && "sm:col-span-2",
      )}
    >
      <label htmlFor={id} className="mb-0.5 block text-xs font-medium text-ink-soft">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs font-medium text-peel-deep">
          {error}
        </p>
      )}
    </div>
  );
}

const state = (id: string, error?: string) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

export function TextField({ id, label, error, wide, ...input }: Shared & ComponentProps<"input">) {
  return (
    <Cell id={id} label={label} error={error} wide={wide}>
      <input type="text" {...input} {...state(id, error)} className={control} />
    </Cell>
  );
}

/** One line that grows as the customer types. */
export function TextArea({ id, label, error, wide, ...input }: Shared & ComponentProps<"textarea">) {
  return (
    <Cell id={id} label={label} error={error} wide={wide}>
      <textarea rows={1} {...input} {...state(id, error)} className={cn(control, "max-h-40 resize-none [field-sizing:content]")} />
    </Cell>
  );
}
