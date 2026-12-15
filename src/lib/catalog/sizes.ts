/** Standard ISO paper sizes shown under the size selector. Unknown sizes simply show no dimensions. */
export const PRINT_SIZES: Record<string, { inches: string; cm: string }> = {
  A3: { inches: "11.69 × 16.54 in", cm: "29.7 × 42 cm" },
  A4: { inches: "8.27 × 11.69 in", cm: "21 × 29.7 cm" },
  A5: { inches: "5.83 × 8.27 in", cm: "14.8 × 21 cm" },
  A6: { inches: "4.13 × 5.83 in", cm: "10.5 × 14.8 cm" },
};

export const isSizeOption = (name: string) => name.trim().toLowerCase() === "size";
