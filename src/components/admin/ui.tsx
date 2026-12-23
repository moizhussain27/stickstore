import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Presentational building blocks for the admin (server-safe, no client JS). */

export function PageHeader({
  title,
  eyebrow,
  description,
  actions,
}: {
  title: string;
  eyebrow?: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="label mb-2 text-peel">{eyebrow}</p>}
        <h1 className="text-[clamp(1.8rem,3.4vw,2.6rem)] font-black tracking-[-0.04em]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ className, children, title, description, actions }: {
  className?: string;
  children: ReactNode;
  title?: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className={cn("rounded-2xl border-2 border-ink bg-card p-5 md:p-6", className)}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-display text-lg font-extrabold tracking-tight">{title}</h2>}
            {description && <p className="mt-1 text-sm text-ink-soft">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint, tone = "default" }: { label: string; value: ReactNode; hint?: ReactNode; tone?: "default" | "peel" | "ink" }) {
  return (
    <div
      className={cn(
        "rounded-2xl border-2 border-ink p-5",
        tone === "peel" && "bg-peel text-card",
        tone === "ink" && "bg-ink text-card",
        tone === "default" && "bg-card",
      )}
    >
      <p className={cn("label", tone === "default" ? "text-ink-mute" : "text-card/75")}>{label}</p>
      <p className="mt-2 font-display text-3xl font-black tracking-[-0.04em] md:text-[2.1rem]">{value}</p>
      {hint && <p className={cn("mt-1 text-xs", tone === "default" ? "text-ink-soft" : "text-card/80")}>{hint}</p>}
    </div>
  );
}

export const statusTone: Record<string, string> = {
  pending: "bg-sun/30 text-ink border-sun",
  confirmed: "bg-[#dbe7ff] text-[#1c3d8f] border-[#9db6f0]",
  processing: "bg-[#efe3ff] text-[#5a2a9c] border-[#c9a8f2]",
  shipped: "bg-[#dff3f4] text-[#155e63] border-[#94d2d5]",
  delivered: "bg-[#ddf3e5] text-leaf border-[#93d3aa]",
  cancelled: "bg-paper-deep text-ink-mute border-line line-through",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize", statusTone[status] ?? "border-line bg-paper")}>
      {status}
    </span>
  );
}

export function Pill({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "peel" | "ink" | "warn" | "muted" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[0.68rem] font-bold uppercase tracking-wide",
        tone === "default" && "bg-paper-deep text-ink",
        tone === "peel" && "bg-peel text-card",
        tone === "ink" && "bg-ink text-card",
        tone === "warn" && "bg-sun/40 text-ink",
        tone === "muted" && "bg-paper-deep text-ink-mute",
      )}
    >
      {children}
    </span>
  );
}

export const inputClass =
  "block w-full rounded-xl border-2 border-line bg-card px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-mute/70 focus:border-ink disabled:opacity-60";

export function Field({ label, hint, children, className, htmlFor }: { label: string; hint?: ReactNode; children: ReactNode; className?: string; htmlFor?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-xs font-bold uppercase tracking-[0.08em] text-ink-soft">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs leading-relaxed text-ink-mute">{hint}</p>}
    </div>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={cn(inputClass, props.className)} />;
}
export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea rows={3} {...props} className={cn(inputClass, "resize-y", props.className)} />;
}
export function Select(props: ComponentProps<"select">) {
  return <select {...props} className={cn(inputClass, "pr-8", props.className)} />;
}

export function Checkbox({ label, hint, ...props }: ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm">
      <input type="checkbox" {...props} className="mt-0.5 size-4 shrink-0 accent-peel" />
      <span>
        <span className="font-semibold">{label}</span>
        {hint && <span className="block text-xs text-ink-mute">{hint}</span>}
      </span>
    </label>
  );
}

export function LinkButton({ href, children, variant = "ink", className }: { href: string; children: ReactNode; variant?: "ink" | "peel" | "outline"; className?: string }) {
  return (
    <Link href={href} className={cn(adminButton(variant), className)}>
      {children}
    </Link>
  );
}

export function adminButton(variant: "ink" | "peel" | "outline" | "danger" | "ghost" = "ink", size: "sm" | "md" = "md") {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full border-2 font-display font-bold tracking-tight transition-colors disabled:pointer-events-none disabled:opacity-50",
    size === "md" ? "h-11 px-5 text-sm" : "h-9 px-3.5 text-xs",
    variant === "ink" && "border-ink bg-ink text-card hover:bg-ink/85",
    variant === "peel" && "border-ink bg-peel text-card hover:bg-peel-deep",
    variant === "outline" && "border-ink bg-card text-ink hover:bg-ink hover:text-card",
    variant === "danger" && "border-peel bg-card text-peel hover:bg-peel hover:text-card",
    variant === "ghost" && "border-transparent text-ink-soft hover:bg-paper-deep hover:text-ink",
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-line bg-card/60 px-6 py-12 text-center">
      <p className="font-display text-lg font-extrabold">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-ink-soft">{children}</div>}
    </div>
  );
}

export function Notice({ tone = "warn", children }: { tone?: "warn" | "info" | "error"; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl border-2 px-4 py-3 text-sm leading-relaxed",
        tone === "warn" && "border-sun bg-sun/15",
        tone === "info" && "border-line bg-card",
        tone === "error" && "border-peel bg-peel-soft text-peel-deep",
      )}
    >
      {children}
    </div>
  );
}
