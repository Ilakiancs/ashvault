# 06 — Engineering notes

Bugs worth remembering, how correctness was checked, what is still open, and the
deliberate deviations that tooling will flag.

---

## Bugs found and fixed

All five were caught by running the app rather than by reading the code.

### 1. ULID crash on every log tap — `af4b805`
`ulid` probes for `crypto.getRandomValues`, then Node's `crypto`, and finds
**neither** in React Native. Its PRNG resolved to `undefined`, so tapping the log
button threw `TypeError: undefined is not a function`.

Fixed with `src/lib/ids.ts`, seeded from expo-crypto and using
`monotonicFactory` so same-millisecond ids still sort in creation order — the
property that lets ULID key order stand in for time order on `log_events`.

### 2. History filed logs under the wrong day — `42ebee3`
History grouped on `substr(ts,1,10)` (**UTC**) while the taper card used **local**
midnight. In Sri Lanka (UTC+5:30) every log between 00:00 and 05:30 appeared on
yesterday's row while counting toward today's allowance.

Fixed by grouping on `date(ts,'localtime')`. Regression covered by
`src/lib/dayBoundary.test.ts`, which walks all 24 hours asserting both methods
agree.

### 3. Plan screen never dismissed — `46e5ff8`
The reveal navigates with `router.replace`, which discards history, so
`router.back()` had nowhere to go. The plan was created successfully but the
screen stayed open, which read as a broken button.

Fixed with `goBackOr()` in `src/lib/navigation.ts`; every `router.back()` in the
app was audited and two more latent cases were guarded.

### 4. Migration failed at runtime — `f1baefe`
`.sql` in Metro's `assetExts` let the bundle compile but yielded an asset object,
so drizzle's `.split()` threw `Failed to parse migration: 0000_init`. Solved with
a custom Metro transformer (`sql-transformer.js`) that emits the SQL as a string.
Details in `03-architecture.md` §Metro and `.sql` files.

### 5. Duplicate onboarding copy — `42ebee3`
The substance screen showed "You can add the other one later." twice — as the
hint *and* as the disabled reason.

---

## How correctness was checked

Derived values were cross-checked against the database by hand, not eyeballed:

- **Burn math** — hero total, month total and recovered money all match an
  independent calculation to the cent
- **Undo is net-zero** across lifetime, this-month, the 7-day rate window and
  today's units, for single and multi-log, while retaining both rows
- **Plan lifecycle** — a refit archives the old plan (`status='replaced'`), never
  leaves two active, and preserves the target date
- **Price edits never rewrite history** — raising a price from Rs 100 to Rs 150
  left earlier spend unchanged
- **Live ticker** — advances in real time with tabular width held
- **Translation overrides** — editing one anchor's value moves only that chip;
  untouched anchors keep their defaults
- **Export and delete-all** — verified against a copy of the database
- **Contrast** — all 17 palette pairings are ≥ 4.5:1
- **End-to-end onboarding** — the "Both" path (custom price + preset) reaches a
  reveal whose total and daily rate match a hand calculation

On top of this, 129 unit tests cover the pure logic in `src/lib/`.

---

## Open items

| Item | Status |
|---|---|
| Share export (tap → PNG → share sheet) | Card renders and view-shot is linked; the full capture path still needs a device test |
| Cold start < 2s | Needs a device build |
| Log write < 100ms | Instrumented via `src/lib/perf.ts`; needs a device reading |
| Share export < 1s | Same |
| APK size < 40MB | Same |
| Start-date year picker | 40 years scroll past the fold; needs a wheel or a decade-first step |

Simulator numbers are deliberately **not** used to check off performance
budgets. Measure them with `./scripts/measure-android.sh` against a `preview` APK.

---

## Deliberate deviations

Each one is a decision, not an oversight.

| Deviation | Reason |
|---|---|
| Light + pastel, not dark navy | The visual direction changed mid-project; docs were rewritten to match |
| `react` 19.2.8 vs Expo's 19.2.3 | expo-router's react-dom peer needs `^19.2.8`; the constraints are mutually exclusive |
| `console.log` in `src/lib/perf.ts` | The only way to read device timings. `__DEV__`-guarded, compiled out of release |
| Skia never installed | view-shot captures real RN views; Skia's weight was never needed |
| `expo-updates` omitted | Would add OTA network calls, contradicting the no-network rule |
| Stepper digit slide skipped | Sliding a value the user is actively adjusting fights their input |
| Undo hero tick-down skipped | The ticker's reconciliation already returns the money visibly |
| Remaining `npm audit` findings | All transitive build-time deps; `--force` would downgrade Expo 57 → 53 |

---

## Infrastructure

- **EAS** — linked to `@ashvaults-team/ashvault`. Expo scopes local storage per
  project identity, so changing the slug resets the on-device database.
- **Migrations** — `0000_init` and `0001_translation_overrides`. Never edit an
  applied migration; append a new one.
