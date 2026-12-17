/**
 * Draws one printable face of a studio design onto a 2D canvas (browser only).
 * The same canvas is used as the 3D texture and as the bag thumbnail, so what the
 * customer sees in 3D is exactly what the summary describes.
 */
import { BACKGROUNDS, FONT_OPTIONS, INKS, WANTED_COLOURS, type FontKey } from "./config";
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
      ctx.fillText("\u201C", qx, m + safeTop + 22 * u);
      const author = side.text2.trim();
      const body = { x: m, y: m + safeTop + 22 * u, w: w - 2 * m, h: h - 2 * m - safeTop - 22 * u - (author ? 12 * u : 0) };
      drawFittedText(ctx, side.text1.trim() || " ", body, side.font, assets.fonts, ink, side.align, 15 * u, 1.18);
      if (author) {
        ctx.font = `600 ${4.6 * u}px ${assets.fonts.inter}`;
        ctx.fillStyle = ink;
        ctx.globalAlpha = 0.75;
        ctx.textAlign = side.align;
        ctx.fillText(`\u2014 ${author}`.toUpperCase(), qx, h - m + 1 * u);
        ctx.globalAlpha = 1;
      }
      break;
    }
    case "type": {
      const m = 8 * u;
      const sub = side.text2.trim();
      const box = { x: m, y: m + safeTop, w: w - 2 * m, h: h - 2 * m - safeTop - (sub ? 10 * u : 0) };
      drawDisplayType(ctx, side.text1.trim() || " ", box, side, assets.fonts, ink);
      if (sub) {
        ctx.font = `600 ${4.4 * u}px ${assets.fonts.inter}`;
        ctx.fillStyle = ink;
        spacedText(ctx, sub.toUpperCase(), w / 2, h - m, 0.9 * u);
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

function drawBackground(ctx: CanvasRenderingContext2D, w: number, h: number, id: string) {
  if (id === "sunset" || id === "lilac") {
    const g = ctx.createLinearGradient(0, 0, w * (id === "sunset" ? 0.4 : 1), h);
    if (id === "sunset") {
      g.addColorStop(0, "#ff8f70");
      g.addColorStop(0.55, "#ffc79a");
      g.addColorStop(1, "#f7e8d0");
    } else {
      g.addColorStop(0, "#b9a6df");
      g.addColorStop(1, "#f1d3e4");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    grain(ctx, w, h, 0.1);
    return;
  }
  const bg = BACKGROUNDS[id];
  ctx.fillStyle = bg && bg.swatch.startsWith("#") ? bg.swatch : "#f6f5f0";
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

/** Big name / word, sized to fill the box, with an optional effect. */
function drawDisplayType(ctx: CanvasRenderingContext2D, text: string, box: Box, side: SideDesign, fonts: FontFamilies, color: string) {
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
  const c = WANTED_COLOURS[side.bg] ?? WANTED_COLOURS["w-parchment"];
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, c.stops[0]);
  g.addColorStop(0.7, c.stops[1]);
  g.addColorStop(1, c.stops[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  grain(ctx, w, h, side.layout === "modern" || side.layout === "grand" ? 0.12 : 0.28);

  const fit = (text: string, maxPx: number, family: string, weight = 400, maxW = w - 16 * u) => {
    let px = maxPx;
    for (; px > 6; px *= 0.94) {
      ctx.font = `${weight} ${px}px ${family}`;
      if (ctx.measureText(text).width <= maxW) break;
    }
    return px;
  };
  const name = (side.text1.trim() || "YOUR NAME").toUpperCase();
  const crime = side.text3.trim().toUpperCase();
  const reward = side.text2.trim().toUpperCase();
  const top = safeTop;
  ctx.textAlign = "center";
  ctx.strokeStyle = c.ink;
  ctx.fillStyle = c.ink;

  if (side.layout === "swords") {
    drawSwordsPoster(ctx, w, h, u, side, assets, c, { name, crime, reward, top });
    return;
  }
  if (side.layout === "grand") {
    drawGrandPoster(ctx, w, h, u, side, assets, c, { name, crime, reward, top });
    return;
  }

  if (side.layout === "modern") {
    const f = assets.fonts;
    const bandH = 24 * u;
    ctx.fillRect(0, top, w, bandH);
    ctx.fillStyle = c.stops[0];
    let px = fit("WANTED", 20 * u, f.bebas, 400, w - 20 * u);
    ctx.font = `400 ${px}px ${f.bebas}`;
    spacedText(ctx, "WANTED", w / 2, top + bandH / 2 + px * 0.36, 2.4 * u);
    const m = 7 * u;
    const box = { x: m, y: top + bandH + m, w: w - 2 * m, h: Math.max(20 * u, h - top - bandH - m - 46 * u) };
    drawPhotoOrPlaceholder(ctx, box, side, assets, u);
    ctx.fillStyle = c.ink;
    let y = box.y + box.h + 3 * u;
    px = fit(name, 16 * u, f.bebas);
    y += px * 0.85;
    ctx.font = `400 ${px}px ${f.bebas}`;
    ctx.textAlign = "center";
    ctx.fillText(name, w / 2, y);
    if (crime) {
      px = fit(`WANTED FOR ${crime}`, 3.8 * u, f.inter, 600);
      y += px + 2.5 * u;
      ctx.globalAlpha = 0.8;
      ctx.fillText(`WANTED FOR ${crime}`, w / 2, y);
      ctx.globalAlpha = 1;
    }
    const label = reward ? `REWARD  ${reward}` : "REWARD";
    px = fit(label, 7.5 * u, f.bebas, 400, w - 30 * u);
    ctx.font = `400 ${px}px ${f.bebas}`;
    const pillW = ctx.measureText(label).width + 10 * u;
    const pillH = px + 4 * u;
    const pillY = h - 6 * u - pillH;
    ctx.fillStyle = c.accent;
    ctx.beginPath();
    ctx.roundRect((w - pillW) / 2, pillY, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.fillStyle = c.stops[0];
    ctx.fillText(label, w / 2, pillY + pillH / 2 + px * 0.36);
    return;
  }

  const rye = assets.fonts.rye;
  if (side.layout === "bounty") {
    ctx.lineWidth = 2.2 * u;
    ctx.strokeRect(3.5 * u, 3.5 * u + top, w - 7 * u, h - 7 * u - top);
    ctx.lineWidth = 0.6 * u;
    ctx.strokeRect(6.5 * u, 6.5 * u + top, w - 13 * u, h - 13 * u - top);
    for (const [x, y] of [
      [9.5 * u, 9.5 * u + top],
      [w - 9.5 * u, 9.5 * u + top],
      [9.5 * u, h - 9.5 * u],
      [w - 9.5 * u, h - 9.5 * u],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, 1.3 * u, 0, Math.PI * 2);
      ctx.fill();
    }
    let y = 9 * u + top;
    let px = fit("WANTED", 27 * u, rye, 400, w - 24 * u);
    y += px * 0.92;
    ctx.fillText("WANTED", w / 2, y);
    // Room for everything below the photo, so the text never overlaps.
    const below = 3 * u + 12 * u + (crime ? 6 * u : 0) + 8 * u + (reward ? 12.5 * u : 0) + 17 * u;
    const box = { x: 13 * u, y: y + 4 * u, w: w - 26 * u, h: Math.max(20 * u, h - y - 4 * u - below) };
    drawPhotoOrPlaceholder(ctx, box, side, assets, u);
    ctx.lineWidth = 1.6 * u;
    ctx.strokeRect(box.x, box.y, box.w, box.h);
    y = box.y + box.h + 3 * u;
    px = fit(name, 12 * u, rye, 400, w - 24 * u);
    y += px;
    ctx.fillText(name, w / 2, y);
    if (crime) {
      px = fit(crime, 4 * u, assets.fonts.playfair, 700, w - 24 * u);
      y += px + 2 * u;
      ctx.fillText(crime, w / 2, y);
    }
    ctx.font = `700 ${4.4 * u}px ${assets.fonts.playfair}`;
    y += 8 * u;
    spacedText(ctx, "BOUNTY", w / 2, y, 1.2 * u);
    if (reward) {
      ctx.fillStyle = c.accent;
      px = fit(reward, 11 * u, rye, 400, w - 24 * u);
      y += px + 1.5 * u;
      ctx.textAlign = "center";
      ctx.fillText(reward, w / 2, y);
      ctx.fillStyle = c.ink;
    }
    ctx.font = `700 ${3.4 * u}px ${assets.fonts.playfair}`;
    spacedText(ctx, "DEAD OR ALIVE", w / 2, h - 10.5 * u, 0.9 * u);
    return;
  }

  // Classic
  ctx.lineWidth = 0.8 * u;
  ctx.strokeRect(4 * u, 4 * u + top, w - 8 * u, h - 8 * u - top);
  let y = 6 * u + top;
  let px = fit("WANTED", 24 * u, rye);
  y += px;
  ctx.fillText("WANTED", w / 2, y);
  px = fit("DEAD OR ALIVE", 6 * u, rye);
  y += px + 2 * u;
  ctx.fillText("DEAD OR ALIVE", w / 2, y);
  const photoTop = y + 4 * u;
  const pw = w - 22 * u;
  const below = 3 * u + 11 * u + (crime ? 6.2 * u : 0) + 9 * u + (reward ? 11 * u : 0) + 6 * u;
  const box = { x: (w - pw) / 2, y: photoTop, w: pw, h: Math.max(20 * u, h - photoTop - below) };
  drawPhotoOrPlaceholder(ctx, box, side, assets, u);
  ctx.lineWidth = 1 * u;
  ctx.strokeRect(box.x, box.y, box.w, box.h);
  y = box.y + box.h + 3 * u;
  px = fit(name, 11 * u, rye);
  y += px;
  ctx.fillText(name, w / 2, y);
  if (crime) {
    px = fit(`FOR ${crime}`, 4.2 * u, assets.fonts.playfair, 700);
    y += px + 2 * u;
    ctx.fillText(`FOR ${crime}`, w / 2, y);
  }
  px = fit("REWARD", 6 * u, rye);
  y += px + 3 * u;
  ctx.fillText("REWARD", w / 2, y);
  if (reward) {
    px = fit(reward, 10 * u, rye);
    y += px + 1 * u;
    ctx.fillText(reward, w / 2, y);
  }
}

/* ───────────────────────── wanted: reference layouts ───────────────────────── */

type WantedColour = { stops: [string, string, string]; ink: string; accent: string };
type WantedText = { name: string; crime: string; reward: string; top: number };

/** Largest size (≤ maxPx) at which `text`, squeezed horizontally by `sx`, fits `maxW`. */
function fitSqueezed(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, maxPx: number, maxW: number, sx = 1) {
  let px = maxPx;
  for (; px > 6; px *= 0.95) {
    ctx.font = font(px);
    if (ctx.measureText(text).width * sx <= maxW) break;
  }
  return px;
}

/** Centred text squeezed (sx < 1) or stretched (sx > 1) horizontally — condensed serif look without another font. */
function squeezedText(ctx: CanvasRenderingContext2D, text: string, cx: number, baseline: number, sx: number, mode: "fill" | "fillStroke" = "fill") {
  ctx.save();
  ctx.translate(cx, baseline);
  ctx.scale(sx, 1);
  ctx.textAlign = "center";
  if (mode === "fillStroke") ctx.strokeText(text, 0, 0);
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/** Small multi-line print, each line fitted to `maxW`. */
function finePrint(ctx: CanvasRenderingContext2D, lines: string[], cx: number, top: number, maxW: number, px: number, family: string, weight: number, align: "center" | "left" = "center") {
  // One size for every line (the smallest that lets the longest line fit).
  const size = Math.min(...lines.map((l) => fitSqueezed(ctx, l, (p) => `${weight} ${p}px ${family}`, px, maxW)));
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  let y = top;
  for (const l of lines) {
    ctx.fillText(l, cx, y + size);
    y += size * 1.35;
  }
}

/** One cavalry sabre: curved white blade, brown grip, gold guard and knuckle bow. */
function sabre(ctx: CanvasRenderingContext2D, w: number, h: number, u: number, flip: boolean) {
  const X = (x: number) => (flip ? w - x * w : x * w);
  const Y = (y: number) => y * h;
  const guard = { x: X(0.25), y: Y(0.555) };
  const tip = { x: X(0.975), y: Y(0.07) };
  const ctrl = { x: X(0.8), y: Y(0.36) }; // scimitar curve: runs across, then hooks up to the tip
  const pommel = { x: X(0.045), y: Y(0.69) };
  const outline = "#111111";
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // blade
  const blade = () => {
    ctx.beginPath();
    ctx.moveTo(guard.x, guard.y);
    ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y);
  };
  blade();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 6.6 * u;
  ctx.stroke();
  blade();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 5.4 * u;
  ctx.stroke();
  // dark fuller stripe towards the tip
  ctx.beginPath();
  const at = (t: number) => ({
    x: (1 - t) * (1 - t) * guard.x + 2 * (1 - t) * t * ctrl.x + t * t * tip.x,
    y: (1 - t) * (1 - t) * guard.y + 2 * (1 - t) * t * ctrl.y + t * t * tip.y,
  });
  for (let i = 0; i <= 20; i++) {
    const t = 0.55 + (0.4 * i) / 20;
    const p = at(t);
    const off = 1.6 * u;
    const py = p.y + off * (flip ? 1 : 1);
    if (i === 0) ctx.moveTo(p.x, py);
    else ctx.lineTo(p.x, py);
  }
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.9 * u;
  ctx.stroke();
  // grip
  ctx.beginPath();
  ctx.moveTo(guard.x, guard.y);
  ctx.lineTo(pommel.x, pommel.y);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 5.2 * u;
  ctx.stroke();
  ctx.strokeStyle = "#7a3f1f";
  ctx.lineWidth = 4 * u;
  ctx.stroke();
  // grip wraps
  ctx.strokeStyle = "#3d1d0c";
  ctx.lineWidth = 0.45 * u;
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    const x = guard.x + (pommel.x - guard.x) * t;
    const y = guard.y + (pommel.y - guard.y) * t;
    ctx.beginPath();
    ctx.moveTo(x - 1.6 * u, y - 1.2 * u);
    ctx.lineTo(x + 1.6 * u, y + 1.2 * u);
    ctx.stroke();
  }
  const gold = "#c9a646";
  // knuckle bow (D-guard)
  ctx.beginPath();
  ctx.moveTo(guard.x + (flip ? -1 : 1) * 1.5 * u, guard.y + 2 * u);
  ctx.bezierCurveTo(X(0.31), Y(0.7), X(0.17), Y(0.8), pommel.x + (flip ? 1 : -1) * 0.5 * u, pommel.y + 2 * u);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3.4 * u;
  ctx.stroke();
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2.3 * u;
  ctx.stroke();
  // guard disc
  ctx.beginPath();
  ctx.ellipse(guard.x, guard.y, 3.6 * u, 6.2 * u, (flip ? 1 : -1) * 0.75, 0, Math.PI * 2);
  ctx.fillStyle = gold;
  ctx.fill();
  ctx.lineWidth = 0.7 * u;
  ctx.strokeStyle = outline;
  ctx.stroke();
  // pommel cap
  ctx.beginPath();
  ctx.ellipse(pommel.x, pommel.y, 2.6 * u, 1.9 * u, (flip ? -1 : 1) * 0.6, 0, Math.PI * 2);
  ctx.fillStyle = gold;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function crown(ctx: CanvasRenderingContext2D, cx: number, base: number, s: number, fill: string) {
  const hw = s * 0.55;
  ctx.beginPath();
  ctx.moveTo(cx - hw, base);
  ctx.lineTo(cx - hw, base - s * 0.62);
  ctx.lineTo(cx - hw * 0.45, base - s * 0.3);
  ctx.lineTo(cx, base - s * 0.78);
  ctx.lineTo(cx + hw * 0.45, base - s * 0.3);
  ctx.lineTo(cx + hw, base - s * 0.62);
  ctx.lineTo(cx + hw, base);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = s * 0.035;
  ctx.stroke();
  for (const [x, y] of [
    [cx - hw, base - s * 0.62],
    [cx, base - s * 0.78],
    [cx + hw, base - s * 0.62],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y - s * 0.07, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // band
  ctx.fillRect(cx - hw * 1.05, base + s * 0.07, hw * 2.1, s * 0.09);
  ctx.strokeRect(cx - hw * 1.05, base + s * 0.07, hw * 2.1, s * 0.09);
}

/** "Crossed Swords": red REWARD, sabres behind an oval photo, three crowns, spaced name, fine print. */
function drawSwordsPoster(ctx: CanvasRenderingContext2D, w: number, h: number, u: number, side: SideDesign, assets: RenderAssets, c: WantedColour, t: WantedText) {
  const pf = assets.fonts.playfair;
  sabre(ctx, w, h, u, false);
  sabre(ctx, w, h, u, true);

  // oval photo
  const cx = w / 2;
  const cy = h * 0.368 + t.top * 0.5;
  const rx = w * 0.395;
  const ry = h * 0.168;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.clip();
  drawPhotoOrPlaceholder(ctx, { x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2 }, side, assets, u);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 0.9 * u;
  ctx.stroke();

  // REWARD
  const sx = 0.62;
  const px = fitSqueezed(ctx, "REWARD", (p) => `900 ${p}px ${pf}`, 34 * u, w * 0.7, sx);
  ctx.font = `900 ${px}px ${pf}`;
  ctx.fillStyle = c.accent;
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 0.8 * u;
  squeezedText(ctx, "REWARD", w / 2, t.top + 3 * u + px * 0.76, sx, "fillStroke");

  // crowns
  const cs = 10.5 * u;
  for (const dx of [-0.15, 0, 0.15]) crown(ctx, w / 2 + dx * w, h * 0.735, cs, "#c9a646");

  // name, letter-spaced
  ctx.fillStyle = c.ink;
  const nameSize = fitSqueezed(ctx, t.name.split("").join("  "), (p) => `900 ${p}px ${pf}`, 19 * u, w * 0.86);
  ctx.font = `900 ${nameSize}px ${pf}`;
  spacedText(ctx, t.name, w / 2, h * 0.875, nameSize * 0.32);

  // fine print (bottom right)
  ctx.fillStyle = c.ink;
  const issuer = side.issuer.trim().toUpperCase() || "STICKSTORE";
  finePrint(
    ctx,
    [
      `BOUNTY ISSUED BY ${issuer}.${t.reward ? ` REWARD: ${t.reward}.` : ""}`,
      t.crime ? `WANTED FOR ${t.crime}. PRESENT PROOF OF IDENTITY TO CLAIM.` : "TO CLAIM THE REWARD, PRESENT PROOF OF IDENTITY.",
      "SUBJECT MAY BE DELIVERED EITHER DEAD OR ALIVE.",
      "FOR MORE INFORMATION, CONTACT US ON WHATSAPP.",
    ],
    w * 0.765,
    h * 0.912,
    w * 0.44,
    1.75 * u,
    pf,
    700,
  );
}

/** Curly bracket ornament beside the name block. */
function flourish(ctx: CanvasRenderingContext2D, x: number, top: number, bottom: number, u: number, flip: boolean) {
  const d = flip ? -1 : 1;
  const mid = (top + bottom) / 2;
  ctx.save();
  ctx.lineWidth = 0.55 * u;
  ctx.lineCap = "round";
  ctx.beginPath();
  // top curl
  ctx.arc(x + d * 1.6 * u, top + 1.6 * u, 1.6 * u, Math.PI * (flip ? 0 : 1), Math.PI * (flip ? 2.2 : 3.2), flip);
  ctx.moveTo(x, top + 1.6 * u);
  ctx.bezierCurveTo(x - d * 0.2 * u, top + 8 * u, x + d * 2.2 * u, mid - 9 * u, x + d * 1.2 * u, mid - 3 * u);
  ctx.bezierCurveTo(x + d * 0.6 * u, mid - 1 * u, x - d * 1.2 * u, mid, x - d * 2.4 * u, mid);
  ctx.moveTo(x - d * 2.4 * u, mid);
  ctx.bezierCurveTo(x - d * 1.2 * u, mid, x + d * 0.6 * u, mid + 1 * u, x + d * 1.2 * u, mid + 3 * u);
  ctx.bezierCurveTo(x + d * 2.2 * u, mid + 9 * u, x - d * 0.2 * u, bottom - 8 * u, x, bottom - 1.6 * u);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + d * 1.6 * u, bottom - 1.6 * u, 1.6 * u, Math.PI * (flip ? 0 : 1), Math.PI * (flip ? -0.2 : -0.8), !flip);
  ctx.stroke();
  // small inner curls
  for (const y of [top + 11 * u, bottom - 11 * u]) {
    ctx.beginPath();
    ctx.arc(x + d * 1.9 * u, y, 0.9 * u, 0, Math.PI * 1.6);
    ctx.stroke();
  }
  ctx.restore();
}

/** "Dead or Alive": huge WANTED, rectangular photo, condensed name, bounty, ornaments, issuer. */
function drawGrandPoster(ctx: CanvasRenderingContext2D, w: number, h: number, u: number, side: SideDesign, assets: RenderAssets, c: WantedColour, t: WantedText) {
  const pf = assets.fonts.playfair;
  ctx.fillStyle = c.ink;
  ctx.strokeStyle = c.ink;

  // WANTED (wide, heavy serif)
  let px = fitSqueezed(ctx, "WANTED", (p) => `900 ${p}px ${pf}`, 30 * u, w * 0.92, 1.06);
  ctx.font = `900 ${px}px ${pf}`;
  squeezedText(ctx, "WANTED", w / 2, t.top + 2.5 * u + px * 0.78, 1.06);

  // photo
  const box = { x: w * 0.118, y: h * 0.226, w: w * 0.776, h: h * 0.41 };
  drawPhotoOrPlaceholder(ctx, box, side, assets, u);

  // DEAD OR ALIVE
  ctx.fillStyle = c.ink;
  px = fitSqueezed(ctx, "DEAD OR ALIVE", (p) => `900 ${p}px ${pf}`, 8.6 * u, w * 0.66);
  ctx.font = `900 ${px}px ${pf}`;
  ctx.textAlign = "center";
  ctx.fillText("DEAD OR ALIVE", w / 2, h * 0.695);

  // name (condensed)
  const sx = 0.66;
  px = fitSqueezed(ctx, t.name, (p) => `700 ${p}px ${pf}`, 15 * u, w * 0.8, sx);
  ctx.font = `700 ${px}px ${pf}`;
  squeezedText(ctx, t.name, w / 2, h * 0.785, sx);

  // bounty
  const amount = t.reward ? `${t.reward.replace(/^RS\.?\s*/i, "Rs ")}-` : "Rs 1,000,000-";
  px = fitSqueezed(ctx, amount, (p) => `600 ${p}px ${assets.fonts.caveat}`, 11 * u, w * 0.78);
  ctx.font = `600 ${px}px ${assets.fonts.caveat}`;
  ctx.textAlign = "center";
  ctx.fillText(amount, w / 2, h * 0.852);

  // ornaments
  flourish(ctx, w * 0.075, h * 0.648, h * 0.89, u, false);
  flourish(ctx, w * 0.925, h * 0.648, h * 0.89, u, true);

  // fine print (left) + issuer (right)
  const issuer = side.issuer.trim().toUpperCase() || "STICKSTORE";
  finePrint(
    ctx,
    [
      t.crime ? `WANTED FOR ${t.crime}` : "THIS POSTER IS A WORK OF FICTION",
      "ANY RESEMBLANCE TO REAL OUTLAWS IS PURELY FOR FUN",
      `PRINTED BY STICKSTORE · REWARD PAYABLE ON CAPTURE`,
    ],
    w * 0.12,
    h * 0.905,
    w * 0.5,
    2.6 * u,
    assets.fonts.bebas,
    400,
    "left",
  );
  px = fitSqueezed(ctx, issuer, (p) => `900 ${p}px ${pf}`, 9 * u, w * 0.32);
  ctx.font = `900 ${px}px ${pf}`;
  ctx.textAlign = "right";
  ctx.fillText(issuer, w * 0.92, h * 0.962);
}
