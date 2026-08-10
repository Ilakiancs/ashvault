# Burn

See what your habit actually costs — then get it back.

A local-first React Native (Expo) app that shows the cumulative money lost to cigarettes/alcohol, converts it into real-world objects, and replaces streak-based quitting with a forgiving taper plan. LKR-localized for the Sri Lankan market.

## Status
**Feature-complete for MVP, including Phase 2.** Every feature in
`docs/02-mvp-scope.md` is built, running, and verified on the iOS simulator.

129 unit tests pass, `tsc --noEmit` is clean, and both platforms bundle from a
cold cache. What remains is measurement, not construction — see
[Known gaps](#known-gaps).

## Requirements
- Node 22+ (the seed script uses the built-in `node:sqlite`)
- Expo Go for day-to-day work; an EAS build to measure device performance

## Quick start
```bash
npm install
npm start          # Expo dev server
npm run typecheck  # tsc --noEmit
npm test           # Vitest — pure logic in src/lib
npm run seed       # 10k fake log rows for perf testing
```

## What's built

| Group | Feature | State |
|---|---|---|
| 1 | Onboarding, multi-profile, edit, gate | Done |
| 2 | One-tap log, multi-log, undo, append-only store | Done |
| 3 | Lifetime/period burn, rate, **live ticker** | Done |
| 4 | Loss translations, selection, **user-editable values** | Done |
| 5 | Taper plan, allowance, slip detection, refit, lifecycle | Done |
| 6 | Recovered money with baseline floor | Done |
| 7 | History list, grouped by local day | Done |
| 8 | Share card — story + square export | Done |
| 9 | Settings, JSON export, delete all | Done |

Plus the S0 first-launch flow (intro, "Both" path, resume after app kill, the
reveal with its count-up choreography, the fork, first-run tooltips) and the
motion spec from `docs/04-ui-ux.md`.

## Architecture in one screen
- **Derived, never stored.** The burn total is computed from `profile` + `log_events` + elapsed time, so it cannot drift from the ledger.
- **Append-only.** Log rows are never mutated or deleted; an undo writes a compensating negative row. `deleteAllData` is the single exception — the user's right to erase is not a correction to the ledger.
- **Layered.** Pure math in `src/lib` (no React, no DB) → SQL confined to `src/repo` → components render and nothing else.
- **Token-driven.** Colour, type, spacing and elevation live in `src/theme/tokens.ts`; no component contains a hex literal, which is why a full palette change is a three-file edit.

## Start here
1. `CLAUDE.md` — build rules, stack, phase order (Claude Code reads this automatically)
2. `docs/01-product-brief.md` — what and why
3. `docs/02-mvp-scope.md` — features with acceptance criteria
4. `docs/03-architecture.md` — stack, folder layout, data model, core algorithms
5. `docs/04-ui-ux.md` — screens, flows, components
6. `docs/05-theme.md` — colors, type, spacing, motion
7. `docs/SNAPSHOT-2026-08-11.md` — what was built, what is verified, what is not, and why each deviation exists

## Core rules (summary)
- Local-first: SQLite only, no backend, no accounts, **no network calls**.
- The burn number is derived, never stored.
- Append-only event log; undo = compensating negative row.
- No emojis in UI. Sentence case. Tabular numerals for money.
- Every UI string via `src/copy/en.ts`; every colour via `src/theme/tokens.ts`.

Three deviations that tooling will flag — all deliberate, all documented:

| Flag | Why it stays |
|---|---|
| `react` 19.2.8 vs Expo's expected 19.2.3 | expo-router's react-dom peer requires `^19.2.8`; the constraints are mutually exclusive |
| `console.log` in `src/lib/perf.ts` | The only way to read device timings. `__DEV__`-guarded, compiled out of release |
| `npm audit` findings | All transitive build-time deps. `--force` would downgrade Expo 57 → 53 |

## Device builds (EAS)
Linked to `@ashvaults-team/ashvault`. The simulator cannot answer the
performance budgets honestly, so those need a real build.

```bash
npx eas-cli build --profile preview --platform android              # installable APK
npx eas-cli build --profile development-simulator --platform ios    # no Apple account needed
npx eas-cli build:run -p ios                                        # install the simulator build
```

| Profile | Produces | Apple account? |
|---|---|---|
| `development` | Dev client on a real device | iOS: yes |
| `development-simulator` | iOS simulator app / Android APK | **No** |
| `preview` | Installable APK, production code path | No |
| `production` | Store `.aab` — cannot be sideloaded | iOS: yes |

For **testing**, use `preview` (Android) and `development-simulator` (iOS).
`production` is a store-upload artifact and will not install on a device.

Measure the Android budgets with:
```bash
./scripts/measure-android.sh path/to/build.apk
```
It reports APK size and cold start, then tails logcat for the in-app `perf:`
timings emitted by `src/lib/perf.ts`.

The `ios/` and `android/` folders are generated and gitignored — run
`npm run prebuild` to recreate them; never edit them by hand.

## Known gaps

| Item | Status |
|---|---|
| Cold start < 2s, log write < 100ms, share export < 1s, APK < 40MB | **Unmeasured.** Builds are queued; simulator numbers would not be honest |
| Share capture end-to-end | Renders and view-shot is linked, but the tap → PNG → share sheet path is untested |
| Start-date year picker | 40 years scroll past the fold; needs a wheel or a decade-first step |

## Kickoff prompt for Claude Code
> Read CLAUDE.md and all files in docs/. The MVP is feature-complete — see
> "What's built". Install the EAS `preview` APK on an Android device, run
> `./scripts/measure-android.sh`, and report real numbers against the four
> performance budgets in `docs/03-architecture.md`. Check off whichever
> acceptance criteria in `docs/02-mvp-scope.md` they satisfy, and leave the
> rest explicitly unchecked.
