# 05 — Theme

**Light, soft-UI app.** A cool off-white ground, white cards lifted by soft
shadows, and pastel tint surfaces that give each metric its own quiet colour.
A dark theme is post-MVP.

> Changed from the original dark-navy direction. The founder chose a light,
> pastel reference; this document and `src/theme/tokens.ts` were rewritten to
> match. Any older text describing a "dark navy identity" is superseded.

## Palette
Implemented in `src/theme/tokens.ts`. Every value below is a token; components
never contain a hex literal.

### Ground and surfaces
| Token | Hex | Role |
|---|---|---|
| `canvas` | `#e8edf2` | App background — cool grey-blue, so white cards read as lifted |
| `surface` | `#ffffff` | Primary card |
| `surfaceSunken` | `#f1f4f8` | Recessed wells inside a white card (secondary buttons, tracks) |
| `surfacePressed` | `#e9eef4` | Pressed state for a white surface |

### Text
| Token | Hex | Role |
|---|---|---|
| `ink` | `#16202b` | Primary text. Near-black, never pure black |
| `inkMuted` | `#5c6b7a` | Secondary text |
| `onAccent` | `#ffffff` | Text on a saturated fill |

### Semantic
Each semantic colour has a **fill** and a **text** variant, because a colour
that reads well as a large fill is too light to use as text.

| Token | Hex | Role |
|---|---|---|
| `ember` / `emberText` | `#b83a24` | Burn semantics — "money leaving". Log button, rate line |
| `emberPressed` | `#962e1c` | Pressed state for the ember CTA |
| `sage` / `sageText` | `#26744a` | Recovered / positive deltas |
| `gold` / `goldText` | `#8a6516` | Money and progress accents |

### Pastel tints
A tint is decoration-with-a-job: it separates adjacent metrics at a glance.
**Each tint must always be used with its paired ink** — that is what keeps the
text legible.

| Surface | Hex | Paired ink | Hex | Use |
|---|---|---|---|---|
| `tintPeach` | `#fbdfd6` | `tintPeachInk` | `#8f3823` | Burn / loss |
| `tintMint` | `#d8ecdd` | `tintMintInk` | `#245c39` | Recovered / positive |
| `tintSky` | `#d8e6f5` | `tintSkyInk` | `#22496f` | Neutral information |
| `tintLilac` | `#e3e0f3` | `tintLilacInk` | `#443a72` | Plan / progress |

### Contrast (verified)
Every pairing below was measured and clears WCAG AA 4.5:1. Re-check with the
same method if any colour changes.

| Pair | Ratio | Pair | Ratio |
|---|---|---|---|
| `ink` on `canvas` | 13.98:1 | `emberText` on `surface` | 5.72:1 |
| `ink` on `surface` | 16.46:1 | `sageText` on `surface` | 5.71:1 |
| `inkMuted` on `canvas` | 4.64:1 | `goldText` on `surface` | 5.31:1 |
| `inkMuted` on `surface` | 5.47:1 | `onAccent` on `ember` | 5.72:1 |
| `tintPeachInk` on `tintPeach` | 6.03:1 | `tintSkyInk` on `tintSky` | 7.36:1 |
| `tintMintInk` on `tintMint` | 6.36:1 | `tintLilacInk` on `tintLilac` | 7.75:1 |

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

**Not yet installed.** Phase 0 uses the platform default font; `font.size` and
`font.weight` tokens exist in `src/theme/tokens.ts` but no custom family is loaded.
Add `expo-font` + the Google Fonts packages when the theme lands in Phase 2 — until
then, verify tabular numerals still line up, since the platform default may not have
them. Money values already spread the `font.tabularNums` token.

## Spacing and shape
- Spacing scale: 4, 8, 12, 16, 20, 24, 32 (token names s1–s7). No off-scale values.
- **Radius is generous — the soft-UI look depends on it**: cards 26, chips 22, buttons and progress bars fully rounded (`999`).
- **Borders: avoid.** Separation comes from the white-on-canvas contrast and the card shadow, not from outlines. Hairline `#dce3ea` only where nothing else works.

## Elevation
Cards lift off the canvas with a **soft, wide, low-opacity shadow**. A hard or
tight shadow reads as a drop-shadow effect rather than as depth. Android needs
`elevation`; iOS uses the `shadow*` properties. Both are set in the token.

| Token | Use | Shadow |
|---|---|---|
| `elevation.card` | Resting white card | y+8, radius 18, 8% `#1d2b3a`, elevation 3 |
| `elevation.button` | Primary CTA, sits above the cards | y+8, radius 16, 30% `#a3301c`, elevation 6 |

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
