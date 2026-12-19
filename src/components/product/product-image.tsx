"use client";

import Image, { type ImageProps } from "next/image";
import { useState, type ReactNode } from "react";

/** next/image that shows `fallback`, or the product's name on a plain tile, if the photo is missing or fails to load. */
export function ProductImage({
  src,
  label,
  alt,
  fallback,
  ...props
}: Omit<ImageProps, "src"> & { src: string | null; label: string; fallback?: ReactNode }) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!src || failed === src) {
    if (fallback) return fallback;
    return (
      <span aria-hidden className="absolute inset-0 grid place-items-center bg-paper-deep p-3 text-center">
        <span className="line-clamp-4 font-display text-xs font-extrabold leading-tight text-ink/50 sm:text-sm">{label}</span>
      </span>
    );
  }
  return <Image src={src} alt={alt} onError={() => setFailed(src)} {...props} />;
}
