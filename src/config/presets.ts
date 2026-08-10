import type { Substance } from '@/lib/schemas';

/**
 * Product price presets shown during onboarding (docs/02-mvp-scope.md F1).
 * Prices are integer cents, LKR. Add new presets here — never inline in a screen.
 */

export type ProductPreset = {
  id: string;
  substance: Substance;
  label: string;
  unitPriceCents: number;
  /** What one unit means, for the baseline stepper copy. */
  unitNoun: 'stick' | 'bottle' | 'can';
};

export const PRODUCT_PRESETS: readonly ProductPreset[] = [
  {
    id: 'gold-leaf',
    substance: 'cigarette',
    label: 'Gold Leaf',
    unitPriceCents: 10_000,
    unitNoun: 'stick',
  },
  {
    id: 'dunhill',
    substance: 'cigarette',
    label: 'Dunhill',
    unitPriceCents: 11_000,
    unitNoun: 'stick',
  },
  {
    id: 'john-player',
    substance: 'cigarette',
    label: 'John Player',
    unitPriceCents: 9_000,
    unitNoun: 'stick',
  },
  {
    id: 'lion-lager',
    substance: 'alcohol',
    label: 'Lion lager 625ml',
    unitPriceCents: 90_000,
    unitNoun: 'bottle',
  },
  {
    id: 'arrack',
    substance: 'alcohol',
    label: 'Arrack 750ml',
    unitPriceCents: 380_000,
    unitNoun: 'bottle',
  },
] as const;

/** Sensible baseline defaults per substance (docs/02-mvp-scope.md F1 step 3). */
export const DEFAULT_BASELINE_PER_DAY: Record<Substance, number> = {
  cigarette: 10,
  alcohol: 1,
};

export function presetsFor(substance: Substance): readonly ProductPreset[] {
  return PRODUCT_PRESETS.filter((preset) => preset.substance === substance);
}
