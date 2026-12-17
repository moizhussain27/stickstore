/**
 * Design Studio configuration — pure data, safe on server and client.
 *
 * The studio never invents products or prices: every "print on" option maps to a real
 * customizable product in the catalogue (by slug), and the bag/checkout price it on the
 * server like any other item. To add a category, add an entry to STUDIO_CATEGORIES;
 * to add a printable product, add its shape to PRINT_SHAPES and list its slug in a category.
 */

export type TemplateId = "photo" | "quote" | "type" | "wanted";
export type FontKey = "montserrat" | "inter" | "bebas" | "playfair" | "playfairItalic" | "caveat" | "rye";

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
  { id: "photo", name: "Photo Prints", hint: "Your photo, printed sharp", products: ["custom-a4-poster", "custom-a5-poster", "custom-hexagon-poster"], templates: ["photo"] },
  { id: "wanted", name: "Wanted Poster", hint: "Put a friend on the list", products: ["custom-wanted-poster"], templates: ["wanted"] },
  // Names, text and quotes are keychain-only.
  { id: "gifts", name: "Keychains", hint: "Photo, name or quote", products: ["keychain-pvc-card"], templates: ["photo", "type", "quote"] },
];

export const TEMPLATE_LABELS: Record<TemplateId, string> = {
  photo: "Photo",
  quote: "Quote",
  type: "Name / Text",
  wanted: "Wanted",
};

/* ───────────── Fonts (family names are resolved from next/font on the client) ───────────── */

export type FontOption = { key: FontKey; label: string; weight: number; style?: "italic" };

export const FONT_OPTIONS: Record<FontKey, FontOption> = {
  montserrat: { key: "montserrat", label: "Bold Sans", weight: 900 },
  inter: { key: "inter", label: "Clean", weight: 600 },
  bebas: { key: "bebas", label: "Condensed", weight: 400 },
  playfair: { key: "playfair", label: "Editorial Serif", weight: 700 },
  playfairItalic: { key: "playfairItalic", label: "Serif Italic", weight: 500, style: "italic" },
  caveat: { key: "caveat", label: "Handwritten", weight: 600 },
  rye: { key: "rye", label: "Western", weight: 400 },
};

export const TEMPLATE_FONTS: Record<TemplateId, FontKey[]> = {
  photo: ["montserrat", "playfairItalic", "caveat", "bebas"],
  quote: ["playfairItalic", "playfair", "caveat", "montserrat"],
  type: ["montserrat", "bebas", "playfair", "caveat", "rye"],
  wanted: ["rye"],
};

/* ───────────── Backgrounds & colours ───────────── */

export type Background = { id: string; label: string; swatch: string; dark: boolean };

export const BACKGROUNDS: Record<string, Background> = {
  paper: { id: "paper", label: "Off-white", swatch: "#f6f5f0", dark: false },
  ink: { id: "ink", label: "Jet black", swatch: "#111111", dark: true },
  cream: { id: "cream", label: "Cream", swatch: "#efe6d2", dark: false },
  peel: { id: "peel", label: "Peel red", swatch: "#e63e26", dark: true },
  forest: { id: "forest", label: "Forest", swatch: "#13322b", dark: true },
  navy: { id: "navy", label: "Midnight", swatch: "#121c33", dark: true },
  sunset: { id: "sunset", label: "Sunset", swatch: "linear-gradient(160deg,#ff8f70,#ffc79a 55%,#f7e8d0)", dark: false },
  lilac: { id: "lilac", label: "Lilac haze", swatch: "linear-gradient(160deg,#b9a6df,#f1d3e4)", dark: false },
  // Wanted poster paper colours (drawn by the wanted renderer).
  "w-parchment": { id: "w-parchment", label: "Parchment", swatch: "radial-gradient(#efdcb2,#a8793f)", dark: false },
  "w-aged": { id: "w-aged", label: "Old leather", swatch: "radial-gradient(#d9b98a,#6b4423)", dark: false },
  "w-crimson": { id: "w-crimson", label: "Crimson", swatch: "radial-gradient(#b8322a,#4a0d0b)", dark: true },
  "w-midnight": { id: "w-midnight", label: "Black & gold", swatch: "radial-gradient(#2a2d36,#07080a)", dark: true },
  "w-ocean": { id: "w-ocean", label: "Steel blue", swatch: "radial-gradient(#cfe0e6,#5d8394)", dark: false },
  "w-olive": { id: "w-olive", label: "Army green", swatch: "radial-gradient(#cfd3a8,#62673a)", dark: false },
  "w-stone": { id: "w-stone", label: "Stone paper", swatch: "radial-gradient(#ddd3c2,#b3a68e)", dark: false },
  "w-sand": { id: "w-sand", label: "Sand", swatch: "#e4d4ba", dark: false },
};

/** Paper gradient (centre → mid → edge) and ink for each wanted colour. */
export const WANTED_COLOURS: Record<string, { stops: [string, string, string]; ink: string; accent: string }> = {
  "w-parchment": { stops: ["#efdcb2", "#e0c38d", "#a8793f"], ink: "#3b2412", accent: "#8a2a17" },
  "w-aged": { stops: ["#d9b98a", "#b88a52", "#6b4423"], ink: "#2a1709", accent: "#5e1b0e" },
  "w-crimson": { stops: ["#b8322a", "#8f1f1a", "#4a0d0b"], ink: "#f6e7c8", accent: "#ffd27a" },
  "w-midnight": { stops: ["#2a2d36", "#16181d", "#07080a"], ink: "#e0b956", accent: "#f3e7cf" },
  "w-ocean": { stops: ["#cfe0e6", "#a9c6d1", "#5d8394"], ink: "#0f2a36", accent: "#8a2a17" },
  "w-olive": { stops: ["#cfd3a8", "#a9ae74", "#62673a"], ink: "#252811", accent: "#7a2414" },
  "w-stone": { stops: ["#dad0be", "#cec3ae", "#b4a790"], ink: "#141414", accent: "#a6191e" },
  "w-sand": { stops: ["#e6d7bf", "#e2d2b7", "#d6c4a6"], ink: "#3b2a22", accent: "#3b2a22" },
};

export type WantedLayout = "classic" | "swords" | "grand" | "bounty" | "modern";
export const WANTED_LAYOUTS: { id: WantedLayout; label: string; /** Paper colour picked when switching to this layout. */ bg: string }[] = [
  { id: "classic", label: "Classic", bg: "w-parchment" },
  { id: "swords", label: "Crossed Swords", bg: "w-stone" },
  { id: "grand", label: "Dead or Alive", bg: "w-sand" },
  { id: "bounty", label: "Bounty", bg: "w-parchment" },
  { id: "modern", label: "Modern", bg: "w-midnight" },
];

/** Layouts that print an "issued by" line. */
export const WANTED_ISSUER_LAYOUTS: WantedLayout[] = ["swords", "grand"];

export const TEMPLATE_BACKGROUNDS: Record<TemplateId, string[]> = {
  photo: ["paper", "ink", "cream", "peel"],
  quote: ["paper", "ink", "cream", "peel", "forest", "navy", "sunset", "lilac"],
  type: ["ink", "paper", "peel", "cream", "navy", "forest", "sunset", "lilac"],
  wanted: ["w-parchment", "w-stone", "w-sand", "w-aged", "w-crimson", "w-midnight", "w-ocean", "w-olive"],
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
export function defaultInkFor(bg: string): string {
  return BACKGROUNDS[bg]?.dark ? "white" : "ink";
}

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

export const TEXT_LIMITS = { text1: 160, text2: 90, text3: 60, issuer: 24, notes: 400 } as const;
