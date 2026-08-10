import { and, desc, eq, gte, lt, sql } from 'drizzle-orm';

import { newId } from '@/lib/ids';
import { db } from '@/db/client';
import { logEvents, type LogEvent } from '@/db/schema';

/**
 * Log event data access. APPEND-ONLY: nothing here updates or deletes a row.
 * An undo writes a compensating negative-unit row (see `undoLog`).
 */

export type AppendLogInput = {
  profileId: string;
  units: number;
  unitPriceCents: number;
  /** ISO datetime. Defaults to now. */
  ts?: string;
};

export async function appendLog(input: AppendLogInput): Promise<LogEvent> {
  const [row] = await db
    .insert(logEvents)
    .values({
      id: newId(),
      profileId: input.profileId,
      units: input.units,
      unitPriceCents: input.unitPriceCents,
      ts: input.ts ?? new Date().toISOString(),
    })
    .returning();

  if (!row) throw new Error('Failed to append log event');
  return row;
}

/**
 * Undo: write the inverse of an existing row. The original stays untouched so
 * the ledger remains an accurate record of what happened.
 */
export async function undoLog(event: LogEvent): Promise<LogEvent> {
  return appendLog({
    profileId: event.profileId,
    units: -event.units,
    unitPriceCents: event.unitPriceCents,
  });
}

/**
 * Total burn in cents for a profile, computed by SQLite rather than by
 * iterating rows in JS — required to hit the 10k-row budget in
 * docs/03-architecture.md §Performance budgets.
 */
export async function sumBurnCents(profileId: string): Promise<number> {
  const [row] = await db
    .select({
      total: sql<number>`coalesce(sum(${logEvents.units} * ${logEvents.unitPriceCents}), 0)`,
    })
    .from(logEvents)
    .where(eq(logEvents.profileId, profileId));

  return Math.round(row?.total ?? 0);
}

/** Total burn in cents within [fromTs, toTs). */
export async function sumBurnCentsBetween(
  profileId: string,
  fromTs: string,
  toTs: string,
): Promise<number> {
  const [row] = await db
    .select({
      total: sql<number>`coalesce(sum(${logEvents.units} * ${logEvents.unitPriceCents}), 0)`,
    })
    .from(logEvents)
    .where(
      and(eq(logEvents.profileId, profileId), gte(logEvents.ts, fromTs), lt(logEvents.ts, toTs)),
    );

  return Math.round(row?.total ?? 0);
}

/** Net units logged within [fromTs, toTs) — undo rows cancel out naturally. */
export async function sumUnitsBetween(
  profileId: string,
  fromTs: string,
  toTs: string,
): Promise<number> {
  const [row] = await db
    .select({ total: sql<number>`coalesce(sum(${logEvents.units}), 0)` })
    .from(logEvents)
    .where(
      and(eq(logEvents.profileId, profileId), gte(logEvents.ts, fromTs), lt(logEvents.ts, toTs)),
    );

  return row?.total ?? 0;
}

export async function listRecentLogs(profileId: string, limit = 100): Promise<LogEvent[]> {
  return db
    .select()
    .from(logEvents)
    .where(eq(logEvents.profileId, profileId))
    .orderBy(desc(logEvents.ts))
    .limit(limit);
}

/** The earliest logged event — marks the boundary between estimate and actuals. */
export async function firstLogTs(profileId: string): Promise<string | undefined> {
  const [row] = await db
    .select({ ts: logEvents.ts })
    .from(logEvents)
    .where(eq(logEvents.profileId, profileId))
    .orderBy(logEvents.ts)
    .limit(1);

  return row?.ts;
}
