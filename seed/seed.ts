/**
 * Seed script — generates realistic fake data for performance testing.
 *
 * Run: npm run seed [-- --logs=10000 --out=seed/burn-seed.db]
 *
 * This writes a plain SQLite file using the SAME generated migration SQL the
 * app runs, so the seeded database is schema-identical to a real device one.
 * Push it onto a device/simulator to test the budgets in
 * docs/03-architecture.md §Performance budgets (burn screen < 500ms and the
 * burn aggregate < 50ms at 10k rows).
 *
 * Node-only: it uses node:sqlite, never expo-sqlite.
 */

import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ulid } from 'ulid';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');

const MIGRATION_SQL = resolve(ROOT, 'src/db/migrations/0000_init.sql');

/** Deterministic PRNG so repeated seeds produce identical databases. */
function makeRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    // xorshift32
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 0x1_0000_0000;
  };
}

type Args = { logs: number; out: string; seed: number };

function parseArgs(argv: string[]): Args {
  const get = (name: string): string | undefined =>
    argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];

  return {
    logs: Number(get('logs') ?? 10_000),
    out: resolve(ROOT, get('out') ?? 'seed/burn-seed.db'),
    seed: Number(get('seed') ?? 1),
  };
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));
  const random = makeRandom(args.seed);

  mkdirSync(dirname(args.out), { recursive: true });
  rmSync(args.out, { force: true });

  const db = new DatabaseSync(args.out);

  // Apply the real migration, split on drizzle's statement breakpoints.
  const sql = readFileSync(MIGRATION_SQL, 'utf8');
  for (const statement of sql.split('--> statement-breakpoint')) {
    const trimmed = statement.trim();
    if (trimmed) db.exec(trimmed);
  }

  const now = new Date();
  const profileId = ulid();
  const habitStart = new Date(now);
  habitStart.setFullYear(habitStart.getFullYear() - 6);

  const unitPriceCents = 10_000; // Gold Leaf, Rs 100/stick
  const baselinePerDay = 10;

  db.prepare(
    `INSERT INTO profiles
       (id, substance, product_label, unit_price_cents, baseline_per_day, start_date, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    profileId,
    'cigarette',
    'Gold Leaf',
    unitPriceCents,
    baselinePerDay,
    isoDate(habitStart),
    now.toISOString(),
  );

  // Spread the logs backwards from now at roughly `baselinePerDay` per day,
  // with day-to-day variation so aggregates are not artificially uniform.
  const insertLog = db.prepare(
    `INSERT INTO log_events
       (id, profile_id, ts, units, unit_price_cents, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
  );

  const dayMs = 86_400_000;
  let written = 0;
  let dayOffset = 0;

  db.exec('BEGIN');
  while (written < args.logs) {
    // 6–14 cigarettes on a typical day.
    const perDay = Math.max(1, Math.round(baselinePerDay + (random() - 0.5) * 8));
    const dayStart = new Date(now.getTime() - dayOffset * dayMs);
    dayStart.setHours(0, 0, 0, 0);

    for (let i = 0; i < perDay && written < args.logs; i += 1) {
      // Waking hours, 07:00–23:00.
      const ts = new Date(dayStart.getTime() + (7 + random() * 16) * 3_600_000);
      insertLog.run(ulid(), profileId, ts.toISOString(), 1, unitPriceCents, ts.toISOString());
      written += 1;
    }
    dayOffset += 1;
  }
  db.exec('COMMIT');

  const totalRow = db
    .prepare('SELECT coalesce(sum(units * unit_price_cents), 0) AS total FROM log_events')
    .get() as { total: number };

  db.close();

  const days = dayOffset;
  process.stdout.write(
    [
      `Seeded ${written} log rows across ${days} days`,
      `Profile: Gold Leaf, ${baselinePerDay}/day baseline, started ${isoDate(habitStart)}`,
      `Logged burn: Rs ${Math.round(totalRow.total / 100).toLocaleString('en-LK')}`,
      `Database: ${args.out}`,
    ].join('\n') + '\n',
  );
}

main();
