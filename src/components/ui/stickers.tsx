import { cn } from "@/lib/utils";

/** Decorative die-cut stickers (pure SVG, no images). */

type Props = { className?: string; style?: React.CSSProperties };

/** 16-point starburst with two lines of text — used for offer callouts. */
export function Starburst({
  top,
  bottom,
  className,
  style,
  fill = "var(--color-sun)",
}: Props & { top: string; bottom: string; fill?: string }) {
  const points = Array.from({ length: 32 }, (_, i) => {
    const r = i % 2 === 0 ? 50 : 42;
    const a = (Math.PI * 2 * i) / 32 - Math.PI / 2;
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <svg viewBox="-4 -4 108 108" className={cn("drop-shadow-[3px_3px_0_var(--color-ink)]", className)} style={style} aria-hidden>
      <polygon points={points} fill={fill} stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" />
      <text x="50" y="47" textAnchor="middle" fontFamily="var(--font-display)" fontWeight="800" fontSize="15" fill="var(--color-ink)" letterSpacing="-0.5">
        {top}
      </text>
      <text x="50" y="63" textAnchor="middle" fontFamily="var(--font-mono)" fontWeight="600" fontSize="8.5" fill="var(--color-ink)" letterSpacing="1">
        {bottom}
      </text>
    </svg>
  );
}

/** Round smiley sun sticker. */
export function SunSticker({ className, style }: Props) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      <g stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round">
        {Array.from({ length: 12 }, (_, i) => {
          const a = (Math.PI * 2 * i) / 12;
          return (
            <line key={i} x1={50 + 33 * Math.cos(a)} y1={50 + 33 * Math.sin(a)} x2={50 + 46 * Math.cos(a)} y2={50 + 46 * Math.sin(a)} />
          );
        })}
      </g>
      <circle cx="50" cy="50" r="27" fill="var(--color-sun)" stroke="var(--color-ink)" strokeWidth="3" />
      <circle cx="41" cy="46" r="3" fill="var(--color-ink)" />
      <circle cx="59" cy="46" r="3" fill="var(--color-ink)" />
      <path d="M39 56 Q50 66 61 56" fill="none" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Lightning bolt sticker with white die-cut border. */
export function BoltSticker({ className, style }: Props) {
  const d = "M58 4 L18 58 L44 58 L36 96 L82 38 L54 38 Z";
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden>
      <path d={d} fill="var(--color-card)" stroke="var(--color-card)" strokeWidth="14" strokeLinejoin="round" />
      <path d={d} fill="var(--color-cobalt)" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

/** Circular rotating text badge. */
export function RingBadge({ text, className }: { text: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <path id="ring" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" />
      </defs>
      <circle cx="50" cy="50" r="48" fill="var(--color-ink)" />
      <text fontFamily="var(--font-mono)" fontSize="9.2" fontWeight="600" letterSpacing="2.4" fill="var(--color-paper)">
        <textPath href="#ring">{text}</textPath>
      </text>
      <path d="M50 36 L54 46 L64 50 L54 54 L50 64 L46 54 L36 50 L46 46 Z" fill="var(--color-tomato)" />
    </svg>
  );
}
