import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_BASELINE_PER_DAY } from '@/config/presets';
import type { Substance } from '@/lib/schemas';

/**
 * Draft state for the onboarding flow (S0).
 *
 * Persisted, so killing the app mid-onboarding resumes at the last answered
 * step rather than starting over — losing four answers to a phone call is the
 * kind of thing that ends a first session permanently.
 *
 * Nothing here is a profile yet. Rows are written once, at the end of the flow.
 */

/** What the user chose at Q1. 'both' runs the question set twice. */
export type TrackChoice = Substance | 'both';

/** The answers for a single habit. */
export type HabitDraft = {
  substance: Substance;
  productLabel: string | null;
  unitPriceCents: number | null;
  baselinePerDay: number;
  /** Four-digit year the habit began. */
  startYear: number | null;
  /** 1–12, or null when the user only remembers the year. */
  startMonth: number | null;
};

export type OnboardingDraft = {
  choice: TrackChoice | null;
  /**
   * One entry per habit being set up. With 'both' this holds two, and the
   * questions run through them in order.
   */
  habits: HabitDraft[];
  /** Which habit the questions are currently collecting. */
  activeIndex: number;
  /** Ids of the profiles created at the end, for the reveal. */
  createdProfileIds: string[];
};

type OnboardingStore = OnboardingDraft & {
  setChoice: (choice: TrackChoice) => void;
  setProduct: (label: string, unitPriceCents: number) => void;
  setBaseline: (perDay: number) => void;
  setStart: (year: number, month: number | null) => void;
  /** Advance to the next habit; returns false when the last one is done. */
  nextHabit: () => boolean;
  setCreatedProfileIds: (ids: string[]) => void;
  reset: () => void;
};

function blankHabit(substance: Substance): HabitDraft {
  return {
    substance,
    productLabel: null,
    unitPriceCents: null,
    baselinePerDay: DEFAULT_BASELINE_PER_DAY[substance],
    startYear: null,
    startMonth: null,
  };
}

const initial: OnboardingDraft = {
  choice: null,
  habits: [],
  activeIndex: 0,
  createdProfileIds: [],
};

/** Applies a patch to whichever habit the questions are currently on. */
function patchActive(state: OnboardingDraft, patch: Partial<HabitDraft>): HabitDraft[] {
  return state.habits.map((habit, index) =>
    index === state.activeIndex ? { ...habit, ...patch } : habit,
  );
}

export const useOnboardingStore = create<OnboardingStore>()(
  persist(
    (set, get) => ({
      ...initial,

      setChoice: (choice) =>
        set((state) => {
          // Re-picking the same choice must not wipe answers already given.
          if (state.choice === choice) return state;
          const substances: Substance[] =
            choice === 'both' ? ['cigarette', 'alcohol'] : [choice];
          return {
            choice,
            habits: substances.map(blankHabit),
            activeIndex: 0,
          };
        }),

      setProduct: (productLabel, unitPriceCents) =>
        set((state) => ({ habits: patchActive(state, { productLabel, unitPriceCents }) })),

      setBaseline: (baselinePerDay) =>
        set((state) => ({ habits: patchActive(state, { baselinePerDay }) })),

      setStart: (startYear, startMonth) =>
        set((state) => ({ habits: patchActive(state, { startYear, startMonth }) })),

      nextHabit: () => {
        const { activeIndex, habits } = get();
        if (activeIndex + 1 >= habits.length) return false;
        set({ activeIndex: activeIndex + 1 });
        return true;
      },

      setCreatedProfileIds: (createdProfileIds) => set({ createdProfileIds }),

      reset: () => set({ ...initial }),
    }),
    {
      name: 'burn-onboarding-draft',
      storage: createJSONStorage(() => AsyncStorage),
      // Only the answers are persisted; the actions are rebuilt on load.
      partialize: (state) => ({
        choice: state.choice,
        habits: state.habits,
        activeIndex: state.activeIndex,
        createdProfileIds: state.createdProfileIds,
      }),
    },
  ),
);

/** The habit the questions are currently collecting, if any. */
export function activeHabit(state: OnboardingDraft): HabitDraft | undefined {
  return state.habits[state.activeIndex];
}

/** Hook form of `activeHabit`, so screens do not reassemble store state. */
export function useActiveHabit(): HabitDraft | undefined {
  return useOnboardingStore((state) => state.habits[state.activeIndex]);
}

/**
 * A habit's start date as an ISO date string.
 * When the month is unknown we anchor to January, which is the most
 * conservative choice — it never *understates* how long the habit has run.
 */
export function habitStartDate(habit: HabitDraft | undefined): string | null {
  if (!habit || habit.startYear === null) return null;
  const month = String(habit.startMonth ?? 1).padStart(2, '0');
  return `${habit.startYear}-${month}-01`;
}
