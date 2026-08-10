import { describe, expect, it } from 'vitest';

/**
 * Day-boundary consistency.
 *
 * Two places decide which calendar day a log belongs to:
 *   - the taper card, via local midnight (`new Date(y, m, d)`)
 *   - the history list, via SQL `date(ts, 'localtime')`
 *
 * They must agree. They did not: history originally grouped on
 * `substr(ts, 1, 10)`, which is the UTC date, so in Sri Lanka (UTC+5:30)
 * anything logged between 00:00 and 05:30 local was filed under the previous
 * day while the taper card counted it as today.
 *
 * These tests pin the arithmetic that fix depends on. They do not touch SQLite;
 * `date(ts,'localtime')` is verified against the device database separately.
 */

/** What `loadPlanView` uses as the lower bound for "today". */
function localMidnightIso(now: Date): string {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
}

/** The local calendar day of a timestamp — what `date(ts,'localtime')` returns. */
function localDay(iso: string): string {
  const d = new Date(iso);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

describe('day boundary', () => {
  it('puts a log inside today when it is after local midnight', () => {
    const now = new Date('2026-08-11T00:46:00');
    const justAfterMidnight = new Date('2026-08-11T00:44:00');

    expect(justAfterMidnight.toISOString() >= localMidnightIso(now)).toBe(true);
  });

  it('agrees with the local calendar day for the same timestamp', () => {
    // The regression: a log made just after local midnight must be filed under
    // today by BOTH the taper card and the history list.
    const now = new Date('2026-08-11T00:46:00');
    const log = new Date('2026-08-11T00:44:00');

    const countedToday = log.toISOString() >= localMidnightIso(now);
    const filedUnder = localDay(log.toISOString());

    expect(countedToday).toBe(true);
    expect(filedUnder).toBe(localDay(now.toISOString()));
  });

  it('excludes a log from before local midnight', () => {
    const now = new Date('2026-08-11T00:46:00');
    const lastNight = new Date('2026-08-10T23:30:00');

    expect(lastNight.toISOString() >= localMidnightIso(now)).toBe(false);
    expect(localDay(lastNight.toISOString())).not.toBe(localDay(now.toISOString()));
  });

  it('never lets the two methods disagree across a full day of hours', () => {
    const now = new Date('2026-08-11T12:00:00');
    const today = localDay(now.toISOString());

    for (let hour = 0; hour < 24; hour += 1) {
      const at = new Date(2026, 7, 11, hour, 30);
      const countedToday = at.toISOString() >= localMidnightIso(now);
      const filedToday = localDay(at.toISOString()) === today;
      expect(countedToday).toBe(filedToday);
    }
  });
});
