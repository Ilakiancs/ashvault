import { z } from 'zod';

/** Validation for anything crossing a boundary (DB rows, stored config, imports). */

export const substanceSchema = z.enum(['cigarette', 'alcohol']);
export type Substance = z.infer<typeof substanceSchema>;

export const planStatusSchema = z.enum(['active', 'completed', 'replaced']);
export type PlanStatus = z.infer<typeof planStatusSchema>;

export const planCurveSchema = z.enum(['linear']);
export type PlanCurve = z.infer<typeof planCurveSchema>;

/** ISO calendar date, YYYY-MM-DD. */
export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD');

/** Integer cents. Money is never a float. */
export const centsSchema = z.number().int();

export const profileSchema = z.object({
  id: z.string(),
  substance: substanceSchema,
  productLabel: z.string().min(1),
  unitPriceCents: centsSchema.positive(),
  baselinePerDay: z.number().nonnegative(),
  startDate: isoDateSchema,
  createdAt: z.string(),
});
export type ProfileModel = z.infer<typeof profileSchema>;

export const logEventSchema = z.object({
  id: z.string(),
  profileId: z.string(),
  ts: z.string(),
  /** Negative only for undo compensation. */
  units: z.number(),
  unitPriceCents: centsSchema.positive(),
  createdAt: z.string(),
});
export type LogEventModel = z.infer<typeof logEventSchema>;

export const taperPlanSchema = z.object({
  id: z.string(),
  profileId: z.string(),
  startDate: isoDateSchema,
  targetDate: isoDateSchema,
  startRate: z.number().nonnegative(),
  curve: planCurveSchema,
  status: planStatusSchema,
  createdAt: z.string(),
});
export type TaperPlanModel = z.infer<typeof taperPlanSchema>;
