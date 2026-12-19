"use client";

import { Ruler, X } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";

/** "Size chart" button that opens the chart full size in a native dialog. */
export function SizeChart() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="group flex w-full items-center gap-4 rounded-2xl border-2 border-ink bg-card p-2.5 pr-5 text-left transition-shadow hover:shadow-sticker-sm sm:w-auto"
      >
        <span className="relative h-16 w-[3.2rem] shrink-0 overflow-hidden rounded-lg bg-paper-deep">
          <Image src="/images/size-chart.webp" alt="" fill sizes="52px" className="object-cover" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 font-display text-base font-black">
            <Ruler className="size-4 text-peel" aria-hidden />
            Size chart
          </span>
          <span className="mt-0.5 block text-sm text-ink-soft">See the real sizes</span>
        </span>
        <span aria-hidden className="font-display text-sm font-bold text-peel underline underline-offset-4">
          Open
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Size chart"
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 backdrop:bg-ink/60 backdrop:backdrop-blur-sm"
      >
        <div className="relative w-[min(94vw,calc(88dvh*0.8),44rem)]">
          <Image
            src="/images/size-chart.webp"
            alt="Size chart. A4: 21 by 29.7 cm. A5: 14.8 by 21 cm. PVC card: 8.6 by 5.4 cm. Keychain: 5.4 by 8.6 cm."
            width={1200}
            height={1500}
            sizes="(min-width: 768px) 44rem, 94vw"
            className="h-auto w-full rounded-3xl"
          />
          <button
            type="button"
            onClick={close}
            aria-label="Close size chart"
            className="absolute -right-1 -top-4 grid size-11 place-items-center rounded-full border-2 border-ink bg-card text-ink shadow-sticker-sm sm:-right-4"
          >
            <X className="size-5" strokeWidth={2.5} />
          </button>
        </div>
      </dialog>
    </>
  );
}
