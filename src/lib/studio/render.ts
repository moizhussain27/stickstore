/**
 * Draws one printable face of a studio design onto a 2D canvas (browser only).
 * The same canvas is used as the 3D texture and as the bag thumbnail, so what the
 * customer sees in 3D is exactly what the summary describes.
 */
import { BACKGROUNDS, FONT_OPTIONS, INKS, type FontKey } from "./config";
import type { SideDesign } from "./design";

export type FontFamilies = Record<FontKey, string>;

export type RenderAssets = {
  fonts: FontFamilies;
  /** Decoded customer image, or null. */
  image: CanvasImageSource | null;
  imageW: number;
  imageH: number;
  /** Shown in place of the image when the file can't be previewed (e.g. PDF) or will be sent later. */
  placeholder: string | null;
};

export type RenderOptions = {
  /** Keep the top area clear (e.g. the keychain hole), as a fraction of height. */
  safeTop?: number;
};

type Box = { x: number; y: number; w: number; h: number };

export function renderSide(ctx: CanvasRenderingContext2D, w: number, h: number, side: SideDesign, assets: RenderAssets, opts: RenderOptions = {}) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  ctx.textBaseline = "alphabetic";
  const u = Math.min(w, h) / 100; // 1% of the short edge
  const safeTop = (opts.safeTop ?? 0) * h;
  const ink = INKS[side.ink]?.color ?? "#111111";

  if (side.template === "wanted") {
    drawWanted(ctx, w, h, u, side, assets, safeTop);
    ctx.restore();
    return;
  }

  drawBackground(ctx, w, h, side.bg);

  // Photo print (the only other template).
  const m = 5 * u;
  const caption = side.text1.trim();
  const capH = caption ? Math.max(14 * u, h * 0.13) : 0;
  const box = { x: m, y: m + safeTop, w: w - 2 * m, h: h - 2 * m - safeTop - capH };
  drawPhotoOrPlaceholder(ctx, box, side, assets, u);
  if (caption) {
    const band = { x: m, y: box.y + box.h + 2 * u, w: w - 2 * m, h: capH - 3 * u };
    drawFittedText(ctx, caption, band, side.font, assets.fonts, ink, side.align, 11 * u, 1.1);
  }
  ctx.restore();
}

/* ───────────────────────── backgrounds ───────────────────────── */

let grainTile: HTMLCanvasElement | null = null;
function grain(ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number) {
  if (!grainTile) {
    grainTile = document.createElement("canvas");
    grainTile.width = grainTile.height = 128;
    const g = grainTile.getContext("2d")!;
    const img = g.createImageData(128, 128);
    let s = 1337;
    for (let i = 0; i < img.data.length; i += 4) {
      s = (s * 16807) % 2147483647;
      const v = s % 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = "overlay";
  const p = ctx.createPattern(grainTile, "repeat");
  if (p) {
    ctx.fillStyle = p;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D, w: number, h: number, id: string) {
  ctx.fillStyle = BACKGROUNDS[id]?.swatch ?? "#f6f5f0";
  ctx.fillRect(0, 0, w, h);
  if (id === "paper" || id === "cream") grain(ctx, w, h, 0.06);
}

/* ───────────────────────── text ───────────────────────── */

function fontString(key: FontKey, fonts: FontFamilies, px: number, styleOverride?: "italic") {
  const f = FONT_OPTIONS[key];
  const style = styleOverride ?? f.style ?? "normal";
  return `${style} ${f.weight} ${px}px ${fonts[key]}`;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const out: string[] = [];
  for (const para of text.split(/\n/)) {
    const words = para.split(/\s+/).filter(Boolean);
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= maxW || !line) line = test;
      else {
        out.push(line);
        line = word;
      }
    }
    out.push(line);
  }
  return out;
}

/** Largest font size (≤ maxPx) at which `text` fits the box, then draw it centred vertically. */
function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  box: Box,
  font: FontKey,
  fonts: FontFamilies,
  color: string,
  align: "left" | "center" | "right",
  maxPx: number,
  lineHeight: number,
  styleOverride?: "italic",
) {
  let px = maxPx;
  let lines: string[] = [];
  for (; px > 6; px *= 0.92) {
    ctx.font = fontString(font, fonts, px, styleOverride);
    lines = wrapLines(ctx, text, box.w);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (lines.length * px * lineHeight <= box.h && widest <= box.w) break;
  }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  const total = lines.length * px * lineHeight;
  let y = box.y + (box.h - total) / 2 + px * (lineHeight - (lineHeight - 1) / 2) * 0.86;
  const x = align === "left" ? box.x : align === "right" ? box.x + box.w : box.x + box.w / 2;
  for (const l of lines) {
    ctx.fillText(l, x, y);
    y += px * lineHeight;
  }
}

/* ───────────────────────── photo ───────────────────────── */

function drawPhotoOrPlaceholder(ctx: CanvasRenderingContext2D, box: Box, side: SideDesign, assets: RenderAssets, u: number) {
  if (assets.image && assets.imageW > 0) {
    const { fit, zoom, x, y, filter } = side.photo;
    const base = fit === "cover" ? Math.max(box.w / assets.imageW, box.h / assets.imageH) : Math.min(box.w / assets.imageW, box.h / assets.imageH);
    const s = base * zoom;
    const dw = assets.imageW * s;
    const dh = assets.imageH * s;
    const rangeX = Math.max(Math.abs(dw - box.w) / 2, box.w * 0.25);
    const rangeY = Math.max(Math.abs(dh - box.h) / 2, box.h * 0.25);
    const dx = box.x + (box.w - dw) / 2 + x * rangeX;
    const dy = box.y + (box.h - dh) / 2 + y * rangeY;
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
    if ("filter" in ctx) ctx.filter = filter === "mono" ? "grayscale(1) contrast(1.08)" : filter === "warm" ? "sepia(0.45) saturate(1.15) contrast(1.05)" : "none";
    ctx.drawImage(assets.image, dx, dy, dw, dh);
    ctx.restore();
    return;
  }
  // Honest placeholder: the real file arrives on WhatsApp (or is a PDF we can't preview here).
  ctx.save();
  ctx.fillStyle = "rgba(128,128,128,0.16)";
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  ctx.strokeStyle = "rgba(128,128,128,0.35)";
  ctx.lineWidth = 0.6 * u;
  for (let i = -box.h; i < box.w; i += 4 * u) {
    ctx.beginPath();
    ctx.moveTo(box.x + i, box.y + box.h);
    ctx.lineTo(box.x + i + box.h, box.y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "rgba(90,90,90,0.95)";
  ctx.textAlign = "center";
  ctx.font = `800 ${Math.min(6 * u, box.w / 9)}px ${assets.fonts.montserrat}`;
  ctx.fillText("YOUR PHOTO", box.x + box.w / 2, box.y + box.h / 2);
  if (assets.placeholder) {
    ctx.font = `600 ${Math.min(3.2 * u, box.w / 16)}px ${assets.fonts.inter}`;
    ctx.fillText(assets.placeholder.slice(0, 42), box.x + box.w / 2, box.y + box.h / 2 + 6 * u);
  }
}

/* ───────────────────────── wanted ───────────────────────── */

function drawWanted(ctx: CanvasRenderingContext2D, w: number, h: number, u: number, side: SideDesign, assets: RenderAssets, safeTop: number) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, "#efdcb2");
  g.addColorStop(0.7, "#e0c38d");
  g.addColorStop(1, "#a8793f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  grain(ctx, w, h, 0.28);
  const ink = "#3b2412";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.8 * u;
  ctx.strokeRect(4 * u, 4 * u + safeTop, w - 8 * u, h - 8 * u - safeTop);

  const rye = assets.fonts.rye;
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  let y = 6 * u + safeTop;
  const fitLine = (text: string, maxPx: number, family: string, weight = 400) => {
    let px = maxPx;
    for (; px > 6; px *= 0.94) {
      ctx.font = `${weight} ${px}px ${family}`;
      if (ctx.measureText(text).width <= w - 16 * u) break;
    }
    return px;
  };
  let px = fitLine("WANTED", 24 * u, rye);
  y += px;
  ctx.fillText("WANTED", w / 2, y);
  px = fitLine("DEAD OR ALIVE", 6 * u, rye);
  y += px + 2 * u;
  ctx.fillText("DEAD OR ALIVE", w / 2, y);

  const photoTop = y + 4 * u;
  const bottomBlock = 40 * u;
  const pw = w - 22 * u;
  const ph = Math.max(20 * u, h - photoTop - bottomBlock);
  const box = { x: (w - pw) / 2, y: photoTop, w: pw, h: ph };
  drawPhotoOrPlaceholder(ctx, box, side, assets, u);
  ctx.lineWidth = 1 * u;
  ctx.strokeRect(box.x, box.y, box.w, box.h);

  y = box.y + box.h + 3 * u;
  const name = (side.text1.trim() || "YOUR NAME").toUpperCase();
  px = fitLine(name, 11 * u, rye);
  y += px;
  ctx.fillText(name, w / 2, y);
  if (side.text3.trim()) {
    px = fitLine(`FOR ${side.text3.trim().toUpperCase()}`, 4.2 * u, assets.fonts.playfair, 700);
    y += px + 2 * u;
    ctx.fillText(`FOR ${side.text3.trim().toUpperCase()}`, w / 2, y);
  }
  px = fitLine("REWARD", 6 * u, rye);
  y += px + 3 * u;
  ctx.fillText("REWARD", w / 2, y);
  const reward = side.text2.trim();
  if (reward) {
    px = fitLine(reward.toUpperCase(), 10 * u, rye);
    y += px + 1 * u;
    ctx.fillText(reward.toUpperCase(), w / 2, Math.min(y, h - 6 * u));
  }
}
