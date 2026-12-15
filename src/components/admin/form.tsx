"use client";

import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";
import { adminButton } from "./ui";

export type FormState = { ok?: boolean; message?: string; error?: string; at?: number };
type Action = (state: FormState, formData: FormData) => Promise<FormState>;

/**
 * Form bound to a server action via useActionState. Shows the action's success or
 * error message, optionally asks for confirmation, and can reset itself on success.
 */
export function ActionForm({
  action,
  children,
  className,
  confirm,
  resetOnSuccess,
  showMessage = true,
  id,
}: {
  action: Action;
  children: ReactNode;
  className?: string;
  confirm?: string;
  resetOnSuccess?: boolean;
  showMessage?: boolean;
  id?: string;
}) {
  const [state, formAction] = useActionState(action, {} as FormState);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={ref}
      id={id}
      action={formAction}
      className={className}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {children}
      {showMessage && <FormMessage state={state} />}
    </form>
  );
}

export function FormMessage({ state }: { state: FormState }) {
  if (state.error)
    return (
      <p role="alert" className="mt-3 flex items-start gap-2 text-sm font-medium text-peel-deep">
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {state.error}
      </p>
    );
  if (state.ok && state.message)
    return (
      <p role="status" key={state.at} className="mt-3 flex items-center gap-2 text-sm font-medium text-leaf">
        <CheckCircle2 className="size-4 shrink-0" aria-hidden /> {state.message}
      </p>
    );
  return null;
}

export function SubmitButton({
  children,
  variant = "ink",
  size = "md",
  className,
  pendingLabel,
  name,
  value,
}: {
  children: ReactNode;
  variant?: "ink" | "peel" | "outline" | "danger" | "ghost";
  size?: "sm" | "md";
  className?: string;
  pendingLabel?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name={name} value={value} disabled={pending} className={cn(adminButton(variant, size), className)}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
