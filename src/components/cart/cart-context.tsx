"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { siteConfig } from "@/config/site";
import type { FillLine, FillOffer } from "@/lib/cart/fill-bag";
import type { StickerLine } from "@/lib/catalog/stickers";
import { pixelProducts, trackPixel } from "@/lib/meta-pixel";
import type { CartEvaluation as EngineEvaluation } from "@/lib/promotions/engine";

type CartEvaluation = EngineEvaluation & { fill?: FillOffer[]; topUp?: StickerLine[] };

/** A design made in the Studio. The photo itself is sent on WhatsApp; this is what to print. */
export type CartDesign = {
  id: string;
  /** Human-readable choices (shown in the bag and on the order). */
  lines: string[];
  /** Small JPEG data URL of the front face, for the bag only (never sent to the server). */
  preview: string | null;
  /** The customer still has to send a photo/file on WhatsApp. */
  needsArtwork: boolean;
  /** Machine-readable design so the print team can rebuild it exactly. */
  spec: Record<string, unknown>;
};

export type CartItem = {
  key: string;
  productId: string;
  productSlug: string;
  productName: string;
  variantId: string;
  variantName: string;
  promoGroup: string | null;
  imageUrl: string | null;
  unitPrice: number | null;
  quantity: number;
  design?: CartDesign;
};

const STORAGE_KEY = "stickstore_bag_v1";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let cacheRaw: string | null | undefined;
let cacheParsed: CartItem[] = EMPTY;

function readStorage(): CartItem[] {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cacheRaw) return cacheParsed;
    cacheRaw = raw;
    const parsed = raw ? JSON.parse(raw) : EMPTY;
    cacheParsed = Array.isArray(parsed) ? parsed : EMPTY;
    return cacheParsed;
  } catch {
    return EMPTY;
  }
}

function writeStorage(next: CartItem[]) {
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cacheRaw = raw;
    cacheParsed = next;
  } catch {
    cacheParsed = next;
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Adds to the bag line with the same key, or appends a new line. */
function mergeItem(bag: CartItem[], incoming: Omit<CartItem, "key">, key: string): CartItem[] {
  return bag.some((i) => i.key === key)
    ? bag.map((i) => (i.key === key ? { ...i, quantity: Math.min(500, i.quantity + incoming.quantity) } : i))
    : [...bag, { ...incoming, key, quantity: Math.min(500, Math.max(1, incoming.quantity)) }];
}

/** Tells Meta what went into the bag. */
function trackAdded(lines: Pick<CartItem, "productId" | "unitPrice" | "quantity">[]) {
  const priced = lines.every((l) => l.unitPrice !== null);
  const value = priced ? lines.reduce((sum, l) => sum + (l.unitPrice ?? 0) * l.quantity, 0) : null;
  trackPixel("AddToCart", pixelProducts(lines.map((l) => ({ id: l.productId, quantity: l.quantity })), value, siteConfig.currency));
}

type CartContextValue = {
  items: CartItem[];
  evaluation: CartEvaluation | null;
  isValidating: boolean;
  validationError: string | null;
  drawerOpen: boolean;
  /** Paid units in the bag */
  totalCount: number;
  /** Server-validated unlocked free units */
  freeCount: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  /** Adds to the bag and opens it; `quiet` leaves the customer where they are. */
  addItem: (item: Omit<CartItem, "key">, opts?: { quiet?: boolean }) => void;
  /** "Fill the rest for me": completes the bundle of this offer group. False if it didn't work. */
  fillGroup: (promoGroup: string) => Promise<boolean>;
  /** How many the last fill added, while the bag is still exactly as it left it. */
  lastFill: { count: number; undo: () => void } | null;
  addQuantityByProduct: (productId: string, delta: number) => void;
  updateQty: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  revalidate: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, readStorage, () => EMPTY);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [evaluationState, setEvaluationState] = useState<{
    signature: string;
    data: CartEvaluation | null;
    error: string | null;
  }>({ signature: "", data: null, error: null });
  const [nonce, setNonce] = useState(0);

  // Stable signature of `{ variantId, quantity }` sent to the server.
  const payloadSignature = useMemo(
    () => JSON.stringify(items.map((i) => ({ variantId: i.variantId, quantity: i.quantity }))),
    [items],
  );

  // Authoritative server-side cart + promotion validation whenever bag items change.
  useEffect(() => {
    if (items.length === 0) return;
    const controller = new AbortController();
    const requestSig = `${payloadSignature}#${nonce}`;

    fetch("/api/cart/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
      }),
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to validate bag.");
        return (await res.json()) as CartEvaluation;
      })
      .then((data) => {
        setEvaluationState({ signature: requestSig, data, error: null });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setEvaluationState((prev) => ({
          signature: requestSig,
          data: prev.data,
          error: "Could not refresh server pricing. Please try again.",
        }));
      });

    return () => controller.abort();
  }, [items, payloadSignature, nonce]);

  const currentSig = `${payloadSignature}#${nonce}`;
  const evaluation = items.length === 0 ? null : evaluationState.data;
  const isValidating = items.length > 0 && evaluationState.signature !== currentSig;
  const validationError = items.length === 0 ? null : evaluationState.error;

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const addItem = useCallback((incoming: Omit<CartItem, "key">, opts?: { quiet?: boolean }) => {
    // Each Studio design is its own bag line; plain products merge by variant.
    const base = incoming.variantId || incoming.productId;
    const key = incoming.design ? `${base}::${incoming.design.id}` : base;
    writeStorage(mergeItem(readStorage(), incoming, key));
    trackAdded([incoming]);
    if (!opts?.quiet) setDrawerOpen(true);
  }, []);

  const [filled, setFilled] = useState<{ before: CartItem[]; after: CartItem[]; count: number } | null>(null);
  const fillGroup = useCallback(async (promoGroup: string) => {
    try {
      const res = await fetch("/api/cart/fill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promoGroup, items: readStorage().map((i) => ({ variantId: i.variantId, quantity: i.quantity })) }),
      });
      const { lines } = (await res.json()) as { lines?: FillLine[] };
      if (!res.ok || !lines?.length) return false;
      const before = readStorage();
      const after = lines.reduce((bag, l) => mergeItem(bag, l, l.variantId), before);
      writeStorage(after);
      trackAdded(lines);
      setFilled({ before, after, count: lines.reduce((n, l) => n + l.quantity, 0) });
      return true;
    } catch {
      return false;
    }
  }, []);
  const lastFill = useMemo(
    () => (filled && filled.after === items ? { count: filled.count, undo: () => writeStorage(filled.before) } : null),
    [filled, items],
  );

  const addQuantityByProduct = useCallback((productId: string, delta: number) => {
    if (delta <= 0) return;
    const prev = readStorage();
    const target = prev.find((i) => i.productId === productId);
    if (!target) return;
    const next = prev.map((i) =>
      i.key === target.key ? { ...i, quantity: Math.min(500, i.quantity + delta) } : i,
    );
    writeStorage(next);
  }, []);

  const updateQty = useCallback((key: string, quantity: number) => {
    const prev = readStorage();
    const clamped = Math.min(500, Math.floor(quantity));
    const next =
      clamped <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, quantity: clamped } : i));
    writeStorage(next);
  }, []);

  const removeItem = useCallback((key: string) => {
    writeStorage(readStorage().filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => writeStorage(EMPTY), []);
  const revalidate = useCallback(() => setNonce((n) => n + 1), []);

  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const freeCount = evaluation?.totals.freeItemCount ?? 0;

  const value = useMemo(
    () => ({
      items,
      evaluation,
      isValidating,
      validationError,
      drawerOpen,
      totalCount,
      freeCount,
      openDrawer,
      closeDrawer,
      addItem,
      fillGroup,
      lastFill,
      addQuantityByProduct,
      updateQty,
      removeItem,
      clearCart,
      revalidate,
    }),
    [
      items,
      evaluation,
      isValidating,
      validationError,
      drawerOpen,
      totalCount,
      freeCount,
      openDrawer,
      closeDrawer,
      addItem,
      fillGroup,
      lastFill,
      addQuantityByProduct,
      updateQty,
      removeItem,
      clearCart,
      revalidate,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
