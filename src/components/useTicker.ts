import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { tickedBurnCents } from '@/lib/ticker';

/**
 * The live burn figure (3.4).
 *
 * Steps once per second — no per-digit slot-machine, which would be busier and
 * more expensive for no gain. Tabular numerals keep the width fixed so the
 * number never jitters as it climbs.
 *
 * The drift is purely presentational. It reconciles to `baseCents` whenever the
 * true value changes (a log, a switch) and whenever the app returns to the
 * foreground, so a phone left asleep for an hour cannot invent an hour of burn.
 */
export function useTicker(params: {
  baseCents: number;
  ratePerDayCents: number;
  enabled: boolean;
}): number {
  const { baseCents, ratePerDayCents, enabled } = params;
  const [value, setValue] = useState(baseCents);
  const anchoredAt = useRef(Date.now());

  // Re-anchor whenever the true value changes — this is the reconciliation.
  useEffect(() => {
    anchoredAt.current = Date.now();
    setValue(baseCents);
  }, [baseCents]);

  useEffect(() => {
    if (!enabled || ratePerDayCents <= 0) return;

    const advance = () => {
      setValue(
        tickedBurnCents({
          baseCents,
          ratePerDayCents,
          elapsedMs: Date.now() - anchoredAt.current,
        }),
      );
    };

    const interval = setInterval(advance, 1000);

    // Coming back from the background re-anchors rather than fast-forwarding
    // through every second the app was asleep.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') advance();
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [baseCents, ratePerDayCents, enabled]);

  return value;
}
