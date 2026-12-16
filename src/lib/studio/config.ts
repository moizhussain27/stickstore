/**
 * Design Studio configuration — pure data, safe on server and client.
 *
 * The studio never invents products or prices: every "print on" option maps to a real
 * customizable product in the catalogue (by slug), and the bag/checkout price it on the
 * server like any other item. To add a category, add an entry to STUDIO_CATEGORIES;
 * to add a printable product, add its shape to PRINT_SHAPES and list its slug in a category.
 */

export type TemplateId = "photo" | "quote" | "type" | "islamic" | "aesthetic" | "wanted";
export type FontKey =
  | "montserrat"
  | "inter"
  | "bebas"
  | "playfair"
  | "playfairItalic"
  | "cormorant"
  | "caveat"
  | "space"
  | "rye"
  | "amiri"
  | "reem"
  | "ruqaa";

export type ShapeKind = "sheet" | "hexagon" | "card";

export type PrintShape = {
  kind: ShapeKind;
  /** Physical width/height in cm (portrait). */
  widthCm: number;
  heightCm: number;
  /** Shown to customers. Only set where the size is a real, stated product size. */
  sizeLabel: string | null;
  canRotate: boolean;
  /** Printed both sides (front + back designs). */
  twoSided: boolean;
};

export const PRINT_SHAPES: Record<string, PrintShape> = {
  "custom-a4-poster": { kind: "sheet", widthCm: 21, heightCm: 29.7, sizeLabel: "A4 · 21 × 29.7 cm", canRotate: true, twoSided: false },
  "custom-a5-poster": { kind: "sheet", widthCm: 14.8, heightCm: 21, sizeLabel: "A5 · 14.8 × 21 cm", canRotate: true, twoSided: false },
  "custom-hexagon-poster": { kind: "hexagon", widthCm: 20, heightCm: 23.1, sizeLabel: null, canRotate: false, twoSided: false },
  "custom-wanted-poster": { kind: "sheet", widthCm: 21, heightCm: 29.7, sizeLabel: null, canRotate: false, twoSided: false },
  "keychain-pvc-card": { kind: "card", widthCm: 5.4, heightCm: 8.56, sizeLabel: "PVC card · 5.4 × 8.6 cm", canRotate: false, twoSided: true },
};

export type StudioCategory = {
  id: string;
  name: string;
  /** Few words under the name in the category rail. */
  hint: string;
  /** Product slugs this design can be printed on, in display order. */
  products: string[];
  /** Templates offered per side; the first is the default. */
  templates: TemplateId[];
};

export const STUDIO_CATEGORIES: StudioCategory[] = [
  { id: "photo", name: "Photo Prints", hint: "Your photo, printed sharp", products: ["custom-a4-poster", "custom-a5-poster", "custom-hexagon-poster", "keychain-pvc-card"], templates: ["photo"] },
  { id: "quotes", name: "Custom Quotes", hint: "Words worth a wall", products: ["custom-a4-poster", "custom-a5-poster", "custom-hexagon-poster", "keychain-pvc-card"], templates: ["quote"] },
  { id: "typography", name: "Typography", hint: "A name, a word, a vibe", products: ["custom-a4-poster", "custom-a5-poster", "custom-hexagon-poster", "keychain-pvc-card"], templates: ["type"] },
  { id: "wanted", name: "Wanted Poster", hint: "Put a friend on the list", products: ["custom-wanted-poster"], templates: ["wanted"] },
  { id: "gifts", name: "Keychain Gifts", hint: "Two sides, one keepsake", products: ["keychain-pvc-card"], templates: ["photo", "type", "quote"] },
];

export const TEMPLATE_LABELS: Record<TemplateId, string> = {
  photo: "Photo",
  quote: "Quote",
  type: "Typography",
  islamic: "Islamic",
  aesthetic: "Aesthetic",
  wanted: "Wanted",
};

/* ───────────── Fonts (family names are resolved from next/font on the client) ───────────── */

export type FontOption = { key: FontKey; label: string; weight: number; style?: "italic"; arabic?: boolean };

export const FONT_OPTIONS: Record<FontKey, FontOption> = {
  montserrat: { key: "montserrat", label: "Bold Sans", weight: 900 },
  inter: { key: "inter", label: "Clean", weight: 600 },
  bebas: { key: "bebas", label: "Condensed", weight: 400 },
  playfair: { key: "playfair", label: "Editorial Serif", weight: 700 },
  playfairItalic: { key: "playfairItalic", label: "Serif Italic", weight: 500, style: "italic" },
  cormorant: { key: "cormorant", label: "Classic", weight: 600 },
  caveat: { key: "caveat", label: "Handwritten", weight: 600 },
  space: { key: "space", label: "Modern", weight: 600 },
  rye: { key: "rye", label: "Western", weight: 400 },
  amiri: { key: "amiri", label: "Naskh", weight: 700, arabic: true },
  reem: { key: "reem", label: "Kufi", weight: 600, arabic: true },
  ruqaa: { key: "ruqaa", label: "Ruqaa", weight: 700, arabic: true },
};

export const TEMPLATE_FONTS: Record<TemplateId, FontKey[]> = {
  photo: ["montserrat", "playfairItalic", "caveat", "bebas"],
  quote: ["playfairItalic", "playfair", "cormorant", "caveat", "montserrat", "space"],
  type: ["montserrat", "bebas", "playfair", "space", "caveat", "rye"],
  islamic: ["amiri", "reem", "ruqaa"],
  aesthetic: ["cormorant", "playfairItalic", "space", "caveat", "bebas"],
  wanted: ["rye"],
};

/* ───────────── Backgrounds & colours ───────────── */

export type Background = { id: string; label: string; swatch: string; dark: boolean };

export const BACKGROUNDS: Record<string, Background> = {
  ink: { id: "ink", label: "Jet black", swatch: "#111111", dark: true },
  paper: { id: "paper", label: "Off-white", swatch: "#f6f5f0", dark: false },
  peel: { id: "peel", label: "Peel red", swatch: "#e63e26", dark: true },
  cream: { id: "cream", label: "Cream", swatch: "#efe6d2", dark: false },
  forest: { id: "forest", label: "Forest", swatch: "#13322b", dark: true },
  navy: { id: "navy", label: "Midnight", swatch: "#121c33", dark: true },
  sunset: { id: "sunset", label: "Sunset", swatch: "linear-gradient(160deg,#ff8f70,#ffc79a 55%,#f7e8d0)", dark: false },
  lilac: { id: "lilac", label: "Lilac haze", swatch: "linear-gradient(160deg,#b9a6df,#f1d3e4)", dark: false },
  grain: { id: "grain", label: "Film grain", swatch: "#d9cbb4", dark: false },
  checker: { id: "checker", label: "Checker", swatch: "repeating-conic-gradient(#e9dcc5 0 25%,#b98f6a 0 50%) 0 0/12px 12px", dark: false },
  arches: { id: "arches", label: "Arches", swatch: "linear-gradient(#f3e9da,#f3e9da)", dark: false },
  chrome: { id: "chrome", label: "Chrome night", swatch: "linear-gradient(160deg,#1b1b1f,#4a4a55 60%,#15151a)", dark: true },
  emerald: { id: "emerald", label: "Emerald & gold", swatch: "#0f3d33", dark: true },
  midnight: { id: "midnight", label: "Midnight & gold", swatch: "#0b1530", dark: true },
  ivory: { id: "ivory", label: "Ivory & gold", swatch: "#f4efe3", dark: false },
  sand: { id: "sand", label: "Desert sand", swatch: "#e9dcc3", dark: false },
};

export const TEMPLATE_BACKGROUNDS: Record<TemplateId, string[]> = {
  photo: ["paper", "ink", "cream", "peel"],
  quote: ["paper", "ink", "cream", "peel", "forest", "navy", "sunset", "lilac"],
  type: ["ink", "paper", "peel", "cream", "navy", "chrome", "checker", "sunset"],
  islamic: ["emerald", "midnight", "ivory", "sand"],
  aesthetic: ["sunset", "lilac", "grain", "checker", "arches", "chrome"],
  wanted: ["paper"],
};

export type Ink = { id: string; label: string; color: string };

export const INKS: Record<string, Ink> = {
  ink: { id: "ink", label: "Black", color: "#111111" },
  white: { id: "white", label: "White", color: "#ffffff" },
  peel: { id: "peel", label: "Peel red", color: "#e63e26" },
  gold: { id: "gold", label: "Gold", color: "#d4af37" },
  cream: { id: "cream", label: "Cream", color: "#f3e7cf" },
  brown: { id: "brown", label: "Cocoa", color: "#5a3a26" },
};

/** Readable default ink for a background. */
export function defaultInkFor(bg: string, template: TemplateId): string {
  if (template === "islamic") return bg === "ivory" || bg === "sand" ? "ink" : "gold";
  if (bg === "checker" || bg === "arches" || bg === "grain") return "brown";
  return BACKGROUNDS[bg]?.dark ? "white" : "ink";
}

export const ISLAMIC_PATTERNS = [
  { id: "star", label: "Eight-point star" },
  { id: "arch", label: "Mihrab arch" },
  { id: "border", label: "Simple border" },
] as const;

export const ISLAMIC_PRESETS = [
  { arabic: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ", meaning: "In the name of Allah, the Most Gracious, the Most Merciful" },
  { arabic: "ٱلْحَمْدُ لِلَّٰهِ", meaning: "All praise is for Allah" },
  { arabic: "سُبْحَانَ ٱللَّٰهِ", meaning: "Glory be to Allah" },
  { arabic: "مَا شَاءَ ٱللَّٰهُ", meaning: "As Allah has willed" },
  { arabic: "ٱللَّٰهُ أَكْبَرُ", meaning: "Allah is the Greatest" },
  { arabic: "تَوَكَّلْتُ عَلَى ٱللَّٰهِ", meaning: "I put my trust in Allah" },
] as const;

export type TypeEffect = "solid" | "outline" | "shadow" | "echo";
export const TYPE_EFFECTS: { id: TypeEffect; label: string }[] = [
  { id: "solid", label: "Solid" },
  { id: "outline", label: "Outline" },
  { id: "shadow", label: "Sticker shadow" },
  { id: "echo", label: "Echo" },
];

export type PhotoFilter = "none" | "mono" | "warm";

/* ───────────── Upload rules ───────────── */

export const UPLOAD_MAX_BYTES = 15 * 1024 * 1024;
export const UPLOAD_ACCEPT = ".png,.jpg,.jpeg,.webp,.svg,.pdf,image/png,image/jpeg,image/webp,image/svg+xml,application/pdf";

/* ───────────── Text limits (also enforced on the server) ───────────── */

export const TEXT_LIMITS = { text1: 160, text2: 90, text3: 60, notes: 400 } as const;
