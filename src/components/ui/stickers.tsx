import { cn } from "@/lib/utils";

/** Decorative die-cut accents aligned to STICKSTORE's official #111111 / #E63E26 / #FFFFFF palette. */

type Props = { className?: string; style?: React.CSSProperties };

/** 16-point offer starburst sticker. */
export function Starburst({
  top,
  bottom,
  className,
  style,
  fill = "var(--color-peel)",
  textColor = "var(--color-card)",
}: Props & { top: string; bottom: string; fill?: string; textColor?: string }) {
  const points = Array.from({ length: 32 }, (_, i) => {
    const r = i % 2 === 0 ? 50 : 43;
    const a = (Math.PI * 2 * i) / 32 - Math.PI / 2;
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <svg viewBox="-4 -4 108 108" className={cn("drop-shadow-[4px_4px_0_var(--color-ink)]", className)} style={style} aria-hidden>
      <polygon points={points} fill={fill} stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" />
      <text x="50" y="47" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="900" fontSize="14.5" fill={textColor} letterSpacing="-0.4">
        {top}
      </text>
      <text x="50" y="62" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700" fontSize="8" fill={textColor} letterSpacing="0.8">
        {bottom}
      </text>
    </svg>
  );
}

/** Circular rotating stamp badge. */
export function RingBadge({ text, className }: { text: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <path id="ss-ring" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" />
      </defs>
      <circle cx="50" cy="50" r="48" fill="var(--color-ink)" />
      <text fontFamily="var(--font-display)" fontSize="8.6" fontWeight="700" letterSpacing="2.2" fill="var(--color-card)">
        <textPath href="#ss-ring">{text}</textPath>
      </text>
      <path d="M50 36 L54 46 L64 50 L54 54 L50 64 L46 54 L36 50 L46 46 Z" fill="var(--color-peel)" />
    </svg>
  );
}

/** Die-cut peel spark accent. */
export function SparkSticker({ className, style }: Props) {
  const d = "M50 8 L58 38 L88 50 L58 62 L50 92 L42 62 L12 50 L42 38 Z";
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      <path d={d} fill="var(--color-card)" stroke="var(--color-card)" strokeWidth="14" strokeLinejoin="round" />
      <path d={d} fill="var(--color-peel)" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}
