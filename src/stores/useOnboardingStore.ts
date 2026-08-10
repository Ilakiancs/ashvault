import { create } from 'zustand';

import { DEFAULT_BASELINE_PER_DAY } from '@/config/presets';
import type { Substance } from '@/lib/schemas';

/**
 * Draft state for the onboarding flow.
 *
 * Held in Zustand rather than route params so that going back and forward
 * preserves every earlier answer — the acceptance criterion in
 * docs/02-mvp-scope.md F1 is that back navigation never corrupts state.
 *
 * Nothing here is persisted. The profile row is written once, on the final step.
 */
export type OnboardingDraft = {
  substance: Substance | null;
  productLabel: string | null;
  unitPriceCents: number | null;
  baselinePerDay: number;
  /** Four-digit year the habit began. */
  startYear: number | null;
  /** 1–12, or null when the user only remembers the year. */
  startMonth: number | null;
};

type OnboardingStore = OnboardingDraft & {
  setSubstance: (substance: Substance) => void;
  setProduct: (label: string, unitPriceCents: number) => void;
  setBaseline: (perDay: number) => void;
  setStart: (year: number, month: number | null) => void;
  reset: () => void;
};

const initial: OnboardingDraft = {
  substance: null,
  productLabel: null,
  unitPriceCents: null,
  baselinePerDay: DEFAULT_BASELINE_PER_DAY.cigarette,
  startYear: null,
  startMonth: null,
};

export const useOnboardingStore = create<OnboardingStore>((set) => ({
  ...initial,

  setSubstance: (substance) =>
    set((state) => ({
      substance,
      // Changing substance invalidates a product picked for the other one.
      productLabel: state.substance === substance ? state.productLabel : null,
      unitPriceCents: state.substance === substance ? state.unitPriceCents : null,
      baselinePerDay:
        state.substance === substance
          ? state.baselinePerDay
          : DEFAULT_BASELINE_PER_DAY[substance],
    })),

  setProduct: (productLabel, unitPriceCents) => set({ productLabel, unitPriceCents }),

  setBaseline: (baselinePerDay) => set({ baselinePerDay }),

  setStart: (startYear, startMonth) => set({ startYear, startMonth }),

  reset: () => set({ ...initial }),
}));

/**
 * The draft's start date as an ISO date string.
 * When the month is unknown we anchor to January, which is the most
 * conservative choice — it never *understates* how long the habit has run.
 */
export function draftStartDate(draft: OnboardingDraft): string | null {
  if (draft.startYear === null) return null;
  const month = String(draft.startMonth ?? 1).padStart(2, '0');
  return `${draft.startYear}-${month}-01`;
}
