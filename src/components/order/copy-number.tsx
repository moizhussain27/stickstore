"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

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

/** The account number as one big tap target: tapping anywhere copies it, ready to paste in a payment app. */
export function CopyNumber({
  value,
  display,
  green,
}: {
  value: string;
  display: string;
  green: boolean;
}) {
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
      className={cn(
        "mt-5 flex w-full items-center justify-between gap-2 rounded-2xl py-3 pl-3.5 pr-2.5 sm:pl-5 text-left transition-[background-color,color,transform] duration-200 active:scale-[0.985]",
        copied
          ? green
            ? "bg-[#00703c] text-card"
            : "bg-ink text-card"
          : green
            ? "bg-[#e3f5ea] hover:bg-[#d3eedd]"
            : "bg-paper hover:bg-paper-deep",
      )}
    >
      <span className="min-w-0">
        <span className="block text-xs" aria-live="polite">
          {copied ? "Number copied" : "Tap to copy number"}
        </span>
        <span className="mt-0.5 block break-all font-display text-[1.2rem] font-extrabold leading-tight tracking-tight tabular-nums sm:text-2xl">
          {display}
        </span>
      </span>
      <span
        aria-hidden
        className={cn(
          "grid size-11 shrink-0 place-items-center rounded-xl transition-colors duration-200",
          copied ? "bg-card" : "text-card",
          green ? (copied ? "text-[#00703c]" : "bg-[#00703c]") : copied ? "text-ink" : "bg-ink",
        )}
      >
        {copied ? <Check className="size-6" strokeWidth={3} /> : <Copy className="size-5" />}
      </span>
    </button>
  );
}
