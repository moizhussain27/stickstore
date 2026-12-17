"use client";

import { AnimatePresence, m } from "framer-motion";
import { AlignCenter, AlignLeft, AlignRight, Eye, Maximize2, Minimize2, RotateCcw, RotateCw, Repeat2, ShoppingBag } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useCart } from "@/components/cart/cart-context";
import { gsap, MQ, useGSAP } from "@/lib/motion/gsap";
import type { LoadedArtwork } from "@/lib/studio/artwork";
import {
  BACKGROUNDS,
  defaultInkFor,
  FONT_OPTIONS,
  INKS,
  PRINT_SHAPES,
  STUDIO_CATEGORIES,
  TEMPLATE_BACKGROUNDS,
  TEMPLATE_FONTS,
  TEMPLATE_LABELS,
  TEXT_LIMITS,
  TYPE_EFFECTS,
  WANTED_ISSUER_LAYOUTS,
  WANTED_LAYOUTS,
  type FontKey,
  type StudioCategory,
  type TemplateId,
} from "@/lib/studio/config";
import {
  defaultSide,
  designSummary,
  faceAspect,
  needsArtwork,
  sidesFor,
  templateNeedsPhoto,
  templateUsesPhoto,
  validateDesign,
  withTemplate,
  type DesignState,
  type SideDesign,
  type SideId,
} from "@/lib/studio/design";
import { renderSide } from "@/lib/studio/render";
import { cn, formatPrice } from "@/lib/utils";
import { ArtworkDrop } from "./artwork-drop";
import { FieldLabel, Segmented, Slider, StepSection, SwatchPicker, TextField } from "./controls";
import { FlatPreview, SceneBoundary } from "./flat-preview";
import { cssFontFamilies, resolveFontFamilies } from "./fonts";
import { ReviewSheet } from "./review-sheet";
import type { ViewCommand } from "./scene/studio-scene";

const loadScene = () => import("./scene/studio-scene");
const StudioScene = dynamic(loadScene, { ssr: false, loading: () => null });

/** Long edge of the preview canvases (px). Plenty for the on-screen 3D preview, cheap to redraw per keystroke. */
const PREVIEW_EDGE = { sheet: 1200, hexagon: 1200, card: 800 } as const;

export type StudioVariant = { id: string; name: string; options: Record<string, string>; price: number | null; trackStock: boolean; stock: number };
export type StudioProduct = { id: string; slug: string; name: string; basePrice: number | null; imageUrl: string | null; variants: StudioVariant[]; offers: string[] };

type Art = Record<SideId, LoadedArtwork | null>;
type Flags = Record<SideId, boolean>;

/** Unique id for a bag line (called from click handlers only). */
function newDesignId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 12) : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function optionKeys(p: StudioProduct) {
  return [...new Set(p.variants.flatMap((v) => Object.keys(v.options)))];
}
function defaultOptions(p: StudioProduct) {
  const first = p.variants.find((v) => (v.price ?? p.basePrice) !== null) ?? p.variants[0];
  return { ...(first?.options ?? {}) };
}
function findVariant(p: StudioProduct, options: Record<string, string>) {
  return p.variants.find((v) => Object.entries(v.options).every(([k, val]) => options[k] === val)) ?? p.variants[0] ?? null;
}
function priceOf(p: StudioProduct, v: StudioVariant | null) {
  return v?.price ?? p.basePrice;
}
function fromPriceOf(p: StudioProduct) {
  const prices = p.variants.map((v) => v.price ?? p.basePrice).filter((x): x is number => x !== null);
  return prices.length ? Math.min(...prices) : null;
}

function newDesign(cat: StudioCategory, product: StudioProduct): DesignState {
  return {
    categoryId: cat.id,
    productSlug: product.slug,
    options: defaultOptions(product),
    orientation: "portrait",
    sides: { front: defaultSide(cat.templates[0]), back: defaultSide(cat.templates[1] ?? cat.templates[0]) },
    notes: "",
  };
}

export function Studio({ products }: { products: StudioProduct[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const { addItem, closeDrawer } = useCart();
  const root = useRef<HTMLDivElement>(null);

  const bySlug = useMemo(() => new Map(products.map((p) => [p.slug, p])), [products]);
  const categories = useMemo(
    () =>
      STUDIO_CATEGORIES.map((c) => ({ ...c, products: c.products.filter((s) => bySlug.has(s) && fromPriceOf(bySlug.get(s)!) !== null) })).filter(
        (c) => c.products.length > 0,
      ),
    [bySlug],
  );

  const [design, setDesign] = useState<DesignState | null>(() => {
    const wantCat = params.get("category");
    const wantProduct = params.get("product");
    const cat =
      categories.find((c) => c.id === wantCat) ?? (wantProduct ? categories.find((c) => c.products.includes(wantProduct)) : undefined) ?? categories[0];
    if (!cat) return null;
    const slug = wantProduct && cat.products.includes(wantProduct) ? wantProduct : cat.products[0];
    return newDesign(cat, bySlug.get(slug)!);
  });

  const [activeSide, setActiveSide] = useState<SideId>("front");
  const [art, setArt] = useState<Art>({ front: null, back: null });
  const [sendLater, setSendLater] = useState<Flags>({ front: false, back: false });
  const [quantity, setQuantity] = useState(1);
  const [view, setView] = useState<ViewCommand>({ kind: "front", n: 0 });
  const [inspect, setInspect] = useState(false);
  const [pulse, setPulse] = useState(0);
  const [version, setVersion] = useState(0);
  const [fontTick, setFontTick] = useState(0);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [canvases] = useState(() => (typeof document === "undefined" ? null : { front: document.createElement("canvas"), back: document.createElement("canvas") }));

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    const id = requestAnimationFrame(sync);
    mq.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(id);
      mq.removeEventListener("change", sync);
    };
  }, []);

  const category = categories.find((c) => c.id === design?.categoryId) ?? categories[0];
  const product = design ? bySlug.get(design.productSlug) ?? null : null;
  const shape = design ? PRINT_SHAPES[design.productSlug] : null;
  const variant = product && design ? findVariant(product, design.options) : null;
  const unitPrice = product ? priceOf(product, variant) : null;
  const sides = design ? sidesFor(design.productSlug) : (["front"] as SideId[]);
  const side = design ? design.sides[sides.includes(activeSide) ? activeSide : "front"] : null;
  const sideId: SideId = sides.includes(activeSide) ? activeSide : "front";
  const aspect = design ? faceAspect(design.productSlug, design.orientation) : 1;

  const artInfo = { front: art.front?.info ?? null, back: art.back?.info ?? null };
  const errors = design ? validateDesign(design, artInfo, sendLater) : [];
  const summary = design ? designSummary(design, artInfo, sendLater) : [];

  // Load only the fonts this design draws with (nothing else is downloaded), then redraw.
  const usedFonts = design
    ? [
        ...new Set<FontKey>([
          "montserrat",
          "inter",
          ...sides.flatMap((s): FontKey[] => {
            const sd = design.sides[s];
            if (sd.template === "wanted") {
              if (sd.layout === "modern") return ["bebas"];
              if (sd.layout === "swords") return ["playfair"];
              if (sd.layout === "grand") return ["playfair", "caveat", "bebas"];
              return ["rye", "playfair"];
            }
            if (sd.template === "quote") return [sd.font, "playfair"];
            return sd.text1.trim() ? [sd.font] : [];
          }),
        ]),
      ].join(",")
    : "";
  useEffect(() => {
    if (!usedFonts) return;
    const fams = resolveFontFamilies();
    let alive = true;
    Promise.all(
      (usedFonts.split(",") as FontKey[]).flatMap((k) => {
        const f = FONT_OPTIONS[k];
        const loads = [document.fonts.load(`${f.style ?? "normal"} ${f.weight} 40px ${fams[k]}`, "Aa")];
        if (k === "montserrat") loads.push(document.fonts.load(`800 40px ${fams[k]}`, "Aa"));
        if (k === "playfair") loads.push(document.fonts.load(`700 40px ${fams[k]}`, "Aa"), document.fonts.load(`900 40px ${fams[k]}`, "Aa"));
        return loads;
      }),
    )
      .catch(() => undefined)
      .then(() => alive && setFontTick((t) => t + 1));
    return () => {
      alive = false;
    };
  }, [usedFonts]);

  // Draw the print faces (at most once per frame), redrawing only the side(s) whose inputs changed.
  const drawn = useRef<Record<SideId, unknown[] | null>>({ front: null, back: null });
  useEffect(() => {
    if (!canvases || !design) return;
    const id = requestAnimationFrame(() => {
      const fonts = resolveFontFamilies();
      const long = PREVIEW_EDGE[shape?.kind ?? "sheet"];
      const w = aspect < 1 ? Math.round(long * aspect) : long;
      const h = aspect < 1 ? long : Math.round(long / aspect);
      const safeTop = shape?.kind === "card" && design.options.Chain === "With chain" ? 0.13 : 0;
      let changed = false;
      for (const s of sidesFor(design.productSlug)) {
        const sd = design.sides[s];
        const a = templateUsesPhoto(sd.template) ? art[s] : null;
        const later = sendLater[s] && templateNeedsPhoto(sd.template);
        const inputs = [sd, a, later, w, h, safeTop, fontTick];
        const prev = drawn.current[s];
        if (prev && prev.length === inputs.length && prev.every((v, i) => v === inputs[i])) continue;
        drawn.current[s] = inputs;
        const c = canvases[s];
        // Resizing a canvas reallocates it, so only do it when the size really changes.
        if (c.width !== w || c.height !== h) {
          c.width = w;
          c.height = h;
        }
        const ctx = c.getContext("2d");
        if (!ctx) continue;
        renderSide(
          ctx,
          w,
          h,
          sd,
          {
            fonts,
            image: a?.image ?? null,
            imageW: a?.width ?? 0,
            imageH: a?.height ?? 0,
            placeholder: a && !a.info.previewable ? `PDF · ${a.info.name}` : later ? "Sending on WhatsApp" : null,
          },
          { safeTop },
        );
        changed = true;
      }
      if (changed) setVersion((v) => v + 1);
    });
    return () => cancelAnimationFrame(id);
  }, [canvases, design, art, sendLater, fontTick, aspect, shape?.kind]);

  // Start the 3D preview once the page has painted and the browser is idle; the flat preview shows meanwhile.
  const [show3d, setShow3d] = useState(false);
  useEffect(() => {
    void loadScene(); // start downloading the 3D code right away
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = ric(() => setShow3d(true), { timeout: 900 });
    return () => cancel(id);
  }, []);

  // Entrance choreography.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from("[data-anim='kicker']", { y: 16, autoAlpha: 0, duration: 0.6 })
          .from("[data-anim='title'] > span", { yPercent: 110, duration: 0.9, stagger: 0.08 }, "<0.05")
          .from("[data-anim='progress']", { autoAlpha: 0, x: 20, duration: 0.6 }, "<0.2")
          .from("[data-anim='rail'] > li", { y: 24, autoAlpha: 0, duration: 0.6, stagger: 0.05 }, "<0.1")
          .from("[data-anim='stage']", { autoAlpha: 0, scale: 0.97, duration: 1 }, "<0.1")
          .from("[data-anim='panel']", { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, "<0.15");
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  if (!design || !product || !shape || !side || !category) {
    return (
      <div className="bg-[#0b0b0c] px-6 py-32 text-center text-white">
        <p className="font-display text-2xl font-black">The studio is getting ready.</p>
        <p className="mt-2 text-white/60">Custom products haven&apos;t been priced yet. Please check back soon.</p>
      </div>
    );
  }

  /* ───────────── state helpers ───────────── */

  const updateSide = (patch: Partial<SideDesign>, target: SideId = sideId) =>
    setDesign((d) => (d ? { ...d, sides: { ...d.sides, [target]: { ...d.sides[target], ...patch } } } : d));

  const pickCategory = (c: (typeof categories)[number]) => {
    if (c.id === design.categoryId) return;
    const slug = c.products.includes(design.productSlug) ? design.productSlug : c.products[0];
    const next = newDesign(c, bySlug.get(slug)!);
    next.orientation = PRINT_SHAPES[slug]?.canRotate ? design.orientation : "portrait";
    setDesign(next);
    setActiveSide("front");
    setView({ kind: "front", n: view.n + 1 });
    setTriedSubmit(false);
  };

  const pickProduct = (slug: string) => {
    if (slug === design.productSlug) return;
    const p = bySlug.get(slug)!;
    setDesign({ ...design, productSlug: slug, options: defaultOptions(p), orientation: PRINT_SHAPES[slug]?.canRotate ? design.orientation : "portrait" });
    if (!sidesFor(slug).includes(activeSide)) setActiveSide("front");
    setView({ kind: "front", n: view.n + 1 });
  };

  const pickSide = (s: SideId) => {
    setActiveSide(s);
    setView({ kind: s, n: view.n + 1 });
  };

  const setArtFor = (s: SideId, a: LoadedArtwork | null) => {
    setArt((prev) => ({ ...prev, [s]: a }));
    if (a) setPulse((p) => p + 1);
  };

  const openReview = () => {
    setTriedSubmit(true);
    if (errors.length) {
      root.current?.querySelector<HTMLElement>("[data-studio-errors]")?.focus();
      return;
    }
    setReviewOpen(true);
  };

  const snapshot = (s: SideId, maxEdge: number) => {
    const c = canvases?.[s];
    if (!c || !c.width) return null;
    const scale = maxEdge / Math.max(c.width, c.height);
    const t = document.createElement("canvas");
    t.width = Math.round(c.width * scale);
    t.height = Math.round(c.height * scale);
    t.getContext("2d")?.drawImage(c, 0, 0, t.width, t.height);
    try {
      return t.toDataURL("image/jpeg", 0.85);
    } catch {
      return null;
    }
  };

  const addToBag = (buyNow: boolean) => {
    if (!variant || errors.length) return;
    const spec: Record<string, unknown> = {
      category: design.categoryId,
      product: design.productSlug,
      options: design.options,
      orientation: shape.canRotate ? design.orientation : undefined,
      sides: Object.fromEntries(
        sides.map((s) => {
          const sd = design.sides[s];
          const artwork = templateUsesPhoto(sd.template) ? art[s]?.info.name ?? (sendLater[s] && templateNeedsPhoto(sd.template) ? "send-on-whatsapp" : null) : null;
          return [s, { ...sd, artwork }];
        }),
      ),
      notes: design.notes || undefined,
    };
    addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantId: variant.id,
      variantName: variant.name,
      promoGroup: null,
      imageUrl: product.imageUrl,
      unitPrice,
      quantity,
      design: {
        id: newDesignId(),
        lines: summary,
        preview: snapshot("front", 320),
        needsArtwork: needsArtwork(design, artInfo, sendLater),
        spec,
      },
    });
    setReviewOpen(false);
    if (buyNow) {
      closeDrawer();
      router.push("/checkout");
    }
  };

  /* ───────────── render ───────────── */

  const optKeys = optionKeys(product);
  const templates = category.templates;
  const progress = reviewOpen ? 3 : errors.length === 0 ? 2 : 1;
  const longEdgeCm = Math.max(shape.widthCm, shape.heightCm);
  const total = unitPrice !== null ? unitPrice * quantity : null;

  return (
    <div ref={root} className="studio-root relative isolate overflow-clip bg-[#0b0b0c] text-white" data-studio-bar>
      {/* ambient glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_70%_20%,rgba(230,62,38,0.18),transparent_70%),radial-gradient(40%_40%_at_10%_80%,rgba(255,255,255,0.05),transparent_70%)]" />

      {/* Intro + progress */}
      <div className="container-x flex flex-col gap-6 pb-6 pt-8 md:flex-row md:items-end md:justify-between md:pt-10">
        <div>
          <p data-anim="kicker" className="font-mono text-[0.7rem] uppercase tracking-[0.3em] text-peel">
            Customized
          </p>
          <h1 data-anim="title" className="mt-3 font-display text-[clamp(2.2rem,4.6vw,3.6rem)] font-black leading-[0.92] tracking-tight">
            <span className="block overflow-hidden pb-1">
              <span className="block">Design it.</span>
            </span>
            <span className="block overflow-hidden pb-1 text-white/45">
              <span className="block">We print it.</span>
            </span>
          </h1>
        </div>
        <ol data-anim="progress" className="flex w-full max-w-md items-center gap-3 md:w-auto" aria-label="Progress">
          {["Choose", "Design", "Review"].map((label, i) => {
            const state = i + 1 < progress ? "done" : i + 1 === progress ? "current" : "todo";
            return (
              <li key={label} className="flex flex-1 items-center gap-3 md:flex-none" aria-current={state === "current" ? "step" : undefined}>
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full font-mono text-[0.7rem] transition-colors duration-500",
                    state === "todo" ? "bg-white/[0.06] text-white/40" : state === "current" ? "bg-peel text-white" : "bg-white text-ink",
                  )}
                >
                  {i + 1}
                </span>
                <span className={cn("text-xs font-semibold uppercase tracking-[0.14em]", state === "todo" ? "text-white/35" : "text-white")}>{label}</span>
                {i < 2 && (
                  <span className="relative hidden h-px w-10 overflow-hidden bg-white/15 md:block">
                    <span className="absolute inset-y-0 left-0 bg-peel transition-[width] duration-700 ease-out" style={{ width: i + 1 < progress ? "100%" : "0%" }} />
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Category rail */}
      <nav aria-label="What are you making?" className="container-x">
        <ul data-anim="rail" className="no-scrollbar -mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-2">
          {categories.map((c, i) => {
            const active = c.id === category.id;
            return (
              <li key={c.id} className="snap-start">
                <button
                  type="button"
                  onClick={() => pickCategory(c)}
                  aria-pressed={active}
                  className={cn(
                    "group relative flex min-w-[10.5rem] flex-col items-start overflow-hidden rounded-2xl px-4 pb-3.5 pt-3 text-left ring-1 transition-[background-color,box-shadow,transform] duration-300",
                    active ? "bg-white text-ink ring-white" : "bg-white/[0.03] text-white ring-white/10 hover:-translate-y-0.5 hover:bg-white/[0.07]",
                  )}
                >
                  <span className={cn("font-mono text-[0.65rem]", active ? "text-peel" : "text-white/40")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="mt-2 font-display text-[0.95rem] font-extrabold leading-tight">{c.name}</span>
                  <span className={cn("mt-0.5 text-[0.7rem]", active ? "text-ink/60" : "text-white/45")}>{c.hint}</span>
                  <span className={cn("absolute bottom-0 left-0 h-[3px] bg-peel transition-[width] duration-500 ease-out", active ? "w-full" : "w-0 group-hover:w-6")} />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Studio */}
      <div className="container-x grid gap-6 pb-28 pt-4 lg:grid-cols-[minmax(320px,380px)_minmax(0,1fr)] lg:pb-16 xl:grid-cols-[360px_minmax(0,1fr)_290px]">
        {/* Stage */}
        <section
          data-anim="stage"
          aria-label="Live 3D preview"
          className="sticky top-16 z-10 -mx-4 h-[44svh] min-h-[300px] sm:mx-0 lg:top-24 lg:order-2 lg:h-[calc(100svh-8rem)] lg:max-h-[760px]"
        >
          <div className="relative h-full overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#2a2a2e_0%,#151517_55%,#0e0e10_100%)] ring-1 ring-white/10 sm:rounded-[1.75rem]">
            {!show3d && <FlatPreview source={canvases?.front ?? null} version={version} />}
            <SceneBoundary fallback={<FlatPreview source={canvases?.front ?? null} version={version} />}>
              {show3d && <StudioScene
                kind={shape.kind}
                aspect={aspect}
                chain={design.options.Chain === "With chain"}
                laminated={design.options.Finish === "Laminated"}
                front={canvases?.front ?? null}
                back={shape.twoSided ? canvases?.back ?? null : null}
                version={version}
                view={view}
                inspect={inspect}
                pulse={pulse}
                reducedMotion={reducedMotion}
              />}
            </SceneBoundary>

            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-5">
              <div>
                <p className="font-display text-sm font-extrabold">{product.name}</p>
                <p className="text-xs text-white/50">{[shape.sizeLabel, variant && variant.name !== "Standard" ? variant.name : null].filter(Boolean).join(" · ") || TEMPLATE_LABELS[side.template]}</p>
              </div>
              <button
                type="button"
                onClick={() => setInspect((v) => !v)}
                aria-pressed={inspect}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur transition hover:bg-white/20"
              >
                {inspect ? <Minimize2 className="size-3.5" aria-hidden /> : <Maximize2 className="size-3.5" aria-hidden />}
                {inspect ? "Full view" : "Inspect"}
              </button>
            </div>

            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 p-3 sm:p-5">
              <div className="flex items-center gap-1 rounded-full bg-black/45 p-1 ring-1 ring-white/10 backdrop-blur-md">
                <StageButton label="Rotate left" onClick={() => setView({ kind: "left", n: view.n + 1 })}>
                  <RotateCcw className="size-4" />
                </StageButton>
                <StageButton label="Show front" active={view.kind === "front"} onClick={() => pickSide("front")} text="Front" />
                <StageButton
                  label={shape.twoSided ? "Show back" : "Show back of the print"}
                  active={view.kind === "back"}
                  onClick={() => (shape.twoSided ? pickSide("back") : setView({ kind: "back", n: view.n + 1 }))}
                  text="Back"
                />
                <StageButton label="Rotate right" onClick={() => setView({ kind: "right", n: view.n + 1 })}>
                  <RotateCw className="size-4" />
                </StageButton>
                <StageButton label="Spin 360°" onClick={() => setView({ kind: "spin", n: view.n + 1 })}>
                  <Repeat2 className="size-4" />
                </StageButton>
              </div>
              <p className="hidden text-[0.7rem] text-white/40 sm:block">Drag to rotate · {shape.kind === "sheet" ? "Frame not included" : shape.kind === "card" ? "Printed both sides" : "Hexagon cut"}</p>
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            Preview of your {product.name}: {summary.slice(0, 3).join(". ")}
          </p>
        </section>

        {/* Controls */}
        <div data-anim="panel" className="lg:order-1">
          <AnimatePresence mode="wait" initial={false}>
            <m.div key={category.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
              <StepSection n="01" title="Print on">
                <div className="grid grid-cols-2 gap-2">
                  {category.products.map((slug) => {
                    const p = bySlug.get(slug)!;
                    const sh = PRINT_SHAPES[slug];
                    const active = slug === design.productSlug;
                    const from = fromPriceOf(p);
                    return (
                      <button
                        key={slug}
                        type="button"
                        aria-pressed={active}
                        onClick={() => pickProduct(slug)}
                        className={cn(
                          "flex flex-col items-start rounded-xl px-3.5 py-3 text-left ring-1 transition-[background-color,box-shadow] duration-200",
                          active ? "bg-peel text-white ring-peel shadow-[0_10px_30px_-12px_rgba(230,62,38,0.8)]" : "bg-white/[0.04] ring-white/10 hover:bg-white/[0.08]",
                          category.products.length === 1 && "col-span-2",
                        )}
                      >
                        <ShapeGlyph kind={sh.kind} active={active} />
                        <span className="mt-2 font-display text-sm font-extrabold leading-tight">{p.name.replace(/^Custom /, "")}</span>
                        <span className={cn("text-[0.7rem]", active ? "text-white/80" : "text-white/45")}>
                          {sh.sizeLabel ? `${sh.sizeLabel.split(" · ")[0]} · ` : ""}
                          {from !== null ? `${p.variants.length > 1 ? "from " : ""}${formatPrice(from)}` : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {shape.canRotate && (
                  <Segmented
                    label="Orientation"
                    value={design.orientation}
                    onChange={(v) => setDesign({ ...design, orientation: v })}
                    options={[
                      { value: "portrait", label: "Portrait" },
                      { value: "landscape", label: "Landscape" },
                    ]}
                  />
                )}
                {optKeys.map((key) => {
                  const values = [...new Set(product.variants.map((v) => v.options[key]).filter(Boolean))];
                  return (
                    <div key={key}>
                      <FieldLabel>{key}</FieldLabel>
                      <Segmented
                        label={key}
                        value={design.options[key] ?? values[0]}
                        onChange={(v) => setDesign({ ...design, options: { ...design.options, [key]: v } })}
                        options={values.map((val) => {
                          const v = findVariant(product, { ...design.options, [key]: val });
                          const price = v ? priceOf(product, v) : null;
                          return { value: val, label: val, sub: price !== null ? formatPrice(price) : undefined };
                        })}
                      />
                    </div>
                  );
                })}
              </StepSection>

              {(sides.length > 1 || templates.length > 1) && (
                <StepSection n="02" title={sides.length > 1 ? "Sides" : "Style"}>
                  {sides.length > 1 && (
                    <Segmented
                      label="Side to edit"
                      value={sideId}
                      onChange={pickSide}
                      options={sides.map((s) => ({ value: s, label: s === "front" ? "Front side" : "Back side", sub: TEMPLATE_LABELS[design.sides[s].template] }))}
                    />
                  )}
                  {templates.length > 1 && (
                    <div>
                      <FieldLabel>{sides.length > 1 ? `${sideId === "front" ? "Front" : "Back"} style` : "Style"}</FieldLabel>
                      <Segmented<TemplateId>
                        label="Design style"
                        size="sm"
                        value={side.template}
                        onChange={(t) => updateSide(withTemplate(side, t))}
                        options={templates.map((t) => ({ value: t, label: TEMPLATE_LABELS[t] }))}
                      />
                    </div>
                  )}
                </StepSection>
              )}

              <AnimatePresence mode="wait" initial={false}>
                <m.div key={`${sideId}-${side.template}`} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.22 }}>
                  <StepSection n={sides.length > 1 || templates.length > 1 ? "03" : "02"} title={`Design · ${TEMPLATE_LABELS[side.template]}`}>
                    <DesignControls
                      side={side}
                      sideId={sideId}
                      update={updateSide}
                      artwork={art[sideId]}
                      setArtwork={(a) => setArtFor(sideId, a)}
                      sendLater={sendLater[sideId]}
                      setSendLater={(v) => setSendLater((f) => ({ ...f, [sideId]: v }))}
                      longEdgeCm={longEdgeCm}
                    />
                  </StepSection>
                </m.div>
              </AnimatePresence>

              <StepSection n={sides.length > 1 || templates.length > 1 ? "04" : "03"} title="Quantity & notes">
                <div className="flex items-center justify-between gap-4">
                  <FieldLabel>Quantity</FieldLabel>
                  <QtyStepper value={quantity} onChange={setQuantity} />
                </div>
                <TextField
                  label="Special instructions (optional)"
                  value={design.notes}
                  max={TEXT_LIMITS.notes}
                  multiline
                  placeholder="e.g. Crop out the background, keep the date small…"
                  onChange={(v) => setDesign({ ...design, notes: v })}
                />
              </StepSection>
            </m.div>
          </AnimatePresence>
        </div>

        {/* Summary (desktop) */}
        <aside data-anim="panel" className="hidden xl:order-3 xl:block">
          <div className="sticky top-24">
            <SummaryCard
              productName={product.name}
              variantName={variant?.name ?? ""}
              lines={summary}
              unitPrice={unitPrice}
              quantity={quantity}
              offers={product.offers}
              errors={triedSubmit ? errors : []}
              onReview={openReview}
            />
          </div>
        </aside>
        <div className="lg:col-span-2 lg:order-4 xl:hidden">
          <div className="hidden lg:block">
            <SummaryCard
              productName={product.name}
              variantName={variant?.name ?? ""}
              lines={summary}
              unitPrice={unitPrice}
              quantity={quantity}
              offers={product.offers}
              errors={triedSubmit ? errors : []}
              onReview={openReview}
              wide
            />
          </div>
          {triedSubmit && errors.length > 0 && (
            <div data-studio-errors tabIndex={-1} className="rounded-xl bg-peel/10 p-3 text-xs text-peel ring-1 ring-peel/40 lg:hidden">
              {errors.map((e) => (
                <p key={e}>{e}</p>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#0b0b0c]/90 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-white/55">
              {product.name} · ×{quantity}
            </p>
            <p className="font-mono text-lg font-bold">{total !== null ? formatPrice(total) : "—"}</p>
          </div>
          <button type="button" onClick={openReview} className="inline-flex h-12 items-center gap-2 rounded-full bg-peel px-6 font-display text-sm font-bold text-white shadow-[0_10px_30px_-10px_rgba(230,62,38,0.9)] active:scale-[0.98]">
            <Eye className="size-4" aria-hidden />
            Review design
          </button>
        </div>
      </div>

      <ReviewSheet
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        productName={product.name}
        variantName={variant && variant.name !== "Standard" ? variant.name : null}
        lines={summary}
        previews={reviewOpen ? sides.map((s) => ({ side: s, src: snapshot(s, 900) })) : []}
        unitPrice={unitPrice}
        quantity={quantity}
        setQuantity={setQuantity}
        offers={product.offers}
        needsArtwork={needsArtwork(design, artInfo, sendLater)}
        onAdd={() => addToBag(false)}
        onBuyNow={() => addToBag(true)}
      />
    </div>
  );
}

/* ───────────────────────── pieces ───────────────────────── */

function StageButton({ label, onClick, children, text, active }: { label: string; onClick: () => void; children?: ReactNode; text?: string; active?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "grid h-9 min-w-9 place-items-center rounded-full px-2.5 text-xs font-semibold transition-colors",
        active ? "bg-white text-ink" : "text-white/80 hover:bg-white/15 hover:text-white",
      )}
    >
      {children ?? text}
    </button>
  );
}

function ShapeGlyph({ kind, active }: { kind: string; active: boolean }) {
  const stroke = active ? "#fff" : "rgba(255,255,255,0.55)";
  return (
    <svg viewBox="0 0 28 28" className="size-6" aria-hidden>
      {kind === "hexagon" ? (
        <path d="M14 2 25 8v12l-11 6-11-6V8z" fill="none" stroke={stroke} strokeWidth="1.6" />
      ) : kind === "card" ? (
        <>
          <rect x="7" y="5" width="14" height="21" rx="2.5" fill="none" stroke={stroke} strokeWidth="1.6" />
          <circle cx="14" cy="8.5" r="1.4" fill="none" stroke={stroke} strokeWidth="1.2" />
          <ellipse cx="14" cy="4.2" rx="2.6" ry="3.4" fill="none" stroke={stroke} strokeWidth="1.2" />
        </>
      ) : (
        <rect x="6" y="3" width="16" height="22" rx="1" fill="none" stroke={stroke} strokeWidth="1.6" />
      )}
    </svg>
  );
}

function QtyStepper({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="inline-flex items-center rounded-full bg-white/[0.05] ring-1 ring-white/10">
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} className="grid size-10 place-items-center rounded-l-full text-lg hover:bg-white/10" aria-label="Decrease quantity">
        −
      </button>
      <span className="min-w-9 text-center font-mono text-sm font-bold" aria-live="polite">
        {value}
      </span>
      <button type="button" onClick={() => onChange(Math.min(50, value + 1))} className="grid size-10 place-items-center rounded-r-full text-lg hover:bg-white/10" aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}

function SummaryCard({
  productName,
  variantName,
  lines,
  unitPrice,
  quantity,
  offers,
  errors,
  onReview,
  wide,
}: {
  productName: string;
  variantName: string;
  lines: string[];
  unitPrice: number | null;
  quantity: number;
  offers: string[];
  errors: string[];
  onReview: () => void;
  wide?: boolean;
}) {
  return (
    <div className={cn("rounded-[1.5rem] bg-white/[0.04] p-5 ring-1 ring-white/10", wide && "grid gap-6 md:grid-cols-[1fr_auto] md:items-end")}>
      <div>
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-white/40">Your design</p>
        <p className="mt-2 font-display text-lg font-extrabold leading-tight">{productName}</p>
        {variantName && variantName !== "Standard" && <p className="text-xs text-white/50">{variantName}</p>}
        <ul className="mt-4 space-y-1.5 text-xs text-white/60">
          {lines.slice(0, wide ? 4 : 7).map((l) => (
            <li key={l} className="line-clamp-2 border-l border-white/15 pl-2.5">
              {l}
            </li>
          ))}
        </ul>
        {offers.length > 0 && (
          <p className="mt-4 rounded-lg bg-peel/10 px-3 py-2 text-xs font-semibold text-[#ff8a75] ring-1 ring-peel/30">Offer: {offers.join(" · ")} — applied in your bag</p>
        )}
      </div>
      <div className={cn(!wide && "mt-5 border-t border-white/10 pt-4")}>
        <div className="flex items-baseline justify-between gap-6">
          <span className="text-xs text-white/50">
            {unitPrice !== null ? `${formatPrice(unitPrice)} × ${quantity}` : "Price unavailable"}
          </span>
          <span className="font-mono text-2xl font-bold">{unitPrice !== null ? formatPrice(unitPrice * quantity) : "—"}</span>
        </div>
        {errors.length > 0 && (
          <div data-studio-errors tabIndex={-1} className="mt-3 space-y-1 rounded-lg bg-peel/10 p-3 text-xs text-[#ff8a75] ring-1 ring-peel/30 outline-none">
            {errors.map((e) => (
              <p key={e}>{e}</p>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={onReview}
          className="group mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-peel px-6 font-display text-sm font-bold text-white shadow-[0_12px_32px_-12px_rgba(230,62,38,0.9)] transition hover:bg-[#f0472e] active:scale-[0.99]"
        >
          <ShoppingBag className="size-4 transition-transform group-hover:-rotate-6" aria-hidden />
          Review & add to bag
        </button>
        <p className="mt-2 text-center text-[0.7rem] text-white/35">Cash on Delivery · prices confirmed at checkout</p>
      </div>
    </div>
  );
}

function DesignControls({
  side,
  sideId,
  update,
  artwork,
  setArtwork,
  sendLater,
  setSendLater,
  longEdgeCm,
}: {
  side: SideDesign;
  sideId: SideId;
  update: (patch: Partial<SideDesign>) => void;
  artwork: LoadedArtwork | null;
  setArtwork: (a: LoadedArtwork | null) => void;
  sendLater: boolean;
  setSendLater: (v: boolean) => void;
  longEdgeCm: number;
}) {
  const t = side.template;
  const usesPhoto = templateUsesPhoto(t);
  const showPhotoAdjust = usesPhoto && artwork?.info.previewable;
  const fonts = TEMPLATE_FONTS[t];
  const bgs = TEMPLATE_BACKGROUNDS[t];
  // Text styling shows for quotes and names, and for a photo once it has a caption.
  const hasCaption = t === "quote" || t === "type" || (t === "photo" && side.text1.trim() !== "");
  void sideId;

  return (
    <>
      {usesPhoto && (
        <ArtworkDrop
          label={t === "wanted" ? "Their photo" : "Your photo"}
          artwork={artwork}
          onChange={setArtwork}
          printLongEdgeCm={longEdgeCm}
          sendLater={sendLater}
          onSendLater={setSendLater}
        />
      )}

      {showPhotoAdjust && (
        <div className="space-y-4 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/10">
          <Segmented
            label="Photo fit"
            size="sm"
            value={side.photo.fit}
            onChange={(fit) => update({ photo: { ...side.photo, fit } })}
            options={[
              { value: "cover", label: "Fill" },
              { value: "contain", label: "Fit whole photo" },
            ]}
          />
          <Slider label="Zoom" value={side.photo.zoom} min={0.6} max={3} step={0.05} format={(v) => `${v.toFixed(2)}×`} onChange={(zoom) => update({ photo: { ...side.photo, zoom } })} />
          <div className="grid grid-cols-2 gap-4">
            <Slider label="Left / right" value={side.photo.x} min={-1} max={1} step={0.02} format={(v) => (v === 0 ? "centre" : v.toFixed(2))} onChange={(x) => update({ photo: { ...side.photo, x } })} />
            <Slider label="Up / down" value={side.photo.y} min={-1} max={1} step={0.02} format={(v) => (v === 0 ? "centre" : v.toFixed(2))} onChange={(y) => update({ photo: { ...side.photo, y } })} />
          </div>
          <Segmented
            label="Photo tone"
            size="sm"
            value={side.photo.filter}
            onChange={(filter) => update({ photo: { ...side.photo, filter } })}
            options={[
              { value: "none", label: "Original" },
              { value: "mono", label: "B&W" },
              { value: "warm", label: "Vintage" },
            ]}
          />
          <button type="button" onClick={() => update({ photo: { ...side.photo, zoom: 1, x: 0, y: 0 } })} className="text-xs font-semibold text-white/50 underline-offset-4 hover:text-white hover:underline">
            Reset position
          </button>
        </div>
      )}

      <TextFields side={side} update={update} />

      {/* Caption styling only appears once there is a caption (so its fonts only load when needed). */}
      {hasCaption && fonts.length > 1 && (
        <fieldset>
          <legend className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-white/55">Font</legend>
          <div className="grid grid-cols-4 gap-2">
            {fonts.map((f) => {
              const opt = FONT_OPTIONS[f];
              const active = side.font === f;
              return (
                <label
                  key={f}
                  className={cn(
                    "flex cursor-pointer flex-col items-center gap-1 rounded-xl px-2 py-2.5 ring-1 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-peel",
                    active ? "bg-white text-ink ring-white" : "bg-white/[0.04] ring-white/10 hover:bg-white/[0.08]",
                  )}
                >
                  <input type="radio" name={`font-${t}`} checked={active} onChange={() => update({ font: f })} className="sr-only" />
                  <span className="text-xl leading-none" style={{ fontFamily: cssFontFamilies[f], fontWeight: opt.weight, fontStyle: opt.style ?? "normal" }}>
                    Aa
                  </span>
                  <span className={cn("text-[0.65rem]", active ? "text-ink/60" : "text-white/45")}>{opt.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {hasCaption && (
        <div>
          <FieldLabel>Alignment</FieldLabel>
          <Segmented
            label="Text alignment"
            size="sm"
            value={side.align}
            onChange={(align) => update({ align })}
            options={[
              { value: "left", label: <AlignLeft className="size-4" aria-label="Left" /> },
              { value: "center", label: <AlignCenter className="size-4" aria-label="Centre" /> },
              { value: "right", label: <AlignRight className="size-4" aria-label="Right" /> },
            ]}
          />
        </div>
      )}

      {t === "type" && (
        <div>
          <FieldLabel>Effect</FieldLabel>
          <Segmented label="Text effect" size="sm" value={side.effect} onChange={(effect) => update({ effect })} options={TYPE_EFFECTS.map((e) => ({ value: e.id, label: e.label }))} />
        </div>
      )}

      {t === "wanted" && (
        <div>
          <FieldLabel>Layout</FieldLabel>
          <Segmented
            label="Poster layout"
            size="sm"
            value={side.layout}
            onChange={(layout) => update({ layout, bg: WANTED_LAYOUTS.find((l) => l.id === layout)?.bg ?? side.bg })}
            options={WANTED_LAYOUTS.map((l) => ({ value: l.id, label: l.label }))}
          />
        </div>
      )}

      {bgs.length > 1 && t === "wanted" ? (
        <SwatchPicker label="Poster colour" value={side.bg} options={bgs.map((id) => BACKGROUNDS[id])} onChange={(bg) => update({ bg })} />
      ) : bgs.length > 1 && (
        <SwatchPicker label="Background" value={side.bg} options={bgs.map((id) => BACKGROUNDS[id])} onChange={(bg) => update({ bg, ink: defaultInkFor(bg) })} />
      )}

      {hasCaption && (
        <SwatchPicker label="Text colour" value={side.ink} options={INK_CHOICES.map((id) => ({ id, label: INKS[id].label, swatch: INKS[id].color }))} onChange={(ink) => update({ ink })} />
      )}
    </>
  );
}

const INK_CHOICES = ["ink", "white", "peel", "gold", "cream", "brown"];

function TextFields({ side, update }: { side: SideDesign; update: (patch: Partial<SideDesign>) => void }) {
  if (side.template === "photo") {
    return <TextField label="Caption (optional)" value={side.text1} max={60} placeholder="e.g. Karachi, 2026" onChange={(text1) => update({ text1 })} />;
  }
  const fam = cssFontFamilies[side.font];
  if (side.template === "quote") {
    return (
      <>
        <TextField label="Your quote" value={side.text1} max={TEXT_LIMITS.text1} multiline placeholder="Type the words you want on it" onChange={(text1) => update({ text1 })} fontFamily={fam} />
        <TextField label="Author (optional)" value={side.text2} max={50} placeholder="e.g. Allama Iqbal" onChange={(text2) => update({ text2 })} />
      </>
    );
  }
  if (side.template === "type") {
    return (
      <>
        <TextField label="Name or text" value={side.text1} max={40} placeholder="A name, a word, a vibe" onChange={(text1) => update({ text1 })} fontFamily={fam} />
        <TextField label="Small line (optional)" value={side.text2} max={40} placeholder="e.g. EST. 2004" onChange={(text2) => update({ text2 })} />
      </>
    );
  }
  return (
    <>
      <TextField label="Name" value={side.text1} max={28} placeholder="e.g. Hamza 'The Snacker'" onChange={(text1) => update({ text1 })} />
      <TextField label="Wanted for (optional)" value={side.text3} max={TEXT_LIMITS.text3} placeholder="e.g. stealing fries" onChange={(text3) => update({ text3 })} />
      <TextField label="Reward" value={side.text2} max={24} placeholder="Rs 1,000,000" onChange={(text2) => update({ text2 })} />
      {WANTED_ISSUER_LAYOUTS.includes(side.layout) && (
        <TextField label="Issued by" value={side.issuer} max={TEXT_LIMITS.issuer} placeholder="e.g. STICKSTORE" onChange={(issuer) => update({ issuer })} />
      )}
    </>
  );
}
