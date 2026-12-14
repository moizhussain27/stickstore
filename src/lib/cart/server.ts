import "server-only";

import { getActivePromotions, getProducts, getStoreSettings } from "@/lib/catalog/queries";
import { evaluateCart, type CartEvaluation, type CartLineInput } from "@/lib/promotions/engine";

/**
 * Authoritative server-side cart validation.
 * Reused by `/api/cart/validate` and Phase 4 checkout order placement so
 * frontend-submitted prices or discounts are NEVER trusted.
 */
export async function validateCartOnServer(items: CartLineInput[]): Promise<CartEvaluation> {
  const [products, promotions, storeSettings] = await Promise.all([
    getProducts(),
    getActivePromotions(),
    getStoreSettings(),
  ]);
  return evaluateCart(items, products, promotions, storeSettings);
}
