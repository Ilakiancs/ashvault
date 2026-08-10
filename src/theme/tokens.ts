import type { TextStyle, ViewStyle } from 'react-native';

/**
 * Design tokens — the single source of truth for color, spacing, radius and type.
 * See docs/05-theme.md.
 *
 * Light, soft-UI identity: a cool off-white ground, white cards lifted by soft
 * shadows, and pastel tint surfaces that give each metric its own quiet colour.
 *
 * Token-first rule: if a screen needs a colour that has no token here, add the
 * token here first. Components must never contain a hex literal.
 */

export const color = {
  /** App background — cool grey-blue, so white cards read as lifted. */
  canvas: '#e8edf2',
  /** Primary card surface. */
  surface: '#ffffff',
  /** Recessed surface for wells and tracks inside a white card. */
  surfaceSunken: '#f1f4f8',
  /** Pressed state for a white surface. */
  surfacePressed: '#e9eef4',

  /** Primary text. Near-black, never pure black. */
  ink: '#16202b',
  /** Secondary text — meets 4.5:1 on canvas and surface. */
  inkMuted: '#5c6b7a',
  /** Text on a saturated fill. */
  onAccent: '#ffffff',

  /**
   * Burn semantics — "money leaving".
   *
   * Two variants, because a colour that reads well as a large fill is too light
   * to use as text. `ember` is the button/fill; `emberText` is the darkened
   * variant used wherever the colour carries words. Every text pairing here
   * clears 4.5:1 on both `surface` and `canvas` — see docs/05-theme.md.
   */
  ember: '#b83a24',
  emberPressed: '#962e1c',
  emberText: '#b83a24',
  /** Recovered / positive. */
  sage: '#26744a',
  sageText: '#26744a',
  /** Progress and money accents. */
  gold: '#8a6516',
  goldText: '#8a6516',

  /* ---- Pastel tints. Each metric gets its own quiet surface. ---- */
  /** Burn / loss contexts. */
  tintPeach: '#fbdfd6',
  tintPeachInk: '#8f3823',
  /** Recovered / positive contexts. */
  tintMint: '#d8ecdd',
  tintMintInk: '#245c39',
  /** Neutral informational contexts. */
  tintSky: '#d8e6f5',
  tintSkyInk: '#22496f',
  /** Plan / progress contexts. */
  tintLilac: '#e3e0f3',
  tintLilacInk: '#443a72',

  /** Unfilled portion of a progress track. */
  track: '#dde4ec',
  /** Hairline separator, used sparingly — shadow and surface do most of the work. */
  hairline: '#dce3ea',
  /** Disabled fill. */
  disabled: '#d5dce4',
  /** Dimming layer behind a modal sheet — pushes the background back. */
  scrim: 'rgba(22,32,43,0.32)',
  /** Explicit absence of colour, e.g. the unused edges of a CSS triangle. */
  transparent: 'transparent',
} as const;

/** Spacing scale s1–s7. No off-scale values anywhere in the app. */
export const space = {
  s1: 4,
  s2: 8,
  s3: 12,
  s4: 16,
  s5: 20,
  s6: 24,
  s7: 32,
} as const;

/** Generous radii — the soft-UI look depends on them. */
export const radius = {
  card: 26,
  chip: 22,
  button: 999,
  bar: 999,
} as const;

/**
 * Type scale.
 *
 * Tracking and leading are SIZE-SPECIFIC, never one value for everything:
 * large display text needs negative tracking (letters read too far apart as they
 * grow) and tight leading; small text needs slightly positive tracking to stay
 * legible. Each entry is a complete, ready-to-spread TextStyle so a screen
 * cannot accidentally pair a size with the wrong tracking.
 */
export const type = {
  hero: {
    fontSize: 44,
    lineHeight: 48,
    letterSpacing: -1.1,
    fontWeight: '600',
  },
  money: {
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.5,
    fontWeight: '600',
  },
  heading: {
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.2,
    fontWeight: '600',
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
    fontWeight: '400',
  },
  bodySmall: {
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
    fontWeight: '400',
  },
  /** The large value inside a stat chip. */
  chipValue: {
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.6,
    fontWeight: '600',
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.3,
    fontWeight: '500',
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.4,
    fontWeight: '400',
  },
  button: {
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0.1,
    fontWeight: '600',
  },
} as const satisfies Record<string, TextStyle>;

/**
 * Kept for compatibility with older call sites. Prefer `type` above — it pairs
 * each size with the tracking and leading that belong to it.
 */
export const font = {
  size: {
    hero: type.hero.fontSize,
    title: type.title.fontSize,
    body: type.body.fontSize,
    label: type.label.fontSize,
    caption: type.caption.fontSize,
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
  },
  letterSpacing: {
    label: type.label.letterSpacing,
  },
  /**
   * Spread into a TextStyle for any numeric value so digit width never jumps.
   * Typed as a mutable TextStyle because React Native rejects a readonly array.
   */
  tabularNums: { fontVariant: ['tabular-nums'] } as TextStyle,
} as const;

/**
 * Elevation. In this theme cards separate from the ground by a soft shadow
 * rather than by a surface step. Shadows are wide and low-opacity — a hard
 * shadow reads as a drop-shadow effect rather than as depth.
 *
 * Android needs `elevation`; iOS uses the shadow* properties.
 */
export const elevation = {
  none: {},
  /** Standard resting card. */
  card: {
    shadowColor: '#1d2b3a',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  /** The primary CTA sits slightly higher than the cards. */
  button: {
    shadowColor: '#a3301c',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
} as const satisfies Record<string, ViewStyle>;

/** Minimum hit target on every interactive element. */
export const touch = {
  minTarget: 44,
} as const;

export const tokens = { color, space, radius, type, font, elevation, touch } as const;

export type Color = keyof typeof color;
export type Space = keyof typeof space;
export type TypeStyle = keyof typeof type;
