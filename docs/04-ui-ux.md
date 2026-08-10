# 04 — UI/UX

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

### S1 Onboarding (4 steps)
- Progress dots top, one question per screen, large tap targets, "skip month" affordance on start-date.
- Final step transitions directly into the burn screen with the number counting up from 0 to lifetime value once (Phase 2; Phase 1 just shows it).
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

### S3 History
- Grouped by day, newest first. Row: date · units · Rs amount · allowance delta chip ("−2" sage / "+1" neutral gray).
- Sticky month headers. FlashList (v2 — no `estimatedItemSize`; it measures automatically).

### S4 Settings
- Profiles (edit price, baseline), plan (view/adjust/end), translation values (editable list), currency (locked LKR MVP), about, data export (JSON dump — cheap trust-builder), delete all data.

### S5 Share preview (Phase 2)
- Card preview (a fixed design regardless of device theme — decide the share-card palette when F8 is built; it need not match the app chrome), format toggle (story/square), share button → native sheet.

## Component inventory (build these once, reuse)
- `HeroNumber` — tabular-nums, animated in Phase 2
- `StatChip` — value + label, used for translations
- `ProgressBar` — 6px, rounded, single fill color prop
- `PrimaryButton` / `GhostButton`
- `Card` — surface, radius 16, padding 16
- `Stepper` — for baseline + multi-log
- `DayRow` — history
- `Snackbar` — undo

## Interaction details
- Log tap: instant optimistic UI (button label swaps to "Logged · Rs 100" for 1.2s), haptic light impact (Phase 2), snackbar with undo 5s.
- Number ticker (Phase 2): updates every 1s; digits use tabular numerals so width never jumps. No slot-machine digit animation — a plain 1s step is calmer and cheaper.
- Pull-to-refresh: none (nothing to refresh — everything is live/local).
- All touch targets ≥ 44×44.

## Accessibility
- Dynamic type support down to the hero (scales, may wrap to two lines).
- Contrast: all text ≥ 4.5:1 against its surface (theme tokens are pre-checked; see 05-theme).
- Log button has accessibilityLabel including price; ticker number has accessibilityLiveRegion="polite" but announces at most once per minute.
