import { count, eq } from 'drizzle-orm';

import { newId } from '@/lib/ids';
import { db } from '@/db/client';
import { profiles, type Profile } from '@/db/schema';
import type { Substance } from '@/lib/schemas';

/**
 * Profile data access. SQL lives here and nowhere else.
 * No derived values are computed in this layer — that is src/lib's job.
 */

export type CreateProfileInput = {
  substance: Substance;
  productLabel: string;
  unitPriceCents: number;
  baselinePerDay: number;
  /** ISO date, YYYY-MM-DD. */
  startDate: string;
};

export async function createProfile(input: CreateProfileInput): Promise<Profile> {
  const [row] = await db
    .insert(profiles)
    .values({ id: newId(), ...input })
    .returning();

  if (!row) throw new Error('Failed to create profile');
  return row;
}

export async function listProfiles(): Promise<Profile[]> {
  return db.select().from(profiles).orderBy(profiles.id);
}

export async function getProfile(id: string): Promise<Profile | undefined> {
  const [row] = await db.select().from(profiles).where(eq(profiles.id, id)).limit(1);
  return row;
}

export async function countProfiles(): Promise<number> {
  const [row] = await db.select({ value: count() }).from(profiles);
  return row?.value ?? 0;
}

/** Price and baseline are editable in settings; the habit start date is not. */
export async function updateProfile(
  id: string,
  patch: Partial<Pick<Profile, 'productLabel' | 'unitPriceCents' | 'baselinePerDay'>>,
): Promise<void> {
  await db.update(profiles).set(patch).where(eq(profiles.id, id));
}
