import { addWeeks, differenceInCalendarDays, format, parseISO } from 'date-fns';

/**
 * Taper plan math. PURE — no React, no DB.
 * See docs/03-architecture.md §Taper allowance and docs/02-mvp-scope.md F4.
 *
 * The curve steps the daily allowance down linearly, one step per week, from
 * the user's starting rate to zero at the target date. A slip never breaks a
 * plan: the plan is refitted from current reality, never failed.
 */

/** Plan length bounds, in weeks (docs/02-mvp-scope.md F4). */
export const MIN_PLAN_WEEKS = 2;
export const MAX_PLAN_WEEKS = 26;
export const DEFAULT_PLAN_WEEKS = 8;

/** A plan's shape, independent of how it is stored. */
export type PlanShape = {
  /** ISO date the plan starts. */
  startDate: string;
  /** ISO date the allowance reaches zero. */
  targetDate: string;
  /** Units per day at the start of the plan. */
  startRate: number;
};

/** Whole weeks between two ISO dates, rounded up so a part-week still counts. */
export function weeksBetween(startDate: string, targetDate: string): number {
  const days = differenceInCalendarDays(parseISO(targetDate), parseISO(startDate));
  return Math.max(0, Math.ceil(days / 7));
}

/** Which week of the plan a date falls in. 0 is the first week. */
export function weekIndexFor(plan: PlanShape, date: string): number {
  const days = differenceInCalendarDays(parseISO(date), parseISO(plan.startDate));
  return Math.floor(days / 7);
}

/**
 * The allowance for a given date: how many units the plan permits that day.
 *
 * Linear step-down, held flat within each week so the number only changes on a
 * week boundary — a daily-shrinking target would be needlessly punishing.
 *
 * Before the plan starts, the allowance is the starting rate. On and after the
 * target date it is zero.
 */
export function allowanceFor(plan: PlanShape, date: string): number {
  const totalWeeks = weeksBetween(plan.startDate, plan.targetDate);
  if (totalWeeks <= 0) return 0;

  const weekIndex = weekIndexFor(plan, date);
  if (weekIndex < 0) return Math.round(plan.startRate);
  if (weekIndex >= totalWeeks) return 0;

  const allowance = plan.startRate * (1 - weekIndex / totalWeeks);
  return Math.max(0, Math.round(allowance));
}

/** The date the allowance next changes, or null once the plan is over. */
export function nextStepDownDate(plan: PlanShape, date: string): string | null {
  const totalWeeks = weeksBetween(plan.startDate, plan.targetDate);
  const weekIndex = weekIndexFor(plan, date);
  if (weekIndex >= totalWeeks - 1) return null;

  const next = addWeeks(parseISO(plan.startDate), Math.max(0, weekIndex + 1));
  return format(next, 'yyyy-MM-dd');
}

/**
 * Build a plan from a starting rate and a target date.
 * The caller is responsible for validating the length — see `planLengthError`.
 */
export function generatePlan(params: {
  startDate: string;
  targetDate: string;
  startRate: number;
}): PlanShape {
  return {
    startDate: params.startDate,
    targetDate: params.targetDate,
    startRate: params.startRate,
  };
}

/** The default target date: DEFAULT_PLAN_WEEKS out from the start. */
export function defaultTargetDate(startDate: string): string {
  return format(addWeeks(parseISO(startDate), DEFAULT_PLAN_WEEKS), 'yyyy-MM-dd');
}

export type PlanLengthError = 'too-short' | 'too-long' | null;

/**
 * Why a target date is not acceptable, or null when it is.
 * A disabled control must always be able to state its reason.
 */
export function planLengthError(startDate: string, targetDate: string): PlanLengthError {
  const weeks = weeksBetween(startDate, targetDate);
  if (weeks < MIN_PLAN_WEEKS) return 'too-short';
  if (weeks > MAX_PLAN_WEEKS) return 'too-long';
  return null;
}

/**
 * Whether to offer a refit: the recent actual average is running more than 20%
 * above what the plan asked for over the same window.
 *
 * This is an offer, never a judgement — the copy that surrounds it must not
 * imply the user failed (docs/02-mvp-scope.md F4).
 */
export function shouldOfferAdjust(params: {
  /** Actual units per day over the recent window. */
  actualPerDay: number;
  /** What the plan allowed per day over that same window. */
  plannedPerDay: number;
}): boolean {
  const { actualPerDay, plannedPerDay } = params;
  if (plannedPerDay <= 0) return false;
  return actualPerDay > plannedPerDay * 1.2;
}

/**
 * Refit a plan: same target date, new starting rate taken from what the user is
 * actually doing now. The old plan is archived by the caller, never deleted.
 */
export function refitPlan(params: {
  plan: PlanShape;
  /** Today, as an ISO date — the new plan starts here. */
  today: string;
  /** The user's current actual units per day. */
  actualPerDay: number;
}): PlanShape {
  return {
    startDate: params.today,
    targetDate: params.plan.targetDate,
    startRate: params.actualPerDay,
  };
}
