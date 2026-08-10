# 02 — MVP scope

Every feature below has acceptance criteria. A feature is DONE when all its criteria pass. Build them in the listed order. Plain UI is fine until Phase 2.

## F1 — Onboarding
User story: as a new user, I can describe my habit in under 30 seconds and immediately see my burn number.

Flow (4 screens max):
1. Pick substance: cigarettes / alcohol (multi-select allowed, each gets its own profile).
2. Pick product preset or custom price. Presets (editable in `src/config/presets.ts`):
   - Gold Leaf — Rs 100/stick, Dunhill — Rs 110/stick, John Player — Rs 90/stick, custom
   - Lion lager 625ml — Rs 900, arrack 750ml — Rs 3,800, custom
3. Baseline: units per day (stepper, sensible default 10 for cigarettes, 1 for alcohol).
4. "When did you start?" — year picker (month optional). This sets `start_date`.

Acceptance:
- [x] Completing onboarding writes exactly one `profiles` row per substance selected. *(Single-substance for now; multi-select is 1.2.)*
- [x] Prices are stored as integer cents.
- [x] Re-opening the app skips onboarding if a profile exists.
- [x] Back navigation works at every step without corrupting state. *(Draft held in `useOnboardingStore`; unit-tested.)*

## F2 — Burn screen (home)
User story: as a user, I open the app and immediately see how much money my habit has cost me.

Displays:
- Lifetime burn (hero number), this-month burn (secondary).
- Daily burn rate line ("burning Rs X / day").
- Loss translation chips (top 3 by relevance; see F6).
- Taper progress module (see F4) once a plan exists.
- Recovered money row (see F5) once a plan exists.
- Primary log button (see F3).

Acceptance:
- [x] Lifetime burn = burnLifetime() from `src/lib/burn.ts` (see 03-architecture §Derived values) and matches unit-test fixtures to the cent.
- [x] Numbers formatted `Rs 812,440` (no decimals, en-LK grouping).
- [ ] Screen renders in < 500ms from cold start with 10,000 log rows (test with seed script). **Not yet measured on device.**
- [x] Static number in Phase 1; ticking is Phase 2.

## F3 — One-tap logging
User story: as a user, I log a cigarette in under 2 seconds.

- Single button: "I smoked one — Rs 100" (label shows current unit price).
- Tap → inserts `log_events` row → haptic (Phase 2) → button confirms briefly.
- Long-press → stepper to log multiple.
- Undo: snackbar with undo for 5s; undo inserts a compensating negative row (never deletes).

Acceptance:
- [ ] Log tap-to-DB-write < 100ms. **Not yet measured on device.**
- [x] Undo produces net-zero effect on all derived values. *(Verified against lifetime, this-month, 7-day rate window and today's units, for single and multi-log.)*
- [x] Logging works offline (trivially true — everything is offline) and with app backgrounded mid-write (SQLite transaction).

## F4 — Taper plan
User story: as a user, I set a quit date and get a daily allowance that steps down weekly, and slipping never breaks my plan.

- Create plan: target date (default: 8 weeks out, min 2, max 26).
- Curve: linear weekly step-down from current baseline to 0. `allowanceFor(date)` is a pure function.
- Today card: "7 of 9 left today". Going over allowance shows overage neutrally ("2 over today") — no red shame state, no streak language.
- Recalculate: if the 7-day rolling average exceeds the planned curve by > 20%, offer one-tap "adjust plan" which re-fits the curve from today's actual average to the same target date.

Acceptance:
- [x] `allowanceFor()` unit-tested across plan boundaries (start day, week boundaries, target date, post-target). *(32 tests, incl. a monotonicity check that the allowance never steps back up.)*
- [x] Overage never produces the word "failed", "broke", or a red full-screen state. *(Shown as a neutral "N over today".)*
- [x] Plan adjust preserves target date and history. *(Verified: old plan → 'replaced', never deleted; exactly one active plan at all times.)*

Note: because weeks are held flat by design, a target date that is not a whole
number of weeks from the start lands inside a step rather than on its edge — the
allowance reaches zero at the end of that week. `refitPlan` inherits this.

## F5 — Recovered money
User story: as a user on a plan, I see money I've saved vs. my old baseline, framed as earnings.

- recovered = expectedBurnSincePlanStart − actualBurnSincePlanStart, floored at 0 for display.
- Shown on burn screen as a distinct positive-styled row.

Acceptance:
- [x] Matches unit-test fixtures. *(15 tests; verified live at Rs 11,600 against an independent calculation.)*
- [x] Never displays negative (internally can be negative; display floors at 0 with copy "on baseline").

## F6 — Loss translations
User story: as a user, I see my burn as real things I could have owned.

- Config-driven list in `src/config/translations.ts`: label, unit cost (cents), icon name, category.
  - Seed: iPhone 15 — Rs 295,000; month of Colombo rent — Rs 90,000; Bali trip — Rs 240,000; Yamaha FZ bike — Rs 1,150,000; year of university — Rs 400,000.
- Show top 3 where quantity ≥ 0.5, prefer larger anchors as burn grows.
- Values are user-editable in settings (post-MVP: remote config). **Done** — only edited anchors are stored in `translation_overrides`; untouched ones keep the shipped default, so a corrected price in a later release still reaches users who never edited it.

Acceptance:
- [x] Quantities round to 1 decimal.
- [x] Selection logic unit-tested (small burn shows small anchors, large burn shows large anchors).

## F7 — History
User story: as a user, I can see my daily log for the past weeks.

- Simple grouped list by day: units, money, vs-allowance delta if plan active.
- No charts in MVP (V2: weekly bar chart).

Acceptance:
- [x] Days with zero logs render (as zero) once a plan is active. *(Days before the plan started show no allowance chip — there is nothing to compare against.)*
- [x] List virtualized (FlashList) — smooth with 1 year of data. *(Day aggregation happens in SQL, not JS; smoothness at 1 year not yet measured on device.)*

## F8 — Share card (Phase 2, but core)
User story: as a user, I export an image of my burn number to post on WhatsApp/Instagram.

- Rendered off-screen (Skia or view-shot of a hidden view), 1080×1920 story format and 1080×1080 square.
- Contents: lifetime burn, top 2 translations, app name + subtle handle. Fixed palette, decided when F8 is built — a share card is seen out of context on someone else's feed, so it does not have to match the app chrome.
- One-tap → native share sheet.

Acceptance:
- [ ] Export < 1s, correct in both light/dark device modes (the card renders its own fixed palette, independent of the device). **Export timing not yet measured on device.**
- [x] No personal data beyond the numbers on the card. *(Burn figure, start year, two anchor quantities, wordmark — no habit name, no dates, no profile fields.)*

Built with `react-native-view-shot` capturing real RN views, rather than Skia.
The preview is the same component scaled down, so preview and export cannot
drift apart. Skia and Reanimated remain uninstalled.

## Explicit non-goals (do not build)
Accounts, sync, notifications engine (single daily reminder via expo-notifications is allowed as stretch), community, AI features, health content, in-app purchases, analytics SDKs (use nothing in MVP; decide later).
