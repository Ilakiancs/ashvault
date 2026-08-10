import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * What the user has already been shown once (S0 step 6).
 *
 * Tooltips appear on the first visit to the burn screen and never again. There
 * are at most two, both dismissable, and neither blocks the screen — a modal
 * nag on first launch is exactly the pattern this app is avoiding.
 */

type FirstRunStore = {
  /** True once the home tooltips have been seen and dismissed. */
  homeTooltipsSeen: boolean;
  /**
   * Whether persisted state has been read yet. Nothing first-run should render
   * before this is true, or the tooltips flash on every cold start.
   */
  hydrated: boolean;
  setHydrated: () => void;
  dismissHomeTooltips: () => void;
  reset: () => void;
};

export const useFirstRunStore = create<FirstRunStore>()(
  persist(
    (set) => ({
      homeTooltipsSeen: false,
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      dismissHomeTooltips: () => set({ homeTooltipsSeen: true }),
      reset: () => set({ homeTooltipsSeen: false }),
    }),
    {
      name: 'burn-first-run',
      storage: createJSONStorage(() => AsyncStorage),
      // Only the flag is persisted; `hydrated` is runtime state.
      partialize: (state) => ({ homeTooltipsSeen: state.homeTooltipsSeen }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
