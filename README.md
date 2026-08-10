# Burn

See what your habit actually costs — then get it back.

A local-first React Native (Expo) app that shows the cumulative money lost to cigarettes/alcohol, converts it into real-world objects, and replaces streak-based quitting with a forgiving taper plan. LKR-localized for the Sri Lankan market.

## Status
**Phase 0 (skeleton) complete.** The app boots, migrations apply, and the database
reads and writes. Every screen is still a placeholder — Phase 1 builds the real
features. See the build order in `CLAUDE.md`.

Verified at Phase 0: Android and iOS bundles build; the migration produces 3 tables
and 2 indexes with foreign keys enforced; undo is net-zero while retaining both rows
(append-only); a seeded 10k-row database aggregates lifetime burn in ~1.1ms using the
index. Not yet measured: cold-start and APK-size budgets, which need a device build.

## Requirements
- Node 22+ (the seed script uses the built-in `node:sqlite`)
- An Expo dev build, or Expo Go, to run on a device

## Quick start
```bash
npm install
npm start          # Expo dev server
npm run typecheck  # tsc --noEmit
npm test           # Vitest — pure logic in src/lib
npm run seed       # 10k fake log rows for perf testing
```

## Start here
1. `CLAUDE.md` — build rules, stack, phase order (Claude Code reads this automatically)
2. `docs/01-product-brief.md` — what and why
3. `docs/02-mvp-scope.md` — features with acceptance criteria
4. `docs/03-architecture.md` — stack, folder layout, data model, core algorithms
5. `docs/04-ui-ux.md` — screens, flows, components
6. `docs/05-theme.md` — colors, type, spacing, motion

## Core rules (summary)
- Functions before polish. Phase 1 ships every feature with plain UI; theme and animation land in Phase 2.
- Local-first: SQLite only, no backend, no accounts.
- The burn number is derived, never stored.
- Append-only event log; undo = compensating negative row.
- No emojis in UI. Sentence case. Tabular numerals for money.

## Next up (Phase 1)
Core features with plain UI, in order: onboarding (F1), burn screen (F2), one-tap
logging with undo (F3), taper plan (F4), recovered money (F5), loss translations
(F6), history (F7). Each is done when its acceptance criteria in
`docs/02-mvp-scope.md` pass. The burn math in `src/lib/burn.ts` comes first —
F2 depends on its unit-test fixtures.

## Kickoff prompt for Claude Code
> Read CLAUDE.md and all files in docs/. Phase 0 is done. Start Phase 1 from the
> build order: write `src/lib/burn.ts` (burnLifetime, burnBetween, burnRatePerDay)
> with Vitest fixtures, then build the onboarding flow (F1). Keep the UI plain —
> theme and animation are Phase 2.
