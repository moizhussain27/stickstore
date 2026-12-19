export const PAYMENT_LABELS: Record<string, string> = {
  cod: "Cash on Delivery",
  bank_transfer: "Bank transfer",
};

export const paymentLabel = (method: string) => PAYMENT_LABELS[method] ?? method;
