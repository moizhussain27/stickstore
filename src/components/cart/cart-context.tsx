"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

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
  drawerOpen: boolean;
  totalCount: number;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, "key">) => void;
  updateQty: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, readStorage, () => EMPTY);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const addItem = useCallback((incoming: Omit<CartItem, "key">) => {
    const key = incoming.variantId || incoming.productId;
    const prev = readStorage();
    const existing = prev.find((i) => i.key === key);
    const next = existing
      ? prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + incoming.quantity } : i))
      : [...prev, { ...incoming, key }];
    writeStorage(next);
    setDrawerOpen(true);
  }, []);

  const updateQty = useCallback((key: string, quantity: number) => {
    const prev = readStorage();
    const next =
      quantity <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, quantity } : i));
    writeStorage(next);
  }, []);

  const removeItem = useCallback((key: string) => {
    writeStorage(readStorage().filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => writeStorage(EMPTY), []);

  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const value = useMemo(
    () => ({ items, drawerOpen, totalCount, openDrawer, closeDrawer, addItem, updateQty, removeItem, clearCart }),
    [items, drawerOpen, totalCount, openDrawer, closeDrawer, addItem, updateQty, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
