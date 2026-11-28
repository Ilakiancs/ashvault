<div align="center">

# Burn

**See what your habit actually costs — then get it back.**

A local-first mobile app that shows the real money lost to cigarettes and alcohol,
turns it into things you could have bought, and replaces streak-based quitting
with a forgiving taper plan.

![Expo SDK 57](https://img.shields.io/badge/Expo-SDK%2057-000020?logo=expo&logoColor=white)
![React Native 0.86](https://img.shields.io/badge/React%20Native-0.86-61DAFB?logo=react&logoColor=black)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![SQLite + Drizzle](https://img.shields.io/badge/SQLite-Drizzle%20ORM-003B57?logo=sqlite&logoColor=white)
![Tests 129 passing](https://img.shields.io/badge/tests-129%20passing-2ea44f?logo=vitest&logoColor=white)

</div>

---

## Why Burn

Streak-based quit apps fail in a predictable way: one slip wipes out "14 days
sober", and the app gets deleted. Burn takes a different approach.

1. **Loss shock** — the hero number is the cumulative money burned since the
   habit began: large, live-ticking and uncomfortable.
2. **Loss translation** — that number is converted into concrete things (phones,
   months of Colombo rent, trips) so it stops being abstract.
3. **Reduction, not abstinence** — a taper plan steps the daily allowance down
   over weeks. A slip recalculates the plan; it never "breaks" anything.
4. **Recovery framing** — money not spent against your old baseline is shown as
   *recovered*. You are earning it back.

Built for the Sri Lankan market first: prices in LKR, local product presets, and
local reference points for every translation.

## Features

- **Guided onboarding** — pick cigarettes, alcohol or both, choose a local
  product preset or enter your own price, and set when the habit started
- **The reveal** — a choreographed count-up to your lifetime total, with
  haptics and a per-day breakdown
- **Live burn screen** — lifetime and period totals with a real-time ticker
- **One-tap logging** — multi-log stepper and an undo snackbar
- **Taper plan** — an allowance curve that steps down to a target date, with
  slip-tolerant refits and no failure language
- **Recovered money** — savings against your baseline, never shown as negative
- **Loss translations** — scale-aware anchors, with values you can edit
- **History** — virtualized day-by-day list with allowance deltas
- **Share card** — story and square exports designed for WhatsApp status and
  Instagram stories, with no personal data beyond the numbers
- **Multiple profiles, JSON export and delete-all** — your data stays yours

## How it works

- **Local-first.** SQLite only. No backend, no accounts, no analytics and no
  network calls.
- **Derived, never stored.** The burn total is computed from the profile, the
  log ledger and elapsed time, so it can never drift from the data.
- **Append-only ledger.** Log rows are never mutated or deleted; an undo writes
  a compensating negative row. Delete-all is the single exception — the right to
  erase is not a correction to the ledger.
- **Layered.** Pure math in `src/lib` (no React, no DB) → SQL confined to
  `src/repo` → components only render.
- **Token-driven design.** Colour, type, spacing and elevation live in
  `src/theme/tokens.ts`; no component contains a hex literal.
- **i18n-ready copy.** Every UI string is a complete, parameterized message in
  `src/copy/en.ts`, so Sinhala and Tamil can be a translation pass, not a
  rewrite.

## Tech stack

| Layer | Choice |
|---|---|
| App | React Native 0.86 + Expo SDK 57, expo-router (typed routes) |
| Data | expo-sqlite + Drizzle ORM, drizzle-kit migrations |
| State | Zustand (mirrors the DB; the DB is the source of truth) |
| Validation | Zod 4 |
| Motion | react-native-reanimated 4, expo-haptics |
| UI | Inter, lucide-react-native, @shopify/flash-list |
| Sharing | react-native-view-shot |
| Tooling | TypeScript 6 (strict), Vitest, EAS Build |

## Getting started

**Requirements:** Node 22+ and Xcode (iOS) or Android Studio (Android).

```bash
npm install
npm run native:ios       # or: npm run native:android
```

| Command | What it does |
|---|---|
| `npm start` | Start the Expo dev server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Run the Vitest suite over `src/lib` |
| `npm run seed` | Write a SQLite database with 10k log rows for performance testing |
| `npm run db:generate` | Regenerate migrations from `src/db/schema.ts` |

The `ios/` and `android/` folders are generated and gitignored. Run
`npm run prebuild` to recreate them.

## Testing

All business logic — burn, taper, recovered money, translations, the day
boundary and ID generation — lives in pure functions under `src/lib/` with
**129 unit tests**. Derived values were also cross-checked against the database
by hand; see [engineering notes](docs/06-engineering-notes.md).

## Project structure

```
app/                expo-router screens (tabs, onboarding, plan, profile, share)
src/
  lib/              pure logic + tests (burn, taper, recovered, money, ids)
  repo/             the only place SQL / Drizzle queries happen
  db/               schema and generated migrations
  components/       presentational components and motion hooks
  config/           product price presets and loss translations
  copy/en.ts        every UI string
  theme/tokens.ts   colours, type, spacing, elevation
  stores/           Zustand stores for UI state
seed/               performance-test data generator
scripts/            device measurement helpers
docs/               product brief, scope, architecture, UI/UX, theme, notes
```

## Builds

EAS profiles are configured in `eas.json`:

| Profile | Produces | Apple account needed |
|---|---|---|
| `development` | Dev client on a real device | iOS: yes |
| `development-simulator` | iOS simulator app / Android APK | No |
| `preview` | Installable APK, production code path | No |
| `production` | Store bundle | iOS: yes |

```bash
npx eas-cli build --profile preview --platform android
./scripts/measure-android.sh path/to/build.apk   # APK size, cold start, in-app timings
```

## Roadmap

- [x] Onboarding, logging, taper plan, recovered money, history
- [x] Live ticker, reveal choreography, haptics, share card
- [ ] Measure performance budgets on device (cold start < 2s, log write < 100ms, share export < 1s, APK < 40MB)
- [ ] App icon, splash and store listing
- [ ] Faster start-date year picker
- [ ] Sinhala and Tamil localization

## Documentation

| Doc | Covers |
|---|---|
| [Product brief](docs/01-product-brief.md) | The idea, target user and success metrics |
| [MVP scope](docs/02-mvp-scope.md) | Features with acceptance criteria |
| [Architecture](docs/03-architecture.md) | Stack, data model and core algorithms |
| [UI / UX](docs/04-ui-ux.md) | Screens, flows and components |
| [Theme](docs/05-theme.md) | Colours, typography, spacing and motion |
| [Engineering notes](docs/06-engineering-notes.md) | Bugs fixed, verification and deliberate deviations |
