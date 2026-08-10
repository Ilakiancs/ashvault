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

## Device builds (EAS)
The app runs in Expo Go for day-to-day work. A **device build** is needed to
measure the performance budgets and to verify the share-card export, neither of
which the simulator can answer honestly.

Everything except the authenticated steps is already configured: `eas.json`
carries the build profiles, and `expo prebuild` succeeds cleanly on both
platforms (verified — no plugin or config errors).

```bash
npx eas-cli login                                    # interactive, needs an Expo account
npx eas-cli build --profile development --platform ios
npx eas-cli build --profile development --platform android
```

Profiles in `eas.json`:

| Profile | Use |
|---|---|
| `development` | Dev client on a real device (Android APK, iOS device) |
| `development-simulator` | Dev client for the iOS simulator |
| `preview` | Internal distribution APK |
| `production` | Store build (Android app bundle) |

The `ios/` and `android/` folders are generated and gitignored — run
`npm run prebuild` to recreate them; never edit them by hand.

## What's built
Every MVP feature is implemented: onboarding and multi-profile (F1), burn screen
(F2), one-tap and multi-log with undo (F3), taper plan with refit (F4), recovered
money (F5), loss translations with user-editable values (F6), history (F7), the
share card (F8), and settings with export and delete-all.

Still open:

| Item | Why |
|---|---|
| Live ticker (3.4) | Needs `react-native-reanimated`; deliberately not installed |
| Perf budgets (cold start, log write, export, APK size) | Need a device build — simulator numbers would not be honest |
| Fonts (Space Grotesk / Inter) | Platform default still in use |

## Kickoff prompt for Claude Code
> Read CLAUDE.md and all files in docs/. Every MVP feature is built; see
> "What's built" above. Run an EAS development build, install it on a device, and
> measure the performance budgets in `docs/03-architecture.md` — cold start, log
> tap-to-write, share export, and APK size. Report the real numbers and check off
> the acceptance criteria in `docs/02-mvp-scope.md` that they satisfy.
