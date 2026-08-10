import { db } from '@/db/client';
import { logEvents, profiles, taperPlans, translationOverrides } from '@/db/schema';

/**
 * Data export and erasure (9.3, 9.4).
 *
 * Export is a cheap trust-builder: the app holds nothing back, and the user can
 * see exactly what is stored about them (docs/04-ui-ux.md S4).
 */

export type ExportBundle = {
  /** Bumped if the shape ever changes, so an old file stays readable. */
  version: 1;
  exportedAt: string;
  profiles: unknown[];
  logEvents: unknown[];
  taperPlans: unknown[];
  translationOverrides: unknown[];
};

/** Everything on the device, as a plain object. */
export async function buildExport(): Promise<ExportBundle> {
  const [profileRows, logRows, planRows, overrideRows] = await Promise.all([
    db.select().from(profiles),
    db.select().from(logEvents),
    db.select().from(taperPlans),
    db.select().from(translationOverrides),
  ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profiles: profileRows,
    logEvents: logRows,
    taperPlans: planRows,
    translationOverrides: overrideRows,
  };
}

/** The export as pretty-printed JSON, ready to hand to the share sheet. */
export async function buildExportJson(): Promise<string> {
  return JSON.stringify(await buildExport(), null, 2);
}

/**
 * Erase everything, in one transaction.
 *
 * Deletion order respects the foreign keys: children before parents. This is
 * the one place in the app that deletes rows — the append-only rule governs
 * corrections to the ledger, not the user's right to erase their own data.
 */
export async function deleteAllData(): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.delete(logEvents);
    await tx.delete(taperPlans);
    await tx.delete(profiles);
    // Overrides reference nothing, but "delete all" must mean all.
    await tx.delete(translationOverrides);
  });
}
