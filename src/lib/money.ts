/**
 * Money helpers. PURE — no React, no DB.
 *
 * Every amount in the app is integer cents. Formatting is the only place a
 * cents value becomes a decimal, and it never does so as a float intermediate.
 */

const LKR_FORMATTER = new Intl.NumberFormat('en-LK', {
  maximumFractionDigits: 0,
});

/**
 * Format cents as displayed currency, e.g. 81244000 -> "Rs 812,440".
 * Rounds to whole rupees — the app never shows cents to the user.
 */
export function formatLKR(cents: number): string {
  const rupees = Math.round(cents / 100);
  return `Rs ${LKR_FORMATTER.format(rupees)}`;
}

/** Format a bare number with en-LK grouping and no currency prefix. */
export function formatNumber(value: number, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat('en-LK', { maximumFractionDigits }).format(value);
}

export function rupeesToCents(rupees: number): number {
  return Math.round(rupees * 100);
}

export function centsToRupees(cents: number): number {
  return cents / 100;
}
