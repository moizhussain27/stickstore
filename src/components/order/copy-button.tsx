"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

/** Older way to copy, for in-app browsers (Instagram, Facebook) that block the clipboard API. */
function copyWithSelection(value: string) {
  const field = document.createElement("textarea");
  field.value = value;
  field.readOnly = true;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
  }
}

/** Copies one payment detail, so the customer can paste it straight into their payment app. */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    let done = false;
    try {
      await navigator.clipboard.writeText(value);
      done = true;
    } catch {
      done = copyWithSelection(value);
    }
    setCopied(done);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${label} copied` : `Copy ${label}`}
      className="inline-flex min-h-11 min-w-[5.9rem] shrink-0 items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-card px-2.5 font-display text-xs font-bold text-ink transition-colors hover:bg-ink hover:text-card"
    >
      {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
