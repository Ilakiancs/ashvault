# CLAUDE.md — Build instructions for Claude Code

## What this project is
Burn: a local-first mobile app (React Native + Expo) that shows users the cumulative money they have lost to cigarettes/alcohol, and gives them a tapering plan to quit gradually. Read `docs/01-product-brief.md` first, then `docs/02-mvp-scope.md`.

## Visual identity
**Light, soft-UI**: cool off-white canvas, white cards with soft wide shadows,
pastel tint chips, fully-rounded pill buttons. This replaced the original
dark-navy direction — see `docs/05-theme.md`. Ignore any lingering reference to
a "dark navy identity" elsewhere in the docs.

## Prime directive: FUNCTIONS BEFORE POLISH
Build in this order, strictly:
1. Make every feature WORK end-to-end with plain, unstyled-but-clean components.
2. Only after all MVP features pass acceptance criteria (`docs/02-mvp-scope.md`), apply the full theme (`docs/05-theme.md`) and animations.
3. Never block a feature PR on visual polish. (Phases 1 and 2 have both landed — see build order below.)

## Quick navigation
| You want to… | Look in |
|---|---|
| Change burn/taper/recovered math | `src/lib/` (pure functions + tests) |
| Change what's stored or queried | `src/repo/` (only place SQL/Drizzle queries happen) |
| Change the schema | Edit `src/db/schema.ts`, then `npm run db:generate` (never hand-edit generated SQL) |
| Add/edit a screen | `app/` (expo-router file routes) |
| Change any UI text | `src/copy/en.ts` only |
| Change colors/spacing/type | `src/theme/tokens.ts` only |
| Add a product price preset | `src/config/presets.ts` |
| Add a loss translation | `src/config/translations.ts` |
| Perf-test with fake data | `seed/seed.ts` |

## Commands
| Command | Does |
|---|---|
| `npm start` | Expo dev server |
| `npm run typecheck` | `tsc --noEmit` — must be clean before any task is done |
| `npm test` | Vitest over `src/lib/**/*.test.ts` |
| `npm run db:generate` | Regenerate migrations from `src/db/schema.ts` |
| `npm run seed` | Write `seed/burn-seed.db` with 10k log rows (`-- --logs=N`) |

## Never
- Never store a computed total (burn, recovered, streaks) — always derive.
- Never mutate or delete a `log_events` row — corrections are new negative-unit rows.
- Never edit a previously applied migration — append a new one.
- Never hand-edit Drizzle-generated migration SQL/snapshots.
- Never put a hex color, inline string, or business math inside a component.
- Never pair a pastel tint surface with an ink other than its paired one — the pairing is what keeps text at 4.5:1.
- Never `import { ulid } from 'ulid'` in app code — use `newId()` from `src/lib/ids.ts`. ulid's default PRNG is undefined under React Native and throws on first use.
- Never call `router.back()` on a screen that can be reached via `router.replace` — use `goBackOr()` from `src/lib/navigation.ts`. With no history the navigator logs "GO_BACK was not handled" and the screen silently never dismisses, so the button looks broken. The onboarding gate and the reveal both replace.
- Never add a dependency not listed in the stack without flagging it first.
- Never use emojis, exclamation marks in system copy, or streak/failure language ("broke", "failed", "ruined").
- Never add network calls, analytics SDKs, or auth in MVP.

## Hard rules
- **Local-first.** No backend, no auth, no network calls in MVP. All data in SQLite via expo-sqlite + Drizzle ORM.
- **Derived, not stored.** The burn total is NEVER stored. It is computed from `profile` + `log_events` + elapsed time. Same for "recovered" money. See `docs/03-architecture.md` §Derived values.
- **Append-only logs.** `log_events` rows are never mutated. Corrections are new rows with negative units.
- **TypeScript strict mode.** No `any`. Zod schemas for anything crossing a boundary.
- **No emojis anywhere in the UI.** Icons only (lucide-react-native, outline style).
- **Sentence case** for all UI text. No exclamation marks in system copy.
- **All UI strings live in `src/copy/en.ts`** as complete, parameterized messages (`logButton: (price: string) => \`I smoked one — ${price}\``). Never assemble sentences from concatenated fragments — Sinhala/Tamil word order differs, and V2 localization must be a translation pass, not a rewrite.
- **Disabled controls always show a reason.** Never silently disable (e.g., plan target date too soon → "Minimum plan length is 2 weeks").
- **All currency in LKR** for MVP, stored as integer cents (`amount_cents`), formatted with `Intl.NumberFormat('en-LK')`.

## Stack (do not substitute)
Installed versions are in `docs/03-architecture.md` §Stack — check there before
assuming an API. Notably: **Expo SDK 57**, **Zod 4** (not 3), TypeScript 6.

- Expo SDK 57 (managed workflow, dev builds via EAS)
- expo-router for navigation
- expo-sqlite + Drizzle ORM
- Zustand for UI state (DB is source of truth; Zustand only mirrors)
- Zod 4 for validation
- react-native-reanimated (installed — reveal choreography, transitions)
- expo-haptics (installed — log tap, plan confirmation)
- react-native-view-shot (installed — share card capture)
- lucide-react-native + react-native-svg (installed — tab and UI icons)
- Inter via expo-font + @expo-google-fonts/inter (installed)
- @shopify/react-native-skia — **never installed.** The share card captures real
  RN views with view-shot instead, so Skia's weight was never needed.
- date-fns for date math

Deliberate deviations that tooling will flag — do not "fix" any of these:
- `react` is 19.2.8 while `expo install --check` expects 19.2.3 (expo-router's
  react-dom peer requires ^19.2.8). Never resolve with `--legacy-peer-deps`.
- `.sql` is handled by `sql-transformer.js` (a custom Metro transformer), NOT by
  `assetExts` and not by `sourceExts` alone — both of those break the migration.
  See `docs/03-architecture.md` §Metro and `.sql` files. Restart with `--clear`
  after touching it.
- `package.json` has `overrides` pinning esbuild and uuid to patched versions.
  The remaining `npm audit` findings are Metro's `image-size`, which cannot be
  overridden (v2 drops the default export Metro imports) and is build-time only.

## Build order (each phase = working app)
- **Phase 0 — Skeleton: DONE.** Expo project, expo-router tabs, Drizzle schema + migrations, seed script.
- **Phase 1 — Core functions: DONE.** Onboarding, burn screen, log + undo, taper plan, recovered money, loss translations, history.
- **Phase 2 — Feel: DONE.** Live ticker, reveal choreography, theme, haptics, share card export, Inter, lucide icons.
- **Phase 3 — Ship: IN PROGRESS.** EAS builds configured and running; app icon, splash and store metadata outstanding.

The prime directive above is historical now that both phases have landed — it
governed the order things were built, not how they are maintained. Keep the
underlying rule: never let visual polish block a working feature.

**What is actually left** is measurement, not construction. The four performance
budgets in §Performance budgets of `docs/03-architecture.md` are unmeasured; run
`./scripts/measure-android.sh` against a `preview` APK and report real numbers.
Do not mark those acceptance criteria off on simulator figures.

## Testing
- Unit-test all pure logic in `src/lib/` (burn math, taper curve, recovered calc) with Vitest. These functions must be pure and UI-free.
- Acceptance criteria per feature live in `docs/02-mvp-scope.md`. A feature is done when its criteria pass.

## Self-review checklist (run before declaring ANY task done)
- [ ] `tsc --noEmit` and lint pass
- [ ] New pure logic in `src/lib/` has unit tests; existing tests still green
- [ ] No hex/color literals in components — theme tokens only (add a token to `src/theme/tokens.ts` first if a new color is needed)
- [ ] All UI strings via `src/copy/en.ts` — no inline strings, no fragment concatenation
- [ ] Every money/number display: integer-cents math, `formatLKR`, `tabular-nums`
- [ ] Money direction (burned vs recovered) readable by glyph/label alone, never color alone
- [ ] No metric rendered twice on one screen
- [ ] Touch targets ≥ 44px; primary action reachable in thumb zone
- [ ] No emojis, no exclamation marks, sentence case
- [ ] Empty state designed for any list/module that can be empty (no plan, no logs)
- [ ] No `console.log` in committed code — the sole exception is `src/lib/perf.ts`, whose writes are `__DEV__`-guarded and exist to report the device performance budgets. Instrument through `measure()` / `report()`; never add a bare `console.log`.
- [ ] Feature's acceptance criteria in `docs/02-mvp-scope.md` verified and checked off

## Docs index
- `docs/01-product-brief.md` — idea, positioning, target user, success metrics
- `docs/02-mvp-scope.md` — features, user stories, acceptance criteria, non-goals
- `docs/03-architecture.md` — stack detail, folder layout, data model, core algorithms
- `docs/04-ui-ux.md` — screens, flows, navigation, component inventory
- `docs/05-theme.md` — colors, typography, spacing, motion
- `docs/SNAPSHOT-2026-08-11.md` — point-in-time record: what was built, what is verified, what is NOT, and every deliberate deviation with its reason. Read this before assuming why something looks odd.
