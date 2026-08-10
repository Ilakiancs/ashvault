import { and, desc, eq } from 'drizzle-orm';

import { newId } from '@/lib/ids';
import { db } from '@/db/client';
import { taperPlans, type TaperPlan } from '@/db/schema';

/**
 * Taper plan data access.
 *
 * Adjusting a plan never edits it: the previous plan becomes 'replaced' and a
 * new 'active' row is inserted, so the user's history stays intact.
 */

export type CreatePlanInput = {
  profileId: string;
  /** ISO date, YYYY-MM-DD. */
  startDate: string;
  targetDate: string;
  startRate: number;
};

export async function getActivePlan(profileId: string): Promise<TaperPlan | undefined> {
  const [row] = await db
    .select()
    .from(taperPlans)
    .where(and(eq(taperPlans.profileId, profileId), eq(taperPlans.status, 'active')))
    .orderBy(desc(taperPlans.id))
    .limit(1);

  return row;
}

/**
 * Create a plan, retiring any currently active one. Both writes happen in a
 * single transaction so a profile can never end up with two active plans.
 */
export async function createPlan(input: CreatePlanInput): Promise<TaperPlan> {
  return db.transaction(async (tx) => {
    await tx
      .update(taperPlans)
      .set({ status: 'replaced' })
      .where(and(eq(taperPlans.profileId, input.profileId), eq(taperPlans.status, 'active')));

    const [row] = await tx
      .insert(taperPlans)
      .values({
        id: newId(),
        profileId: input.profileId,
        startDate: input.startDate,
        targetDate: input.targetDate,
        startRate: input.startRate,
        curve: 'linear',
        status: 'active',
      })
      .returning();

    if (!row) throw new Error('Failed to create taper plan');
    return row;
  });
}

export async function completePlan(planId: string): Promise<void> {
  await db.update(taperPlans).set({ status: 'completed' }).where(eq(taperPlans.id, planId));
}

export async function listPlans(profileId: string): Promise<TaperPlan[]> {
  return db
    .select()
    .from(taperPlans)
    .where(eq(taperPlans.profileId, profileId))
    .orderBy(desc(taperPlans.id));
}
