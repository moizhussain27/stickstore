import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Official STICKSTORE brand assets with exact natural dimensions so proportions
 * are always preserved and never stretched, cropped, or recolored.
 */
const BRAND_ASSETS = {
  horizontal: {
    light: { src: "/brand/01_horizontal/stickstore_horizontal_light_transparent.png", w: 2882, h: 756 },
    dark: { src: "/brand/01_horizontal/stickstore_horizontal_dark_transparent.png", w: 2882, h: 756 },
  },
  stacked: {
    light: { src: "/brand/02_stacked/stickstore_stacked_light_transparent.png", w: 1635, h: 1167 },
    dark: { src: "/brand/02_stacked/stickstore_stacked_dark_transparent.png", w: 1635, h: 1167 },
  },
  icon: {
    light: { src: "/brand/03_icons/stickstore_icon_color_transparent.png", w: 1024, h: 1024 },
    dark: { src: "/brand/03_icons/stickstore_icon_dark_transparent.png", w: 1024, h: 1024 },
  },
  wordmark: {
    light: { src: "/brand/04_wordmark/stickstore_wordmark_black_transparent.png", w: 2125, h: 362 },
    dark: { src: "/brand/04_wordmark/stickstore_wordmark_white_transparent.png", w: 2123, h: 362 },
  },
} as const;

export type BrandVariant = keyof typeof BRAND_ASSETS;
export type BrandTone = "light" | "dark";

export function BrandMark({
  variant,
  tone = "light",
  className,
  priority = false,
  alt = "STICKSTORE",
  sizes,
}: {
  variant: BrandVariant;
  /** "light" = for light backgrounds (dark ink logo). "dark" = for dark backgrounds (white ink logo). */
  tone?: BrandTone;
  className?: string;
  priority?: boolean;
  alt?: string;
  sizes?: string;
}) {
  const asset = BRAND_ASSETS[variant][tone];
  const defaultSizes =
    variant === "icon" ? "96px" : variant === "wordmark" ? "(min-width: 1024px) 1280px, 95vw" : "320px";
  return (
    <Image
      src={asset.src}
      alt={alt}
      width={asset.w}
      height={asset.h}
      sizes={sizes ?? defaultSizes}
      priority={priority}
      className={cn("block select-none object-contain", className)}
    />
  );
}

/**
 * Primary navigation brand link:
 * - Desktop (`sm+`): official horizontal logo
 * - Compact / mobile (`<sm`): official standalone brand icon
 * Both are preloaded, so `sizes` asks for only a tiny copy of the one that is hidden.
 */
export function Logo({
  tone = "light",
  className,
  priority = true,
}: {
  tone?: BrandTone;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="STICKSTORE — Home"
      className={cn("inline-flex shrink-0 items-center transition-opacity hover:opacity-85", className)}
    >
      <BrandMark variant="icon" tone={tone} priority={priority} alt="STICKSTORE" sizes="(min-width: 640px) 1px, 36px" className="h-9 w-9 sm:hidden" />
      <BrandMark variant="horizontal" tone={tone} priority={priority} alt="STICKSTORE" sizes="(max-width: 639px) 1px, 153px" className="hidden h-9 w-auto sm:block md:h-10" />
    </Link>
  );
}
