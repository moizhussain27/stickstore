import { Bebas_Neue, Caveat, Playfair_Display, Rye } from "next/font/google";
import type { FontKey } from "@/lib/studio/config";

/*
 * Studio-only typefaces, drawn onto the print canvas. `preload: false` means none of them
 * download with the page: each one is fetched only when a design actually uses it
 * (the studio asks for it with document.fonts.load).
 */
const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", display: "swap", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["500", "700", "900"], style: ["normal", "italic"], display: "swap", preload: false });
const caveat = Caveat({ subsets: ["latin"], weight: ["600"], display: "swap", preload: false });
const rye = Rye({ subsets: ["latin"], weight: "400", display: "swap", preload: false });

const nextFamilies = {
  bebas: bebas.style.fontFamily,
  playfair: playfair.style.fontFamily,
  playfairItalic: playfair.style.fontFamily,
  caveat: caveat.style.fontFamily,
  rye: rye.style.fontFamily,
};

/** For DOM styles (identical on server and client). */
export const cssFontFamilies: Record<FontKey, string> = {
  montserrat: "var(--font-montserrat)",
  inter: "var(--font-inter)",
  ...nextFamilies,
};

/** For <canvas> (needs real family names, so it reads the CSS variables in the browser). */
export function resolveFontFamilies(): Record<FontKey, string> {
  const root = typeof document !== "undefined" ? getComputedStyle(document.documentElement) : null;
  const montserrat = root?.getPropertyValue("--font-montserrat").trim() || "Montserrat, sans-serif";
  const inter = root?.getPropertyValue("--font-inter").trim() || "Inter, sans-serif";
  return { montserrat, inter, ...nextFamilies };
}
