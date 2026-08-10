import { useEffect, useState } from 'react';

import { duration } from '@/lib/motion';

/**
 * Counts a number up from zero, ease-out cubic.
 *
 * Driven by requestAnimationFrame against the JS clock rather than a Reanimated
 * shared value: the displayed value has to pass through `formatLKR` on every
 * frame, and that is a JS-thread string operation regardless. Reanimated earns
 * its place on transforms and opacity, which it can run on the UI thread.
 *
 * Ease-out means the number sprints then crawls through its final stretch,
 * which is what makes a large figure feel heavy rather than merely fast.
 */
export function useCountUp(
  target: number,
  options: { durationMs?: number; delayMs?: number; enabled?: boolean } = {},
): number {
  const { durationMs = duration.countUp, delayMs = 0, enabled = true } = options;
  const [value, setValue] = useState(enabled ? 0 : target);

  useEffect(() => {
    // Reduced motion (or any disabled case) lands on the final value at once.
    if (!enabled) {
      setValue(target);
      return;
    }

    let frame: number;
    let startedAt: number | null = null;
    let cancelled = false;

    const tick = (now: number) => {
      if (cancelled) return;
      if (startedAt === null) startedAt = now;

      const elapsed = now - startedAt - delayMs;
      if (elapsed < 0) {
        frame = requestAnimationFrame(tick);
        return;
      }

      const progress = Math.min(1, elapsed / durationMs);
      // Ease-out cubic: fast start, crawling finish.
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));

      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [target, durationMs, delayMs, enabled]);

  return value;
}
