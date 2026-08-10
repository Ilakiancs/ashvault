import type { LossTranslation } from '@/config/translations';

/**
 * Loss-translation selection (docs/02-mvp-scope.md F6). PURE.
 *
 * Turns an abstract burn figure into concrete objects the user could have owned.
 * As burn grows, larger anchors become meaningful and small ones stop being
 * interesting — "812 iPhones" says less than "2.8 Yamaha FZ bikes".
 */

export type SelectedTranslation = {
  translation: LossTranslation;
  /** How many of this thing the burn would have bought. Rounded to 1 decimal. */
  quantity: number;
};

/** Quantities below this read as trivia rather than loss, so they are dropped. */
const MIN_QUANTITY = 0.5;

/** Round to one decimal, per F6 acceptance. */
function roundQuantity(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Pick the most meaningful anchors for a given burn.
 *
 * Selection rules:
 * - only anchors the user could afford at least half of (quantity >= 0.5)
 * - prefer the LARGEST anchors that still qualify, so the comparison grows with
 *   the number instead of ballooning into meaningless counts
 * - present them largest-value first for a consistent reading order
 */
export function selectTranslations(
  burnCents: number,
  catalog: readonly LossTranslation[],
  limit = 3,
): SelectedTranslation[] {
  if (burnCents <= 0) return [];

  const affordable = catalog
    .map((translation) => ({
      translation,
      quantity: roundQuantity(burnCents / translation.unitCostCents),
    }))
    .filter((entry) => entry.quantity >= MIN_QUANTITY);

  // Sort by anchor value, descending: the biggest thing they could have had first.
  affordable.sort((a, b) => b.translation.unitCostCents - a.translation.unitCostCents);

  return affordable.slice(0, limit);
}
