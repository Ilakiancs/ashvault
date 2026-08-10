import { eq } from 'drizzle-orm';

import { LOSS_TRANSLATIONS, type LossTranslation } from '@/config/translations';
import { db } from '@/db/client';
import { translationOverrides } from '@/db/schema';

/**
 * Loss-translation values, with the user's edits applied (F6.3).
 *
 * Only edited anchors are stored. Everything else falls back to the shipped
 * catalog, so a corrected default price in a later release still reaches users
 * who never touched that anchor.
 */

/** The catalog as the user sees it: config defaults, overridden where edited. */
export async function loadTranslationCatalog(): Promise<LossTranslation[]> {
  const overrides = await db.select().from(translationOverrides);
  const byId = new Map(overrides.map((row) => [row.id, row.unitCostCents]));

  return LOSS_TRANSLATIONS.map((entry) => {
    const override = byId.get(entry.id);
    return override === undefined ? entry : { ...entry, unitCostCents: override };
  });
}

/** Store an edited value. Upsert, so editing the same anchor twice is fine. */
export async function setTranslationValue(id: string, unitCostCents: number): Promise<void> {
  await db
    .insert(translationOverrides)
    .values({ id, unitCostCents })
    .onConflictDoUpdate({
      target: translationOverrides.id,
      set: { unitCostCents, updatedAt: new Date().toISOString() },
    });
}

/** Drop an override so the anchor returns to its shipped default. */
export async function resetTranslationValue(id: string): Promise<void> {
  await db.delete(translationOverrides).where(eq(translationOverrides.id, id));
}

/** Which anchors the user has edited — used to offer a reset. */
export async function editedTranslationIds(): Promise<Set<string>> {
  const rows = await db.select({ id: translationOverrides.id }).from(translationOverrides);
  return new Set(rows.map((row) => row.id));
}
