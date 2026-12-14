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
import type { CartEvaluation } from "@/lib/promotions/engine";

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
  addItem: (item: Omit<CartItem, "key">) => void;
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

  const addItem = useCallback((incoming: Omit<CartItem, "key">) => {
    const key = incoming.variantId || incoming.productId;
    const prev = readStorage();
    const existing = prev.find((i) => i.key === key);
    const next = existing
      ? prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(500, i.quantity + incoming.quantity) } : i))
      : [...prev, { ...incoming, key, quantity: Math.min(500, Math.max(1, incoming.quantity)) }];
    writeStorage(next);
    setDrawerOpen(true);
  }, []);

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
