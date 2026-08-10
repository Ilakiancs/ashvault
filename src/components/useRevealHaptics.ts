import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';

import { countUpEndsAt, revealTiming } from '@/lib/motion';

/**
 * Light-impact ticks over the final stretch of the reveal count-up.
 *
 * The ticks start ~800ms before the number lands and stop the moment it does,
 * so the sensation ends on the figure rather than trailing past it. Haptics are
 * reserved for meaningful moments; over-use trains people to ignore them.
 */
export function useRevealHaptics({ enabled }: { enabled: boolean }): void {
  useEffect(() => {
    if (!enabled) return;

    const endsAt = countUpEndsAt();
    const startAt = endsAt - revealTiming.hapticTailMs;
    const timers: ReturnType<typeof setTimeout>[] = [];

    for (let at = startAt; at < endsAt; at += revealTiming.hapticIntervalMs) {
      timers.push(
        setTimeout(() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }, at),
      );
    }

    return () => {
      for (const timer of timers) clearTimeout(timer);
    };
  }, [enabled]);
}
