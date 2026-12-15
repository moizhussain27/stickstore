"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * false during server render AND this component's hydration, true afterwards.
 * Use it before showing browser-only state (like the saved bag) in components that
 * hydrate later than the CartProvider (e.g. inside a streamed Suspense boundary),
 * so the first client render always matches the server HTML.
 */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
