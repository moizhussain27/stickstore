import {
  BACKGROUNDS,
  defaultInkFor,
  FONT_OPTIONS,
  INKS,
  PRINT_SHAPES,
  TEMPLATE_BACKGROUNDS,
  TEMPLATE_FONTS,
  TEMPLATE_LABELS,
  TYPE_EFFECTS,
  WANTED_ISSUER_LAYOUTS,
  WANTED_LAYOUTS,
  type FontKey,
  type PhotoFilter,
  type TemplateId,
  type TypeEffect,
  type WantedLayout,
} from "./config";

export type SideId = "front" | "back";
export type Align = "left" | "center" | "right";
export type Orientation = "portrait" | "landscape";

/** Where the customer's photo sits inside its frame. Values are in the -1..1 range. */
export type PhotoPlacement = { fit: "cover" | "contain"; zoom: number; x: number; y: number; filter: PhotoFilter };

export type SideDesign = {
  template: TemplateId;
  bg: string;
  ink: string;
  font: FontKey;
  align: Align;
  /** Name / Text style only. */
  effect: TypeEffect;
  /** Wanted poster only. */
  layout: WantedLayout;
  /** Wanted poster "issued by" line (Crossed Swords / Dead or Alive layouts). */
  issuer: string;
  text1: string;
  text2: string;
  text3: string;
  photo: PhotoPlacement;
};

export type DesignState = {
  categoryId: string;
  productSlug: string;
  /** Selected variant options, e.g. { Chain: "With chain", Finish: "Laminated" }. */
  options: Record<string, string>;
  orientation: Orientation;
  sides: Record<SideId, SideDesign>;
  notes: string;
};

/** What the studio knows about an uploaded file (the file itself never leaves the device). */
export type ArtworkInfo = { name: string; type: string; size: number; previewable: boolean };

const DEFAULT_TEXT: Record<TemplateId, Pick<SideDesign, "text1" | "text2" | "text3">> = {
  photo: { text1: "", text2: "", text3: "" },
  quote: { text1: "Stay hungry, stay humble.", text2: "", text3: "" },
  type: { text1: "AYESHA", text2: "", text3: "" },
  wanted: { text1: "", text2: "Rs 1,000,000", text3: "" },
};

export function defaultSide(template: TemplateId): SideDesign {
  const bg = TEMPLATE_BACKGROUNDS[template][0];
  return {
    template,
    bg,
    ink: defaultInkFor(bg),
    font: TEMPLATE_FONTS[template][0],
    align: "center",
    effect: template === "type" ? "shadow" : "solid",
    layout: "classic",
    issuer: "STICKSTORE",
    ...DEFAULT_TEXT[template],
    photo: { fit: "cover", zoom: 1, x: 0, y: 0, filter: template === "wanted" ? "warm" : "none" },
  };
}

/** Switch a side to another template, keeping what the customer already typed where it still fits. */
export function withTemplate(side: SideDesign, template: TemplateId): SideDesign {
  if (side.template === template) return side;
  const next = defaultSide(template);
  return { ...next, photo: side.photo };
}

export function isSheetLandscape(productSlug: string, orientation: Orientation) {
  return Boolean(PRINT_SHAPES[productSlug]?.canRotate) && orientation === "landscape";
}

/** Pixel aspect (w/h) of the printable face. */
export function faceAspect(productSlug: string, orientation: Orientation): number {
  const shape = PRINT_SHAPES[productSlug];
  if (!shape) return 21 / 29.7;
  const a = shape.widthCm / shape.heightCm;
  return isSheetLandscape(productSlug, orientation) ? 1 / a : a;
}

export function sidesFor(productSlug: string): SideId[] {
  return PRINT_SHAPES[productSlug]?.twoSided ? ["front", "back"] : ["front"];
}

export function templateNeedsPhoto(t: TemplateId) {
  return t === "photo" || t === "wanted";
}

/** Styles that show a photo. */
export function templateUsesPhoto(t: TemplateId) {
  return templateNeedsPhoto(t);
}

/** Problems that block adding to the bag. Empty array = ready. */
export function validateDesign(
  design: DesignState,
  artwork: Partial<Record<SideId, ArtworkInfo | null>>,
  sendLater: Partial<Record<SideId, boolean>>,
): string[] {
  const errors: string[] = [];
  for (const sideId of sidesFor(design.productSlug)) {
    const side = design.sides[sideId];
    const where = sidesFor(design.productSlug).length > 1 ? ` (${sideId})` : "";
    if (templateNeedsPhoto(side.template) && !artwork[sideId] && !sendLater[sideId]) {
      errors.push(`Add a photo${where}, or tick "I'll send it on WhatsApp".`);
    }
    if ((side.template === "quote" || side.template === "type") && !side.text1.trim()) {
      errors.push(`Type your ${side.template === "quote" ? "quote" : "name or text"}${where}.`);
    }
    if (side.template === "wanted" && !side.text1.trim()) errors.push("Type the name for the wanted poster.");
  }
  return errors;
}

/** Human-readable lines for the bag, checkout and the admin order page. */
export function designSummary(
  design: DesignState,
  artwork: Partial<Record<SideId, ArtworkInfo | null>>,
  sendLater: Partial<Record<SideId, boolean>>,
): string[] {
  const lines: string[] = [];
  const shape = PRINT_SHAPES[design.productSlug];
  if (shape?.canRotate) lines.push(`Orientation: ${design.orientation}`);
  const sides = sidesFor(design.productSlug);
  for (const sideId of sides) {
    const s = design.sides[sideId];
    const p = sides.length > 1 ? `${sideId === "front" ? "Front" : "Back"} · ` : "";
    const bits = [TEMPLATE_LABELS[s.template]];
    bits.push(BACKGROUNDS[s.bg]?.label ?? s.bg);
    if (s.template === "wanted") bits.push(`${WANTED_LAYOUTS.find((l) => l.id === s.layout)?.label ?? s.layout} layout`);
    if (s.template !== "wanted" && (s.template !== "photo" || s.text1)) bits.push(`${FONT_OPTIONS[s.font]?.label ?? s.font} font`, `${INKS[s.ink]?.label ?? s.ink} text`);
    if (s.template === "type") bits.push(TYPE_EFFECTS.find((e) => e.id === s.effect)?.label ?? s.effect);
    lines.push(`${p}${bits.join(" · ")}`);
    if (s.text1.trim()) lines.push(`${p}${s.template === "wanted" ? "Name" : s.template === "photo" ? "Caption" : "Text"}: “${s.text1.trim()}”`);
    if (s.text2.trim()) lines.push(`${p}${s.template === "wanted" ? "Reward" : s.template === "quote" ? "Author" : "Line 2"}: “${s.text2.trim()}”`);
    if (s.template === "wanted" && WANTED_ISSUER_LAYOUTS.includes(s.layout) && s.issuer.trim()) lines.push(`${p}Issued by: “${s.issuer.trim()}”`);
    if (s.text3.trim()) lines.push(`${p}${s.template === "wanted" ? "Wanted for" : "Line 3"}: “${s.text3.trim()}”`);
    if (templateUsesPhoto(s.template)) {
      const a = artwork[sideId];
      if (a) lines.push(`${p}Photo: ${a.name} — send original on WhatsApp`);
      else if (sendLater[sideId]) lines.push(`${p}Photo: will send on WhatsApp`);
      if (a?.previewable) {
        const ph = s.photo;
        lines.push(`${p}Photo fit: ${ph.fit}, zoom ${ph.zoom.toFixed(1)}×${ph.filter !== "none" ? `, ${ph.filter} tone` : ""}`);
      }
    }
  }
  if (design.notes.trim()) lines.push(`Notes: ${design.notes.trim()}`);
  return lines.map((l) => l.slice(0, 200));
}

/** Whether we still need a file from the customer on WhatsApp. */
export function needsArtwork(design: DesignState, artwork: Partial<Record<SideId, ArtworkInfo | null>>, sendLater: Partial<Record<SideId, boolean>>) {
  return sidesFor(design.productSlug).some(
    (id) => templateUsesPhoto(design.sides[id].template) && (Boolean(artwork[id]) || (templateNeedsPhoto(design.sides[id].template) && Boolean(sendLater[id]))),
  );
}
