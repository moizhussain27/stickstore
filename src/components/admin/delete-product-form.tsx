"use client";

import { deleteProduct } from "@/app/admin/actions/products";
import { ActionForm, SubmitButton } from "./form";

export function DeleteProductForm({ productId, archive }: { productId: string; archive: boolean }) {
  return (
    <ActionForm
      action={deleteProduct.bind(null, productId)}
      confirm={archive ? "Archive this product? It will be hidden from the store." : "Permanently delete this product? This can't be undone."}
    >
      <SubmitButton variant="danger" pendingLabel="Working…">
        {archive ? "Archive product" : "Delete product"}
      </SubmitButton>
    </ActionForm>
  );
}
