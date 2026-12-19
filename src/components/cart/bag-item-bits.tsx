import Image from "next/image";
import { posterZoom } from "@/lib/catalog/mockup";
import { cn } from "@/lib/utils";
import type { CartItem } from "./cart-context";

/** Thumbnail: the customer's own design preview if it came from the Studio, else the product photo. */
export function BagThumb({ item, sizes }: { item: CartItem; sizes: string }) {
  const src = item.design?.preview ?? item.imageUrl;
  if (!src) return null;
  return (
    <Image
      src={src}
      alt={item.design ? `Your design for ${item.productName}` : item.productName}
      fill
      sizes={sizes}
      unoptimized={src.startsWith("data:")}
      className={item.design ? "object-contain" : cn("object-cover", posterZoom(src))}
    />
  );
}

/** Short list of the design choices under a bag line. */
export function DesignLines({ item, max = 3, className = "" }: { item: CartItem; max?: number; className?: string }) {
  const lines = item.design?.lines;
  if (!lines?.length) return null;
  const shown = lines.slice(0, max);
  return (
    <div className={`mt-1 space-y-0.5 text-[0.7rem] leading-snug text-ink-mute ${className}`}>
      <p className="font-semibold text-peel">Studio design</p>
      {shown.map((l) => (
        <p key={l} className="line-clamp-1">
          {l}
        </p>
      ))}
      {lines.length > max && <p>+{lines.length - max} more</p>}
      {item.design?.needsArtwork && <p className="font-medium text-ink-soft">Send your photo on WhatsApp after ordering.</p>}
    </div>
  );
}
