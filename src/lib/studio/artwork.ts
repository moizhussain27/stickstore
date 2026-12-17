/**
 * Reads a customer's artwork file in the browser for the live preview.
 * Nothing is uploaded: the customer sends the original on WhatsApp after ordering,
 * exactly as the store works today.
 */
import { UPLOAD_MAX_BYTES } from "./config";
import type { ArtworkInfo } from "./design";

export type LoadedArtwork = {
  info: ArtworkInfo;
  /** Decoded, size-capped image for drawing; null for PDFs. */
  image: CanvasImageSource | null;
  width: number;
  height: number;
  /** Small data URL for the thumbnail in the panel. */
  thumb: string | null;
  /** Original pixel size (before capping), for the print-quality hint. */
  srcW: number;
  srcH: number;
};

const RASTER = new Set(["image/png", "image/jpeg", "image/webp"]);
const EXT: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml", pdf: "application/pdf" };
/** Preview-only copy (the original is sent on WhatsApp), so keep it a little above the preview canvas size. */
const MAX_EDGE = 1600;

export class ArtworkError extends Error {}

function detectType(file: File): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const byExt = EXT[ext];
  if (file.type && Object.values(EXT).includes(file.type)) return file.type;
  return byExt ?? null;
}

function readWithProgress(file: File, onProgress: (p: number) => void): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    r.onerror = () => reject(new ArtworkError("We couldn't read that file. Please try another one."));
    r.onload = () => resolve(r.result as ArrayBuffer);
    r.readAsArrayBuffer(file);
  });
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new ArtworkError("That image looks damaged or isn't supported. Try a PNG or JPG."));
    img.src = url;
  });
}

/** Reject SVGs that carry scripts, embedded HTML or external references. */
function assertSafeSvg(text: string) {
  const t = text.toLowerCase();
  if (!t.includes("<svg")) throw new ArtworkError("That SVG file isn't valid.");
  if (/<script|<foreignobject|\son[a-z]+\s*=|javascript:|<iframe|<!entity/.test(t)) {
    throw new ArtworkError("This SVG contains scripts or embedded content, so we can't use it. Export it as PNG instead.");
  }
  if (/(?:xlink:)?href\s*=\s*["']\s*(?:https?:|\/\/)/.test(t)) {
    throw new ArtworkError("This SVG links to outside files. Export it as PNG instead.");
  }
}

function capSize(img: CanvasImageSource, w: number, h: number) {
  const scale = Math.min(1, MAX_EDGE / Math.max(w, h));
  const cw = Math.max(1, Math.round(w * scale));
  const ch = Math.max(1, Math.round(h * scale));
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  c.getContext("2d")!.drawImage(img, 0, 0, cw, ch);
  const t = document.createElement("canvas");
  const ts = 160 / Math.max(cw, ch);
  t.width = Math.round(cw * ts);
  t.height = Math.round(ch * ts);
  t.getContext("2d")!.drawImage(c, 0, 0, t.width, t.height);
  return { image: c, width: cw, height: ch, thumb: t.toDataURL("image/jpeg", 0.8) };
}

export async function loadArtwork(file: File, onProgress: (p: number) => void): Promise<LoadedArtwork> {
  const type = detectType(file);
  if (!type) throw new ArtworkError("Please use PNG, JPG, WEBP, SVG or PDF.");
  if (file.size > UPLOAD_MAX_BYTES) throw new ArtworkError(`That file is ${(file.size / 1048576).toFixed(1)} MB. The limit is ${UPLOAD_MAX_BYTES / 1048576} MB.`);
  if (file.size === 0) throw new ArtworkError("That file is empty.");

  const buffer = await readWithProgress(file, (p) => onProgress(p * 0.8));
  const info: ArtworkInfo = { name: file.name.slice(0, 80), type, size: file.size, previewable: type !== "application/pdf" };

  if (type === "application/pdf") {
    const head = new TextDecoder().decode(buffer.slice(0, 5));
    if (head !== "%PDF-") throw new ArtworkError("That PDF file isn't valid.");
    onProgress(1);
    return { info, image: null, width: 0, height: 0, thumb: null, srcW: 0, srcH: 0 };
  }

  let url: string;
  if (type === "image/svg+xml") {
    assertSafeSvg(new TextDecoder().decode(buffer));
    url = URL.createObjectURL(new Blob([buffer], { type }));
  } else if (RASTER.has(type)) {
    url = URL.createObjectURL(new Blob([buffer], { type }));
  } else {
    throw new ArtworkError("Please use PNG, JPG, WEBP, SVG or PDF.");
  }

  try {
    const img = await loadImage(url);
    const w = img.naturalWidth || 1200;
    const h = img.naturalHeight || 1200;
    if (w < 2 || h < 2) throw new ArtworkError("That image is too small.");
    const capped = capSize(img, w, h);
    onProgress(1);
    return { info, ...capped, srcW: w, srcH: h };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Print-quality hint: pixels across the long edge of the printed face. */
export function qualityHint(width: number, height: number, longEdgeCm: number): "great" | "ok" | "low" {
  const dpi = Math.max(width, height) / (longEdgeCm / 2.54);
  return dpi >= 200 ? "great" : dpi >= 110 ? "ok" : "low";
}
