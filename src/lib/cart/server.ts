import "server-only";

import { fillOffers, type FillOffer } from "@/lib/cart/fill-bag";
import { topUpStickers, type StickerLine } from "@/lib/catalog/stickers";
import { getActivePromotions, getCollections, getProducts, getStoreSettings } from "@/lib/catalog/queries";
import { evaluateCart, type CartEvaluation, type CartLineInput, type PaymentMethod } from "@/lib/promotions/engine";

/**
 * Authoritative server-side cart validation.
 * Reused by `/api/cart/validate` and Phase 4 checkout order placement so
 * frontend-submitted prices or discounts are NEVER trusted.
 */
export async function validateCartOnServer(
  items: CartLineInput[],
  paymentMethod: PaymentMethod = "cod",
): Promise<CartEvaluation & { fill: FillOffer[]; topUp: StickerLine[] }> {
  const [products, promotions, storeSettings, collections] = await Promise.all([
    getProducts(),
    getActivePromotions(),
    getStoreSettings(),
    getCollections(),
  ]);
  const evaluation = evaluateCart(
    items,
    products,
    promotions,
    { ...storeSettings, bankTransferEnabled: storeSettings.bank !== null },
    paymentMethod,
  );
  return {
    ...evaluation,
    fill: fillOffers(items, { products, promotions, collections }),
    topUp: evaluation.minOrder.missing > 0 ? topUpStickers(items, { products, collections }) : [],
  };
}
