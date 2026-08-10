# 03 — Architecture

## Stack
Versions below are what is actually installed (verified against `package-lock.json`).
Treat this table as the source of truth; `package.json` carries the ranges.

| Layer | Choice | Installed | Notes |
|---|---|---|---|
| Framework | React Native + Expo | Expo SDK 57.0.11, RN 0.86.2 | Managed workflow, EAS dev builds |
| React | react | 19.2.8 | See "React version pin" below |
| Navigation | expo-router | 57.0.11 | File-based, typed routes (`experiments.typedRoutes`) |
| Database | expo-sqlite + Drizzle ORM | 57.0.1 + 0.45.2 | Local-first, migrations via drizzle-kit 0.31.10 |
| State | Zustand | 5.0.14 | Mirrors DB-derived values for the UI; DB is the source of truth |
| Animation | react-native-reanimated | 4.5.1 | Reveal count-up, transitions, progress fills |
| Haptics | expo-haptics | 57.0.1 | Log tap (light), plan confirmation (success) |
| Icons | lucide-react-native + react-native-svg | 1.31.0 + 15.15.4 | Outline, 20–24px, single colour |
| Share capture | react-native-view-shot | 5.1.0 | Captures real RN views; Skia never needed |
| Storage (prefs) | @react-native-async-storage/async-storage | 2.2.0 | Onboarding resume, first-run flags |
| Crypto | expo-crypto | 57.0.1 | Seeds the ULID PRNG — see §ULID generation |
| Dates | date-fns | 4.4.0 | No moment.js |
| Validation | Zod | 4.4.3 | Schemas in `src/lib/schemas.ts`. v4, not v3 |
| Tests | Vitest | 3.2.7 | Pure logic in `src/lib` only needs coverage |
| Lists | @shopify/flash-list | 2.0.2 | History screen. Pinned by `expo install` |
| IDs | ulid | 2.4.0 | ULID primary keys on every table — via `src/lib/ids.ts`, never imported directly |
| Fonts | Inter (expo-font) | 57.0.1 | 400/500/600; each weight is a separate family name |
| TypeScript | typescript | 6.0.3 | strict + `noUncheckedIndexedAccess` |

### React version pin
`react` is pinned to **19.2.8**, while `npx expo install --check` reports it expects
19.2.3. This is a known, deliberate deviation: expo-router's web dependencies
(Radix / vaul) pull `react-dom@19.2.8`, which peer-requires `react@^19.2.8`. The two
constraints are mutually exclusive, and 19.2.8 satisfies every actual peer range.
`expo install --check` will keep flagging it — that warning is expected. Do not
"fix" it by downgrading React or by installing with `--legacy-peer-deps`.

### ULID generation
`ulid` looks for `crypto.getRandomValues` (browser) then Node's `crypto`, and
finds **neither** in React Native — so its default PRNG resolves to `undefined`
and throws `TypeError: undefined is not a function` on the first id generated.
This surfaced as a crash the moment the log button was tapped.

`src/lib/ids.ts` therefore supplies expo-crypto's CSPRNG explicitly and is the
**only** id source in the app; repo files must never `import { ulid } from 'ulid'`.
It also uses `monotonicFactory`, so two ids made in the same millisecond still
sort in creation order — which is what lets ULID primary-key order stand in for
time order on `log_events`.

`seed/seed.ts` is exempt: it runs under Node, where ulid's own crypto path works.

### Metro and `.sql` files
The drizzle-kit generated `src/db/migrations/migrations.js` imports `0000_init.sql`
directly, and drizzle's expo-sqlite migrator calls
`.split('--> statement-breakpoint')` on the imported value — so the import must
resolve to the SQL **as a string**.

Neither obvious Metro setting does that. Both were tried and both fail:

| Setting | Result |
|---|---|
| `sourceExts` alone | Babel parses the SQL as JavaScript → `SyntaxError: Missing semicolon` on `CREATE TABLE`. Bundle never builds. |
| `assetExts` | Bundle builds, but the import is an asset object, so `.split` throws. The app boots to **"Failed to parse migration: 0000_init"** at runtime. |

The working setup is a **custom transformer**: `sql-transformer.js` converts `.sql`
into `module.exports = "<sql text>"` and delegates every other file to Expo's own
transformer, wired via `transformer.babelTransformerPath` with `sql` in
`sourceExts` (which is what routes a file through a transformer at all).

Resolve the upstream transformer through
`getDefaultConfig(__dirname).transformer.babelTransformerPath` — it lives under a
nested `node_modules`, so a bare `require('@expo/metro-config/build/babel-transformer')`
resolves to the wrong copy and fails with
`Cannot read properties of undefined (reading 'transformFile')`.

After changing any of this, restart Metro with `--clear`; the transformer result is cached.

## Folder layout
Everything below exists. Tests sit beside the module they cover.

```
burn/
├── CLAUDE.md · docs/ · README.md
├── app.json · eas.json · babel.config.js · metro.config.js
├── drizzle.config.ts · vitest.config.ts · sql-transformer.js
├── scripts/measure-android.sh   device performance budgets
├── app/                         expo-router routes
│   ├── _layout.tsx              migrations + font load + onboarding gate
│   ├── (tabs)/                  _layout (icons) · index (burn) · history · settings
│   ├── onboarding/              intro · substance · product · baseline · start-date · reveal
│   ├── plan/create.tsx          taper plan creation (modal)
│   ├── profile/[id].tsx         edit a habit (modal)
│   ├── share.tsx                share preview + export (modal)
│   └── translations.tsx         edit what things cost (modal)
├── src/
│   ├── db/                      schema.ts · client.ts · migrations/ (0000, 0001)
│   ├── lib/                     PURE — no React, no DB imports
│   │   ├── burn · taper · recovered · translations · ticker   derived values
│   │   ├── money · ids · schemas · motion                     helpers
│   │   └── perf.ts              __DEV__-only device timings
│   ├── repo/                    the ONLY place SQL happens
│   │   ├── profiles · logs · plans · translations
│   │   └── burnView · planView · historyView · revealView · exportData
│   ├── stores/                  useOnboardingStore · useFirstRunStore (persisted)
│   ├── components/              Card · HeroNumber · StatChip · ProgressBar
│   │                            PrimaryButton · GhostButton · Stepper · Snackbar
│   │                            DayRow · TaperCard · RecoveredRow · ShareCard
│   │                            ProfileSwitcher · MultiLogSheet · Tooltip · OptionRow
│   │                            OnboardingStep · FadeIn
│   │                            useTicker · useCountUp · useReducedMotion · useRevealHaptics
│   ├── config/                  presets.ts · translations.ts
│   ├── copy/en.ts               every UI string
│   └── theme/tokens.ts          colour · space · radius · type · family · elevation
└── seed/seed.ts                 10k rows for perf testing (Node-only)
```

The seed script uses the built-in `node:sqlite` (Node 22+), never expo-sqlite,
and applies the same `0000_init.sql` the app runs — so the seeded database is
schema-identical to a device one. Output is gitignored.

## Data model (Drizzle / SQLite)
```ts
profiles: {
  id: text (ulid, pk),          // ULID everywhere (ulid npm pkg): lexicographically sortable,
                                 // so PK order ≈ time order — free win for append-only tables
  substance: text,              // 'cigarette' | 'alcohol'
  product_label: text,          // 'Gold Leaf'
  unit_price_cents: integer,    // current price; historical price lives on each log row
  baseline_per_day: real,       // units/day before the app
  start_date: text,             // ISO date — when the habit began
  created_at: text
}

log_events: {                   // APPEND-ONLY
  id: text (ulid, pk),
  profile_id: text (fk),
  ts: text,                     // ISO datetime
  units: real,                  // negative allowed ONLY for undo compensation
  unit_price_cents: integer,    // price at time of logging
  created_at: text
}

taper_plans: {
  id: text (ulid, pk),
  profile_id: text (fk),
  start_date: text,
  target_date: text,
  start_rate: real,             // units/day at plan start
  curve: text,                  // 'linear' (only option in MVP)
  status: text,                 // 'active' | 'completed' | 'replaced'
  created_at: text
}

translation_overrides: {         // migration 0001 — only anchors the user EDITED
  id: text (pk),                 // matches LossTranslation.id in the config catalog
  unit_cost_cents: integer,
  updated_at: text
}
```
Indexes: `log_events(profile_id, ts)`, `taper_plans(profile_id, status)`.

Anything absent from `translation_overrides` falls back to the shipped catalog in
`src/config/translations.ts`, so correcting a default price in a later release
still reaches users who never touched that anchor.

## Derived values (never stored)
All in `src/lib/`, pure, unit-tested.

**Lifetime burn** — pre-app estimate + logged actuals:
```
preAppDays   = days between profile.start_date and app install (first log or profile.created_at)
preAppBurn   = preAppDays × baseline_per_day × unit_price_cents
loggedBurn   = Σ (log.units × log.unit_price_cents) for all logs
burnLifetime = preAppBurn + loggedBurn
```

**Live ticker (Phase 2)** — the displayed number between events:
```
displayed(t) = burnLifetime(lastEventTime) + burnRatePerSecond × secondsSince(lastEventTime)
burnRatePerSecond = current 7-day avg units/day × unit_price_cents / 86_400
```
Purely presentational — reconciles to the true derived value on every log/app-focus.

**Taper allowance (linear)**:
```
totalWeeks   = weeksBetween(plan.start_date, plan.target_date)
weekIndex    = floor(daysSince(plan.start_date) / 7)
allowance(d) = round( start_rate × (1 − weekIndex / totalWeeks) ), floored at 0
```

**Recovered**:
```
expected  = daysSince(plan.start_date) × plan.start_rate × unit_price_cents
actual    = burnBetween(plan.start_date, now)
recovered = expected − actual        // display: max(0, recovered)
```

**Adjust trigger**: 7-day rolling actual avg > 1.2 × planned avg for that window → offer refit. Refit creates a NEW plan row (status 'active') from today's rolling avg to the same target_date; old plan → 'replaced'.

## State flow
UI event → `repo/` write (SQLite transaction) → `useAppStore.refresh()` recomputes derived values via `src/lib` → components re-render. No derived value is ever computed inside a component.

## Multi-profile note
Cigarettes and alcohol are separate profiles. Burn screen shows the ACTIVE profile with a small switcher; a combined "total burn" row appears when 2+ profiles exist. Taper plans are per-profile.

## Performance budgets
- Cold start to interactive: < 2s on a mid-range Android (this market is Android-first). **Not yet measured** — needs a real device build.
- Burn computation with 10k rows: < 50ms (SQL SUM aggregate, not JS iteration — `SELECT SUM(units * unit_price_cents)`).
- APK size: keep < 40MB; no heavy deps in Phase 1. **Not yet measured** — needs an EAS build.

### Measured (Phase 0, seeded 10k rows)
Measured on the development machine via `node:sqlite`, not on device — a
mid-range Android will be materially slower, so treat these as a floor rather
than as the budget being met. Re-measure on device before Phase 3.

| Check | Budget | Measured |
|---|---|---|
| Burn aggregate, 10k rows | < 50ms | ~1.1ms (best of 20) |

`EXPLAIN QUERY PLAN` confirms the aggregate resolves as
`SEARCH log_events USING INDEX log_events_profile_ts_idx (profile_id=?)` —
it uses the index rather than scanning the table. If that ever changes to a
`SCAN`, the 10k-row budget is at risk.
