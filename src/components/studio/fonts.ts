import { Amiri, Aref_Ruqaa, Bebas_Neue, Caveat, Cormorant_Garamond, Playfair_Display, Reem_Kufi, Rye, Space_Grotesk } from "next/font/google";
import type { FontKey } from "@/lib/studio/config";

/* Studio-only typefaces. Loaded on the studio route only; drawn onto the print canvas. */
const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["500", "700"], style: ["normal", "italic"], display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["600"], style: ["normal", "italic"], display: "swap" });
const caveat = Caveat({ subsets: ["latin"], weight: ["600"], display: "swap" });
const space = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600"], display: "swap" });
const rye = Rye({ subsets: ["latin"], weight: "400", display: "swap" });
const amiri = Amiri({ subsets: ["arabic", "latin"], weight: ["400", "700"], display: "swap" });
const reem = Reem_Kufi({ subsets: ["arabic", "latin"], weight: ["600"], display: "swap" });
const ruqaa = Aref_Ruqaa({ subsets: ["arabic", "latin"], weight: ["700"], display: "swap" });

const nextFamilies = {
  bebas: bebas.style.fontFamily,
  playfair: playfair.style.fontFamily,
  playfairItalic: playfair.style.fontFamily,
  cormorant: cormorant.style.fontFamily,
  caveat: caveat.style.fontFamily,
  space: space.style.fontFamily,
  rye: rye.style.fontFamily,
  amiri: amiri.style.fontFamily,
  reem: reem.style.fontFamily,
  ruqaa: ruqaa.style.fontFamily,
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
