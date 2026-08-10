# 05 — Theme

**Light, soft-UI app.** A near-white neutral ground, white cards lifted by tight
shadows, and crisp pastel tints that give each metric its own quiet colour.
A dark theme is post-MVP.

Greys stay **neutral, never blue-tinted** — a blue-grey canvas is what dates a
light interface. The ground sits close to the card colour so the page reads as
airy rather than as cards floating on a heavy slab.

> Changed from the original dark-navy direction. The founder chose a light,
> pastel reference; this document and `src/theme/tokens.ts` were rewritten to
> match. Any older text describing a "dark navy identity" is superseded.

## Palette
Implemented in `src/theme/tokens.ts`. Every value below is a token; components
never contain a hex literal.

### Ground and surfaces
| Token | Hex | Role |
|---|---|---|
| `canvas` | `#f6f7f9` | App background — near-white neutral. Deliberately close to the card colour; separation comes from the shadow, not a heavy grey ground |
| `surface` | `#ffffff` | Primary card |
| `surfaceSunken` | `#f1f2f5` | Recessed wells inside a white card (secondary buttons, tracks) |
| `surfacePressed` | `#e9ebef` | Pressed state for a white surface |

### Text
| Token | Hex | Role |
|---|---|---|
| `ink` | `#0f1419` | Primary text. Near-black, never pure black |
| `inkMuted` | `#5b6570` | Secondary text |
| `onAccent` | `#ffffff` | Text on a saturated fill |

### Semantic
Each semantic colour has a **fill** and a **text** variant, because a colour
that reads well as a large fill is too light to use as text.

| Token | Hex | Role |
|---|---|---|
| `ember` / `emberText` | `#dc2626` / `#c2261f` | Burn semantics — "money leaving". Log button, rate line |
| `emberPressed` | `#b91c1c` | Pressed state for the ember CTA |
| `sage` / `sageText` | `#15803d` | Recovered / positive deltas |
| `gold` / `goldText` | `#a16207` | Money and progress accents |

### Pastel tints
A tint is decoration-with-a-job: it separates adjacent metrics at a glance.
**Each tint must always be used with its paired ink** — that is what keeps the
text legible.

| Surface | Hex | Paired ink | Hex | Use |
|---|---|---|---|---|
| `tintPeach` | `#ffe8e3` | `tintPeachInk` | `#9f2d16` | Burn / loss |
| `tintMint` | `#dcf5e4` | `tintMintInk` | `#166534` | Recovered / positive |
| `tintSky` | `#e0edfd` | `tintSkyInk` | `#1d4ed8` | Neutral information |
| `tintLilac` | `#eae7fb` | `tintLilacInk` | `#5b21b6` | Plan / progress |

### Contrast (verified)
Every pairing below was measured and clears WCAG AA 4.5:1. Re-check with the
same method if any colour changes.

| Pair | Ratio | Pair | Ratio |
|---|---|---|---|
| `ink` on `canvas` | 17.27:1 | `emberText` on `surface` | 5.85:1 |
| `ink` on `surface` | 18.51:1 | `sageText` on `surface` | 5.02:1 |
| `inkMuted` on `canvas` | 5.53:1 | `goldText` on `surface` | 4.92:1 |
| `inkMuted` on `surface` | 5.93:1 | `onAccent` on `ember` | 4.83:1 |
| `tintPeachInk` on `tintPeach` | 6.26:1 | `tintSkyInk` on `tintSky` | 5.65:1 |
| `tintMintInk` on `tintMint` | 6.19:1 | `tintLilacInk` on `tintLilac` | 7.41:1 |

**A fill is not text.** `ember` is measured against the white label sitting on
it, not against the canvas behind it. Darkening a fill to clear 4.5:1 as *text*
is the wrong constraint and drains the colour — that mistake is what made the
first pass read as dull brick.

## Usage rules
- **Ember = burn and loss**; it is the only red family in the app. Never use ember for errors or overages — overages are neutral `inkMuted`. Errors use ember only for destructive confirmation (delete all data).
- **Sage = recovered.** Gold = money/progress accents.
- Hero number: `ink`. Its label: `inkMuted`. Rate line: `emberText`.
- **One saturated element per screen maximum** — the ember CTA. Pastel tints are quiet and do not count against this.
- A tint surface and its ink are a pair; never mix a tint with a different ink.

## Typography
| Use | Font | Size | Weight |
|---|---|---|---|
| Hero number | Space Grotesk (or Inter Tight) — must have tabular numerals | 40–44 | 500 |
| Screen titles | Inter | 22 | 500 |
| Body | Inter | 16 | 400 |
| Labels/captions | Inter | 12–13 | 400, letter-spacing 0.3 |
| Money values (non-hero) | same as body but `fontVariant: ['tabular-nums']` | — | 500 |

Two weights only: 400 and 500. Load via expo-font / @expo-google-fonts.

**Installed.** Inter is loaded via `expo-font` + `@expo-google-fonts/inter` in
`app/_layout.tsx`, which holds rendering until the faces are ready so the first
frame never flashes in the system font.

React Native does **not** synthesise weights from one file — each weight is a
separate family name. `fontWeight` alone silently does nothing on Android, so
every `type` entry carries a matching `fontFamily` from the `family` token:

| Token | Family |
|---|---|
| `family.regular` | `Inter_400Regular` |
| `family.medium` | `Inter_500Medium` |
| `family.semibold` | `Inter_600SemiBold` |

Inter has true tabular numerals, so `font.tabularNums` now does what it claims.

## Spacing and shape
- Spacing scale: 4, 8, 12, 16, 20, 24, 32 (token names s1–s7). No off-scale values.
- **Radius is generous — the soft-UI look depends on it**: cards 26, chips 22, buttons and progress bars fully rounded (`999`).
- **Borders: avoid.** Separation comes from the white-on-canvas contrast and the card shadow, not from outlines. Hairline `#e4e6eb` only where nothing else works.

## Elevation
Cards lift off the canvas with a **tight, low-opacity shadow near the edge**.
The canvas now sits close to the card colour, so a large soft cloud would read
as haze rather than depth. Android needs `elevation`; iOS uses the `shadow*`
properties. Both are set in the token.

| Token | Use | Shadow |
|---|---|---|
| `elevation.card` | Resting white card | y+3, radius 10, 6% `#0f1419`, elevation 2 |
| `elevation.button` | Primary CTA, sits above the cards | y+6, radius 14, 28% `#dc2626`, elevation 5 |

Tinted cards are **flat by default** — the white card carries the shadow.

## Motion (Phase 2)
- Durations: 150ms (taps), 250ms (screen elements), 600ms (onboarding count-up).
- Easing: standard ease-out. No springs on money numbers (springs read as playful; this app is calm and serious).
- Ticker: 1s stepped updates, no per-digit animation.
- Haptics: light impact on log, success notification on plan creation. Nothing else.

## Type tokens (implemented)
`tokens.ts` exports a `type` group where **each entry is a complete TextStyle**
pairing a size with the tracking and leading that belong to it. Screens spread
one entry (`...type.hero`) rather than assembling size/weight/spacing by hand —
a fixed `letterSpacing` across all sizes is wrong somewhere by definition.

Tracking is size-specific and follows optical sizing: large display text takes
*negative* tracking (letters read too far apart as they grow), body sits near 0,
and small labels take slightly *positive* tracking for legibility.

| Token | Size / leading | Tracking | Weight | Used for |
|---|---|---|---|---|
| `type.hero` | 44 / 48 | −1.1 | 600 | Lifetime burn number |
| `type.chipValue` | 28 / 32 | −0.6 | 600 | Stat chip values |
| `type.title` | 24 / 30 | −0.5 | 600 | Screen titles |
| `type.money` | 20 / 26 | −0.3 | 600 | Secondary money values |
| `type.heading` | 17 / 23 | −0.2 | 600 | Card headings |
| `type.body` | 16 / 24 | 0 | 400 | Body copy |
| `type.button` | 16 / 20 | +0.1 | 600 | Button labels |
| `type.bodySmall` | 14 / 20 | +0.1 | 400 | Supporting copy |
| `type.label` | 13 / 18 | +0.3 | 500 | Labels |
| `type.caption` | 12 / 16 | +0.4 | 400 | Captions, tab bar |

On a light ground, **600 replaces 500** as the emphasis weight — dark text on a
light background reads lighter than the reverse, so the heavier stem restores
the intended presence.

The older `font.size` / `font.weight` group is kept for compatibility, but new
code should use `type`. `font.tabularNums` is still the way to apply tabular
figures and must be spread into **every** money value.

## Token file
`src/theme/tokens.ts` exports a typed object `{ color, space, radius, type, font, elevation, touch }`. Components consume tokens only — no hex literals in components. This makes a design change a token-file edit, not a codebase sweep.

**Token-first rule:** if a screen needs a color that has no token, the change is REJECTED until the token is added here and to `tokens.ts` first. This single rule prevents per-screen accent drift.

**Direction never by color alone:** burned amounts carry a `−`/flame glyph, recovered amounts a `+`/label. A color-blind user must read the history screen and burn/recovered rows from glyphs and labels alone; ember/sage are reinforcement, not the encoding. This matters more in the pastel theme than it did in the dark one, because the tints are close in value — never let a peach vs mint chip be the *only* thing distinguishing loss from recovery.
