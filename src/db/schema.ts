import { sql } from 'drizzle-orm';
import { index, integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/**
 * Drizzle schema — see docs/03-architecture.md §Data model.
 *
 * IDs are ULIDs: lexicographically sortable, so primary-key order is also time
 * order. That is a free win for the append-only log table.
 *
 * Money is ALWAYS integer cents. No floats for currency, ever.
 */

/** One row per substance the user tracks. Cigarettes and alcohol are separate. */
export const profiles = sqliteTable('profiles', {
  id: text('id').primaryKey(),
  /** 'cigarette' | 'alcohol' — see Substance in src/lib/schemas.ts */
  substance: text('substance').notNull(),
  /** e.g. 'Gold Leaf' */
  productLabel: text('product_label').notNull(),
  /** Current price. The price at time of logging lives on each log row. */
  unitPriceCents: integer('unit_price_cents').notNull(),
  /** Units per day before the app — used to estimate pre-app burn. */
  baselinePerDay: real('baseline_per_day').notNull(),
  /** ISO date (YYYY-MM-DD) — when the habit began. */
  startDate: text('start_date').notNull(),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(current_timestamp)`),
});

/**
 * APPEND-ONLY. Rows are never updated or deleted.
 * An undo is a new row with negative `units` that cancels the original out.
 */
export const logEvents = sqliteTable(
  'log_events',
  {
    id: text('id').primaryKey(),
    profileId: text('profile_id')
      .notNull()
      .references(() => profiles.id),
    /** ISO datetime. */
    ts: text('ts').notNull(),
    /** Negative ONLY for undo compensation. */
    units: real('units').notNull(),
    /** Price at the time of logging, so history stays accurate after a price change. */
    unitPriceCents: integer('unit_price_cents').notNull(),
    createdAt: text('created_at')
      .notNull()
      .default(sql`(current_timestamp)`),
  },
  (table) => [index('log_events_profile_ts_idx').on(table.profileId, table.ts)],
);

/**
 * A taper plan steps the daily allowance down to zero by `targetDate`.
 * Adjusting a plan never mutates it: the old row becomes 'replaced' and a new
 * 'active' row is written, so history is preserved.
 */
export const taperPlans = sqliteTable(
  'taper_plans',
  {
    id: text('id').primaryKey(),
    profileId: text('profile_id')
      .notNull()
      .references(() => profiles.id),
    startDate: text('start_date').notNull(),
    targetDate: text('target_date').notNull(),
    /** Units/day at plan start. */
    startRate: real('start_rate').notNull(),
    /** 'linear' is the only option in MVP. */
    curve: text('curve').notNull().default('linear'),
    /** 'active' | 'completed' | 'replaced' */
    status: text('status').notNull().default('active'),
    createdAt: text('created_at')
      .notNull()
      .default(sql`(current_timestamp)`),
  },
  (table) => [index('taper_plans_profile_status_idx').on(table.profileId, table.status)],
);

/**
 * User overrides for the loss-translation catalog (F6.3).
 *
 * Only edited values are stored — anything absent falls back to the shipped
 * catalog in src/config/translations.ts, so updating a default price in a later
 * release still reaches users who never touched that anchor.
 */
export const translationOverrides = sqliteTable('translation_overrides', {
  /** Matches LossTranslation.id in the config catalog. */
  id: text('id').primaryKey(),
  unitCostCents: integer('unit_cost_cents').notNull(),
  updatedAt: text('updated_at')
    .notNull()
    .default(sql`(current_timestamp)`),
});

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
export type LogEvent = typeof logEvents.$inferSelect;
export type NewLogEvent = typeof logEvents.$inferInsert;
export type TaperPlan = typeof taperPlans.$inferSelect;
export type NewTaperPlan = typeof taperPlans.$inferInsert;
export type TranslationOverride = typeof translationOverrides.$inferSelect;
export type NewTranslationOverride = typeof translationOverrides.$inferInsert;
