/**
 * Converts a SauceDemo product name to its data-test button slug.
 * Example: "Sauce Labs Backpack" → "sauce-labs-backpack"
 */
export function toProductSlug(productName: string): string {
  return productName.trim().toLowerCase().replace(/\s+/g, '-');
}
