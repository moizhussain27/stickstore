"use client";

import { FileText, ImagePlus, RefreshCw, Trash2, TriangleAlert } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState, type DragEvent } from "react";
import { ArtworkError, loadArtwork, qualityHint, type LoadedArtwork } from "@/lib/studio/artwork";
import { UPLOAD_ACCEPT, UPLOAD_MAX_BYTES } from "@/lib/studio/config";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  artwork: LoadedArtwork | null;
  onChange: (a: LoadedArtwork | null) => void;
  /** Long edge of the printed area in cm, for the sharpness hint. */
  printLongEdgeCm: number;
  sendLater: boolean;
  onSendLater: (v: boolean) => void;
  optional?: boolean;
};

export function ArtworkDrop({ label, artwork, onChange, printLongEdgeCm, sendLater, onSendLater, optional }: Props) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const accept = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setProgress(0);
    try {
      const loaded = await loadArtwork(file, setProgress);
      onChange(loaded);
      onSendLater(false);
    } catch (e) {
      setError(e instanceof ArtworkError ? e.message : "Something went wrong reading that file. Please try again.");
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    void accept(e.dataTransfer.files?.[0]);
  };

  const quality = artwork?.info.previewable ? qualityHint(artwork.srcW, artwork.srcH, printLongEdgeCm) : null;

  return (
    <div>
      <input id={inputId} ref={inputRef} type="file" accept={UPLOAD_ACCEPT} className="sr-only" onChange={(e) => void accept(e.target.files?.[0])} />

      {artwork ? (
        <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/10 studio-pop">
          <div className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-white/[0.06]">
            {artwork.thumb ? (
              <Image src={artwork.thumb} alt="Your artwork" fill sizes="64px" unoptimized className="object-cover" />
            ) : (
              <FileText className="size-6 text-white/60" aria-hidden />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{artwork.info.name}</p>
            <p className="text-xs text-white/45">
              {(artwork.info.size / 1048576).toFixed(1)} MB
              {artwork.info.previewable ? ` · ${artwork.srcW}×${artwork.srcH}px` : " · PDF (preview not available)"}
            </p>
            {quality && (
              <p className={cn("mt-1 text-xs font-semibold", quality === "great" ? "text-emerald-400" : quality === "ok" ? "text-amber-300" : "text-peel")}>
                {quality === "great" ? "Sharp at this size" : quality === "ok" ? "Good — fine for most walls" : "Low resolution — may print blurry"}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={inputId} className="grid size-9 cursor-pointer place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white" title="Replace">
              <RefreshCw className="size-4" aria-hidden />
              <span className="sr-only">Replace {label.toLowerCase()}</span>
            </label>
            <button type="button" onClick={() => onChange(null)} className="grid size-9 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-peel" title="Remove">
              <Trash2 className="size-4" aria-hidden />
              <span className="sr-only">Remove {label.toLowerCase()}</span>
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          className={cn(
            "group relative flex cursor-pointer flex-col items-center gap-2 overflow-hidden rounded-2xl border border-dashed px-4 py-6 text-center transition-colors",
            drag ? "border-peel bg-peel/10" : "border-white/20 bg-white/[0.03] hover:border-white/40 hover:bg-white/[0.05]",
          )}
        >
          <span className="grid size-11 place-items-center rounded-full bg-peel text-white transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-6">
            <ImagePlus className="size-5" aria-hidden />
          </span>
          <span className="font-display text-sm font-bold text-white">{drag ? "Drop it here" : `Add ${label.toLowerCase()}`}</span>
          <span className="text-xs text-white/45">
            Drag & drop or tap to browse · PNG, JPG, WEBP, SVG, PDF · max {UPLOAD_MAX_BYTES / 1048576} MB
          </span>
          {progress !== null && (
            <span className="absolute inset-x-0 bottom-0 h-1 bg-white/10" role="progressbar" aria-label="Reading file" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
              <span className="block h-full bg-peel transition-[width] duration-150" style={{ width: `${Math.round(progress * 100)}%` }} />
            </span>
          )}
        </label>
      )}

      {error && (
        <p role="alert" className="mt-2 flex items-start gap-2 text-xs text-peel">
          <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      {!artwork && !optional && (
        <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-xs text-white/60">
          <input type="checkbox" checked={sendLater} onChange={(e) => onSendLater(e.target.checked)} className="mt-0.5 size-4 accent-[#e63e26]" />
          <span>I&apos;ll send my photo on WhatsApp after ordering.</span>
        </label>
      )}
      <p className="mt-2 text-[0.7rem] leading-relaxed text-white/35">
        Your file stays on your device for this preview — nothing is uploaded. After ordering, send the original on WhatsApp so we print it at full quality.
      </p>
    </div>
  );
}
