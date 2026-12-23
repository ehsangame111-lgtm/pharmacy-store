// Preserve the catalog's legacy thousands-of-toman convention.
export function toman(value: number) {
  return value < 10000 ? Math.round(value * 1000) : value;
}
