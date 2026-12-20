/**
 * Promises shown on the Delivery & returns page. Change them here; the page updates itself.
 * Delivery charges and the minimum order are NOT here: they come from Admin → Settings.
 */
export const policies = {
  /** How long after delivery a customer can report a wrong, misprinted or damaged item. */
  reportWithinHours: 48,
  /** Last updated date shown on both policy pages. */
  updated: "December 2026",
} as const;
