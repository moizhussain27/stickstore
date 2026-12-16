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

const ARABIC = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;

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

  drawBackground(ctx, w, h, side.bg, u);

  switch (side.template) {
    case "photo": {
      const m = 5 * u;
      const caption = side.text1.trim();
      const capH = caption ? Math.max(14 * u, h * 0.13) : 0;
      const box = { x: m, y: m + safeTop, w: w - 2 * m, h: h - 2 * m - safeTop - capH };
      drawPhotoOrPlaceholder(ctx, box, side, assets, u);
      if (caption) {
        const band = { x: m, y: box.y + box.h + 2 * u, w: w - 2 * m, h: capH - 3 * u };
        drawFittedText(ctx, caption, band, side.font, assets.fonts, ink, side.align, 11 * u, 1.1);
      }
      break;
    }
    case "quote": {
      const m = 11 * u;
      ctx.fillStyle = side.ink === "peel" ? ink : INKS.peel.color;
      ctx.font = `700 ${30 * u}px ${assets.fonts.playfair}`;
      ctx.textAlign = side.align;
      const qx = side.align === "left" ? m : side.align === "right" ? w - m : w / 2;
      ctx.fillText("“", qx, m + safeTop + 22 * u);
      const author = side.text2.trim();
      const body = { x: m, y: m + safeTop + 22 * u, w: w - 2 * m, h: h - 2 * m - safeTop - 22 * u - (author ? 12 * u : 0) };
      drawFittedText(ctx, side.text1.trim() || " ", body, side.font, assets.fonts, ink, side.align, 15 * u, 1.18);
      if (author) {
        ctx.font = `600 ${4.2 * u}px ${assets.fonts.space}`;
        ctx.fillStyle = ink;
        ctx.globalAlpha = 0.75;
        ctx.textAlign = side.align;
        ctx.fillText(`— ${author}`.toUpperCase(), qx, h - m + 1 * u);
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "type": {
      const m = 8 * u;
      const sub = side.text2.trim();
      const box = { x: m, y: m + safeTop, w: w - 2 * m, h: h - 2 * m - safeTop - (sub ? 10 * u : 0) };
      drawDisplayType(ctx, side.text1.trim() || " ", box, side, assets.fonts, ink, u);
      if (sub) {
        ctx.font = `600 ${4 * u}px ${assets.fonts.space}`;
        ctx.fillStyle = ink;
        ctx.textAlign = "center";
        spacedText(ctx, sub.toUpperCase(), w / 2, h - m, 0.9 * u);
      }
      break;
    }
    case "islamic": {
      const gold = side.bg === "ivory" || side.bg === "sand" ? "#a9822a" : "#d4af37";
      drawIslamicPattern(ctx, w, h, u, side.pattern, gold, BACKGROUNDS[side.bg]?.swatch ?? "#0f3d33");
      const meaning = side.text2.trim();
      const inner = side.pattern === "arch" ? archBox(w, h, u) : { x: 14 * u, y: 14 * u, w: w - 28 * u, h: h - 28 * u };
      const textBox = { ...inner, h: inner.h - (meaning ? 14 * u : 0) };
      drawFittedText(ctx, side.text1.trim() || " ", textBox, side.font, assets.fonts, ink, "center", 20 * u, 1.55);
      if (meaning) {
        const band = { x: inner.x, y: inner.y + inner.h - 13 * u, w: inner.w, h: 11 * u };
        drawFittedText(ctx, meaning, band, "cormorant", assets.fonts, ink, "center", 4.6 * u, 1.2, "italic");
      }
      break;
    }
    case "aesthetic": {
      const m = 9 * u;
      const head = side.text1.trim();
      const sub = side.text2.trim();
      const hasPhoto = Boolean(assets.image || assets.placeholder);
      let y = m + safeTop;
      if (hasPhoto) {
        const pw = w * 0.62;
        const ph = Math.min(h * 0.52, pw * 1.12);
        const px = (w - pw) / 2;
        // polaroid
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.18)";
        ctx.shadowBlur = 4 * u;
        ctx.shadowOffsetY = 1.5 * u;
        ctx.fillStyle = "#fbfaf6";
        ctx.fillRect(px - 3 * u, y - 3 * u, pw + 6 * u, ph + 14 * u);
        ctx.restore();
        drawPhotoOrPlaceholder(ctx, { x: px, y, w: pw, h: ph }, side, assets, u);
        y += ph + 18 * u;
      } else {
        y += h * 0.22;
      }
      if (head) {
        const box = { x: m, y, w: w - 2 * m, h: Math.max(14 * u, h - y - m - (sub ? 9 * u : 0)) };
        drawFittedText(ctx, head, box, side.font, assets.fonts, ink, side.align, (hasPhoto ? 11 : 18) * u, 1.1);
      }
      if (sub) {
        ctx.font = `500 ${3.8 * u}px ${assets.fonts.space}`;
        ctx.fillStyle = ink;
        ctx.textAlign = "center";
        spacedText(ctx, sub.toLowerCase(), w / 2, h - m * 0.8, 0.8 * u);
      }
      break;
    }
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

function drawBackground(ctx: CanvasRenderingContext2D, w: number, h: number, id: string, u: number) {
  const solid = (c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, w, h);
  };
  switch (id) {
    case "sunset": {
      const g = ctx.createLinearGradient(0, 0, w * 0.4, h);
      g.addColorStop(0, "#ff8f70");
      g.addColorStop(0.55, "#ffc79a");
      g.addColorStop(1, "#f7e8d0");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,240,220,0.55)";
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.36, Math.min(w, h) * 0.24, 0, Math.PI * 2);
      ctx.fill();
      grain(ctx, w, h, 0.12);
      return;
    }
    case "lilac": {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#b9a6df");
      g.addColorStop(1, "#f1d3e4");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      grain(ctx, w, h, 0.1);
      return;
    }
    case "grain":
      solid("#d9cbb4");
      grain(ctx, w, h, 0.32);
      return;
    case "checker": {
      solid("#e9dcc5");
      const s = 10 * u;
      ctx.fillStyle = "#b98f6a";
      for (let y = 0; y < h; y += s) for (let x = (Math.round(y / s) % 2) * s; x < w; x += 2 * s) ctx.fillRect(x, y, s, s);
      ctx.fillStyle = "rgba(246,240,228,0.9)";
      const m = 8 * u;
      ctx.fillRect(m, m, w - 2 * m, h - 2 * m);
      grain(ctx, w, h, 0.12);
      return;
    }
    case "arches": {
      solid("#f3e9da");
      const cols = ["#d98e66", "#e9b998", "#b55e3b"];
      for (let i = 0; i < 3; i++) {
        const r = Math.min(w, h) * (0.42 - i * 0.11);
        ctx.strokeStyle = cols[i];
        ctx.lineWidth = 5 * u;
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.62, r, Math.PI, 0);
        ctx.lineTo(w / 2 + r, h);
        ctx.moveTo(w / 2 - r, h * 0.62);
        ctx.lineTo(w / 2 - r, h);
        ctx.stroke();
      }
      grain(ctx, w, h, 0.1);
      return;
    }
    case "chrome": {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#1b1b1f");
      g.addColorStop(0.6, "#4a4a55");
      g.addColorStop(1, "#15151a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      grain(ctx, w, h, 0.14);
      return;
    }
    case "emerald":
      solid("#0f3d33");
      return;
    case "midnight":
      solid("#0b1530");
      return;
    case "ivory":
      solid("#f4efe3");
      return;
    case "sand":
      solid("#e9dcc3");
      grain(ctx, w, h, 0.1);
      return;
    default: {
      const bg = BACKGROUNDS[id];
      solid(bg && !bg.swatch.includes("gradient") ? bg.swatch : "#f6f5f0");
      if (id === "paper" || id === "cream") grain(ctx, w, h, 0.06);
    }
  }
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
  const rtl = ARABIC.test(text);
  ctx.direction = rtl ? "rtl" : "ltr";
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
  ctx.direction = "ltr";
}

function spacedText(ctx: CanvasRenderingContext2D, text: string, cx: number, y: number, spacing: number) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = "left";
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y);
    x += widths[i] + spacing;
  });
}

function drawDisplayType(ctx: CanvasRenderingContext2D, text: string, box: Box, side: SideDesign, fonts: FontFamilies, color: string, u: number) {
  const lh = side.font === "bebas" ? 0.95 : 1.02;
  let px = box.h;
  let lines: string[] = [];
  for (; px > 8; px *= 0.93) {
    ctx.font = fontString(side.font, fonts, px);
    lines = wrapLines(ctx, text, box.w);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const rows = side.effect === "echo" ? lines.length + 2 : lines.length;
    if (rows * px * lh <= box.h && widest <= box.w) break;
  }
  ctx.textAlign = side.align;
  const x = side.align === "left" ? box.x : side.align === "right" ? box.x + box.w : box.x + box.w / 2;
  const total = lines.length * px * lh;
  const top = box.y + (box.h - total) / 2 + px * 0.82;
  const accent = side.ink === "peel" ? INKS.ink.color : INKS.peel.color;

  const paint = (dy: number, mode: "fill" | "stroke" | "shadow", alpha = 1) => {
    ctx.globalAlpha = alpha;
    lines.forEach((l, i) => {
      const y = top + i * px * lh + dy;
      if (mode === "shadow") {
        ctx.fillStyle = accent;
        ctx.fillText(l, x + px * 0.06, y + px * 0.06);
      } else if (mode === "stroke") {
        ctx.lineWidth = Math.max(1.5, px * 0.035);
        ctx.strokeStyle = color;
        ctx.lineJoin = "round";
        ctx.strokeText(l, x, y);
      } else {
        ctx.fillStyle = color;
        ctx.fillText(l, x, y);
      }
    });
    ctx.globalAlpha = 1;
  };

  if (side.effect === "outline") paint(0, "stroke");
  else if (side.effect === "shadow") {
    paint(0, "shadow");
    paint(0, "fill");
  } else if (side.effect === "echo") {
    const step = total + px * 0.05;
    paint(-step, "stroke", 0.45);
    paint(step, "stroke", 0.45);
    paint(0, "fill");
  } else paint(0, "fill");
  void u;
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

/* ───────────────────────── islamic geometry ───────────────────────── */

function archBox(w: number, h: number, u: number): Box {
  const aw = w * 0.7;
  return { x: (w - aw) / 2 + 4 * u, y: h * 0.22 + aw * 0.18, w: aw - 8 * u, h: h * 0.7 - aw * 0.18 - 6 * u };
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI / 2) * i + (k * Math.PI) / 4;
      const px = cx + r * Math.cos(a);
      const py = cy + r * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
}

function drawIslamicPattern(ctx: CanvasRenderingContext2D, w: number, h: number, u: number, pattern: string, gold: string, bgColor: string) {
  ctx.save();
  ctx.strokeStyle = gold;
  if (pattern === "star" || pattern === "arch") {
    ctx.globalAlpha = pattern === "arch" ? 0.22 : 0.16;
    ctx.lineWidth = 0.45 * u;
    const s = 14 * u;
    for (let y = 0; y <= h + s; y += s) for (let x = 0; x <= w + s; x += s) star(ctx, x, y, s * 0.5);
  }
  ctx.globalAlpha = 1;
  // double frame
  ctx.lineWidth = 0.9 * u;
  ctx.strokeRect(5 * u, 5 * u, w - 10 * u, h - 10 * u);
  ctx.lineWidth = 0.4 * u;
  ctx.strokeRect(7.2 * u, 7.2 * u, w - 14.4 * u, h - 14.4 * u);
  if (pattern === "arch") {
    const aw = w * 0.7;
    const x0 = (w - aw) / 2;
    const top = h * 0.22;
    const bottom = h * 0.92;
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.moveTo(x0, bottom);
    ctx.lineTo(x0, top + aw * 0.5);
    ctx.quadraticCurveTo(x0, top, w / 2, top - aw * 0.12);
    ctx.quadraticCurveTo(x0 + aw, top, x0 + aw, top + aw * 0.5);
    ctx.lineTo(x0 + aw, bottom);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1 * u;
    ctx.stroke();
  }
  // corner rosettes
  ctx.lineWidth = 0.5 * u;
  for (const [cx, cy] of [
    [12 * u, 12 * u],
    [w - 12 * u, 12 * u],
    [12 * u, h - 12 * u],
    [w - 12 * u, h - 12 * u],
  ])
    star(ctx, cx, cy, 3.4 * u);
  ctx.restore();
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
