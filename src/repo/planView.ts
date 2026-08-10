import { format, parseISO, subDays } from 'date-fns';

import type { TaperPlan } from '@/db/schema';
import {
  allowanceFor,
  nextStepDownDate,
  shouldOfferAdjust,
  weekIndexFor,
  weeksBetween,
} from '@/lib/taper';
import { displayRecoveredCents, isOnBaseline } from '@/lib/recovered';
import { getActivePlan } from './plans';
import { sumBurnCentsBetween, sumUnitsBetween } from './logs';

/**
 * Everything the taper module on the burn screen needs.
 * Pure math stays in src/lib/taper; this layer only fetches and wires.
 */

/** Window used to decide whether to offer a refit. */
const SLIP_WINDOW_DAYS = 7;

export type PlanView = {
  plan: TaperPlan;
  /** 1-based, for display ("Week 2 of 8"). */
  weekNumber: number;
  totalWeeks: number;
  /** Units the plan permits today. */
  allowanceToday: number;
  /** Net units logged today. */
  usedToday: number;
  /** Units still available; 0 once the allowance is spent. */
  remainingToday: number;
  /** How far over the allowance the user is; 0 when within it. */
  overToday: number;
  /** ISO date the allowance next drops, or null in the final week. */
  nextStepDate: string | null;
  /** The allowance after that step. */
  nextStepAllowance: number;
  /** True when the recent average is running well above plan. */
  offerAdjust: boolean;
  /** The user's actual units/day over the slip window — the refit's new rate. */
  recentPerDay: number;
  /** Money not spent since the plan began, floored at 0 for display. */
  recoveredCents: number;
  /** True when there is nothing positive to report yet. */
  onBaseline: boolean;
};

export async function loadPlanView(
  profileId: string,
  /** The habit's pre-plan baseline, used for the recovered counterfactual. */
  baselinePerDay: number,
  unitPriceCents: number,
): Promise<PlanView | null> {
  const plan = await getActivePlan(profileId);
  if (!plan) return null;

  const now = new Date();
  const today = format(now, 'yyyy-MM-dd');

  const shape = {
    startDate: plan.startDate,
    targetDate: plan.targetDate,
    startRate: plan.startRate,
  };

  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const usedToday = await sumUnitsBetween(
    profileId,
    dayStart.toISOString(),
    now.toISOString(),
  );

  const allowanceToday = allowanceFor(shape, today);

  // Over-allowance is shown neutrally as a count, never as a failure state.
  const remainingToday = Math.max(0, allowanceToday - usedToday);
  const overToday = Math.max(0, usedToday - allowanceToday);

  const nextStepDate = nextStepDownDate(shape, today);

  const windowStart = subDays(now, SLIP_WINDOW_DAYS);
  const recentUnits = await sumUnitsBetween(
    profileId,
    windowStart.toISOString(),
    now.toISOString(),
  );
  const recentPerDay = Math.max(0, recentUnits / SLIP_WINDOW_DAYS);

  // Recovered is measured against the habit's ORIGINAL baseline, not the plan's
  // current allowance — the question is "how much have you saved versus the old
  // you", which is what makes it feel like earnings.
  const actualBurnCents = await sumBurnCentsBetween(
    profileId,
    parseISO(plan.startDate).toISOString(),
    now.toISOString(),
  );
  const recoveredInputs = {
    planStartDate: plan.startDate,
    baselinePerDay,
    unitPriceCents,
    actualBurnCents,
    today,
  };

  return {
    plan,
    weekNumber: Math.min(
      weekIndexFor(shape, today) + 1,
      weeksBetween(plan.startDate, plan.targetDate),
    ),
    totalWeeks: weeksBetween(plan.startDate, plan.targetDate),
    allowanceToday,
    usedToday,
    remainingToday,
    overToday,
    nextStepDate,
    nextStepAllowance: nextStepDate ? allowanceFor(shape, nextStepDate) : 0,
    offerAdjust: shouldOfferAdjust({
      actualPerDay: recentPerDay,
      plannedPerDay: allowanceToday,
    }),
    recentPerDay,
    recoveredCents: displayRecoveredCents(recoveredInputs),
    onBaseline: isOnBaseline(recoveredInputs),
  };
}
