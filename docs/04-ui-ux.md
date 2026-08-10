# 04 — UI/UX

> **Theme note.** This document was written against the original dark-navy
> direction. The app's identity is now **light + pastel** (see `docs/05-theme.md`).
> Where this file says "navy bg, gold wordmark" (S0 splash) or "always dark navy"
> (S5 share card), read those as **superseded** — the splash uses the light canvas
> with an ink wordmark, and the share card renders on white. Everything else here
> stands.

## Design principles
1. **One number rules.** The burn screen has exactly one hero element: the lifetime burn number. Nothing on that screen may compete with it in size or contrast.
2. **Minimalist means restraint, not emptiness.** No emojis anywhere. No decorative illustrations. No gradients. Icons are lucide outline, 20–24px, single color. Max two font weights per screen (400 and 600 on the light ground).
3. **Never shame with UI.** Overages are neutral `inkMuted`, never red banners. Red (ember) is reserved for the rate line and log action only — it means "money leaving", not "you failed".
3b. **Colour is quiet; one element is loud.** Pastel tints separate metrics at a glance but stay in the background. Exactly one saturated element per screen — the ember CTA.
4. **Reachability.** Primary actions live in the bottom 40% of the screen (thumb zone). The log button is fixed above the tab bar.
5. **Responsive:** layout uses flex + a spacing scale, tested at 360×640 (small Android) through 430×932 (iPhone Pro Max). No absolute pixel positioning of content.
6. **Never render the same metric twice on one screen.** The burn screen shows lifetime burn once (hero); the taper card shows counts, not money; the recovered row is the only other money figure. If two elements would show the same number, one loses.
7. **Disabled controls state their reason** inline ("Minimum plan length is 2 weeks"), never silently grayed.
8. **Every list/module that can be empty has a designed empty state** (no plan yet, no logs today, fresh install).

## Navigation
Bottom tabs (3): Home (burn screen) · History · Settings.
Modals (stack): Onboarding (gate, shown when no profile), Create/adjust plan, Share preview.

## Screens

### S0 First launch (install → home) — the most important flow in the app
No intro carousel. The onboarding questions ARE the intro; the payoff is the user's own number. Copy below is canonical — implement via `src/copy/en.ts`.

Flow:
1. **Splash** (<1s): light canvas, ink wordmark only. *(Doc originally said navy/gold — superseded, see theme note.)*
2. **Intro (one screen):** headline "See what smoking has really cost you" · subline "Answer 3 quick questions. Everything stays on your phone — no account, no sign-up." · CTA "Show me". The privacy line is a conversion feature for this subject matter — always present.
3. **Questions (one per screen, progress dots):**
   - Q1 "What do you want to track?" → Cigarettes / Alcohol / Both
   - Q2 "What do you usually smoke?" → preset cards, price editable inline
   - Q3 "How many per day, honestly?" → stepper, default 10
   - Q4 "When did you start?" → year wheel, month optional, subline "Roughly is fine."
   - "Both" → run Q2–Q4 per substance; reveal shows combined total + per-substance breakdown.
   - App killed mid-onboarding → resume at last answered step (persist per-step state).
4. **THE REVEAL:** label "Since 2019, you've burned" → count-up to lifetime burn → translation chips → "And it's still burning — about Rs 1,240 every day." → live ticker starts → buttons appear last. Full choreography in §Motion below.
5. **Fork:** primary "Get it back" → plan creation modal; ghost "Just track for now" → home. Never force the plan.
6. **Home, first time only:** max two dismissable tooltips (log button, live number). If no plan: taper module renders as quiet "Ready to reduce? Create a plan" card — never a modal nag.

Absent at first launch by design: notification permission prompt (request only when user enables a reminder in settings), accounts, rating prompts, feature tours, ToS walls.

### Motion spec — IMPLEMENTED
Timings live in `src/lib/motion.ts` (unit-tested); the reveal beats are scheduled
off a shared origin rather than chained callbacks. Reduced motion is honoured
throughout via `useReducedMotion`.
Principles: calm and heavy, never playful. Ease-out only; NO springs/overshoot on money. Everything ≤400ms except two ceremonies (reveal, plan creation). Reduced motion (OS setting): count-ups instant, fades become cuts, buttons immediately visible.

Reveal choreography (the only fully choreographed sequence):
- 0–300ms hold (tension) → label fade 400ms → count-up Rs 0 → lifetime over 2,500ms, `Easing.out(Easing.cubic)` via Reanimated shared value (fast start, crawling final 10%)
- Final 800ms: light-impact haptic tick every ~200ms, stops when number lands
- +400ms: translation chips fade in, 300ms each, 250ms stagger
- +400ms: "still burning" line fades in; live per-second ticker starts
- Buttons fade in last (300ms). Total ≈5.5s, not skippable (except reduced motion).

Recurring animations:
| Interaction | Animation | Duration |
|---|---|---|
| Question transitions | out: fade+slide left 16px (200ms); in: fade+slide from right (250ms, 50ms overlap) | — |
| Progress dot | active dot 8→20px pill | 200ms |
| Preset card tap | scale 0.97 + accent border fade | 150ms |
| Stepper digits | old slides up out, new slides up in, tabular-nums | 120ms |
| Log tap | button scale 0.97, label crossfade "Logged · Rs 100", hero single 150ms tick up, light haptic | 150ms |
| Undo | snackbar slide 250ms; hero ticks DOWN 150ms (visibly returns the money) | — |
| Ticker | 1s stepped updates, no per-digit slot-machine | — |
| Taper bar | animate on screen focus only | 400ms |
| Recovered increase | tick up + one 20% sage tint pulse | 300ms |
| Tabs | cross-fade only | 150ms |
| Plan confirm | allowance card accent bar fills left→right + success haptic | 600ms |
| History list | no entrance animations | — |

Banned: confetti, particles, lottie mascots, skeleton shimmer (nothing loads), springs on money, and ANY animation on overage states — overage renders statically and neutrally; motion is attention, and we don't punish with attention.

Two rows above were **deliberately not built as written**:
- **Stepper digits (120ms slide)** — skipped. The digits are tabular and change instantly; sliding a value the user is actively adjusting fights their input instead of confirming it.
- **Undo hero tick-down** — no separate animation. The ticker's reconciliation already returns the hero to the reverted value, so the money is visibly given back without a second mechanism.

### S1 Onboarding detail (see S0 for full flow)
- Progress dots top, one question per screen, large tap targets, "skip month" affordance on start-date.
- The final step transitions into the reveal, where the number counts up from 0 to the lifetime value once. Implemented — see §Motion spec.
- Copy tone: factual, curious. "When did you start smoking?" not "Ready to change your life?"

### S2 Burn screen (home)
Vertical order:
1. Profile switcher (only if 2+ profiles) — small pill, top left. Settings icon top right.
2. Label: "Money burned since 2019"
3. HERO: lifetime burn, mono/tabular numerals, largest text in app (~40–44pt).
4. Rate line: flame icon + "burning Rs 1,240 / day" (ember color).
5. Translation chips row (3 cards, equal width).
6. Taper module (card): week X of Y, remaining today, thin progress bar, next step-down date.
7. Recovered row (card, sage): "Recovered so far · Rs 11,300".
8. LOG BUTTON: full-width, ember, fixed bottom. Label includes live price. Long-press opens multi-stepper.

Empty states: no plan yet → taper module becomes a quiet white card with a `surfaceSunken` pill button. Recovered row hidden until plan exists.

### S3 History — IMPLEMENTED
- Newest first, days grouped into **one card per month** with hairline separators, so the list has an edge to read against instead of floating rows.
- Row: date (or "Today"/"Yesterday") · **money leading** · units and allowance delta chip beneath. Money is the emphasis because this is a money app; the unit count is supporting detail.
- Month headers carry that month's total ("August 2026 · Rs 8,400 burned"), so scrolling answers "what did August cost me" without arithmetic.
- A day with nothing logged reads "Nothing logged" rather than a blank — with a plan active, a clear day is an achievement worth naming.
- FlashList (v2 — no `estimatedItemSize`; it measures automatically).
- **Days group by LOCAL calendar day**, via SQL `date(ts,'localtime')`. Grouping on the UTC substring filed anything logged between local midnight and the UTC offset under the previous day — in Sri Lanka (UTC+5:30) that is every log from 00:00–05:30, while the taper card counted it as today. See `src/lib/dayBoundary.test.ts`.

### S4 Settings
- Profiles (edit price, baseline), plan (view/adjust/end), translation values (editable list), currency (locked LKR MVP), about, data export (JSON dump — cheap trust-builder), delete all data.

### S5 Share preview — IMPLEMENTED
- Card preview (a fixed palette regardless of device theme — white, per the current identity), format toggle (story/square), share button → native sheet.

## Component inventory (build these once, reuse)
- `HeroNumber` — tabular-nums; ticks live, throttles screen-reader announcements to once a minute
- `StatChip` — value + label, used for translations
- `ProgressBar` — 6px, rounded, single fill color prop
- `PrimaryButton` / `GhostButton`
- `Card` — surface, radius 16, padding 16
- `Stepper` — for baseline + multi-log
- `DayRow` — history
- `Snackbar` — undo

## Interaction details
- Log tap: instant optimistic UI (button label swaps to "Logged · Rs 100" for 1.2s), haptic light impact, snackbar with undo 5s. Implemented.
- Number ticker: updates every 1s; digits use tabular numerals so width never jumps. No slot-machine digit animation — a plain 1s step is calmer and cheaper.
- Pull-to-refresh: none (nothing to refresh — everything is live/local).
- All touch targets ≥ 44×44.

## Accessibility
- Dynamic type support down to the hero (scales, may wrap to two lines).
- Contrast: all text ≥ 4.5:1 against its surface (theme tokens are pre-checked; see 05-theme).
- Log button has accessibilityLabel including price; ticker number has accessibilityLiveRegion="polite" but announces at most once per minute.
