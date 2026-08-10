import { eachDayOfInterval, format, parseISO, subDays } from 'date-fns';
import { and, eq, gte, sql } from 'drizzle-orm';

import { db } from '@/db/client';
import { logEvents } from '@/db/schema';
import { allowanceFor } from '@/lib/taper';
import { getActivePlan } from './plans';

/**
 * The daily history list (F7).
 *
 * Aggregation happens in SQL rather than by iterating rows in JS, so a year of
 * logs stays cheap — the same reason the burn total uses a SUM aggregate.
 */

export type HistoryDay = {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** Net units logged that day; undo rows have already cancelled out. */
  units: number;
  /** Money burned that day, in cents. */
  burnCents: number;
  /**
   * Units the plan allowed that day, or null when no plan covers it.
   * Days before the plan started have no allowance to compare against.
   */
  allowance: number | null;
};

/** How far back the list reaches by default. */
const DEFAULT_DAYS = 90;

export async function loadHistory(
  profileId: string,
  days = DEFAULT_DAYS,
): Promise<HistoryDay[]> {
  const now = new Date();
  const from = subDays(now, days);

  /**
   * Group by LOCAL calendar day, not UTC.
   *
   * Slicing the ISO string would group by UTC, which files anything logged
   * between local midnight and the UTC offset under the previous day. In
   * Sri Lanka (UTC+5:30) that is every log between 00:00 and 05:30 — a late
   * night cigarette would appear on yesterday's row while the taper card,
   * which uses local midnight, counts it as today.
   *
   * SQLite's `localtime` modifier applies the device's offset, so both agree.
   */
  const localDay = sql<string>`date(${logEvents.ts}, 'localtime')`;

  const rows = await db
    .select({
      date: localDay,
      units: sql<number>`coalesce(sum(${logEvents.units}), 0)`,
      burnCents: sql<number>`coalesce(sum(${logEvents.units} * ${logEvents.unitPriceCents}), 0)`,
    })
    .from(logEvents)
    .where(and(eq(logEvents.profileId, profileId), gte(logEvents.ts, from.toISOString())))
    .groupBy(localDay);

  const byDate = new Map(rows.map((row) => [row.date, row]));

  const plan = await getActivePlan(profileId);
  const shape = plan
    ? {
        startDate: plan.startDate,
        targetDate: plan.targetDate,
        startRate: plan.startRate,
      }
    : null;

  /**
   * Once a plan is active, every day in range is rendered — including days with
   * nothing logged, which are meaningful (a zero day is a good day). Without a
   * plan, only days that actually have logs appear.
   */
  const days_ = eachDayOfInterval({ start: from, end: now })
    .map((day) => format(day, 'yyyy-MM-dd'))
    .reverse();

  const result: HistoryDay[] = [];
  for (const date of days_) {
    const row = byDate.get(date);
    const inPlan = shape !== null && date >= shape.startDate;

    if (!row && !inPlan) continue;

    result.push({
      date,
      units: row?.units ?? 0,
      burnCents: Math.round(row?.burnCents ?? 0),
      allowance: inPlan && shape ? allowanceFor(shape, date) : null,
    });
  }

  return result;
}

export type HistoryMonth = {
  month: string;
  days: HistoryDay[];
  /** Total burned that month, so the header carries information not just a label. */
  totalCents: number;
};

/** Groups history days under a month heading for sticky section headers. */
export function groupByMonth(days: HistoryDay[]): HistoryMonth[] {
  const groups: HistoryMonth[] = [];

  for (const day of days) {
    const month = format(parseISO(day.date), 'MMMM yyyy');
    const last = groups[groups.length - 1];
    if (last && last.month === month) {
      last.days.push(day);
      last.totalCents += day.burnCents;
    } else {
      groups.push({ month, days: [day], totalCents: day.burnCents });
    }
  }

  return groups;
}
