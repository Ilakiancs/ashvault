import type { TextStyle, ViewStyle } from 'react-native';

/**
 * Design tokens — the single source of truth for color, spacing, radius and type.
 * See docs/05-theme.md.
 *
 * Light, soft-UI identity: a near-white neutral ground, white cards lifted by
 * tight shadows, and crisp pastel tints that give each metric its own colour.
 *
 * Token-first rule: if a screen needs a colour that has no token here, add the
 * token here first. Components must never contain a hex literal.
 */

export const color = {
  /**
   * App background — a near-white neutral grey.
   *
   * Deliberately close to the card colour: the separation comes from the card
   * shadow, not from a heavy grey ground. A blue-tinted canvas reads as older
   * Material design, so this stays neutral.
   */
  canvas: '#f6f7f9',
  /** Primary card surface. */
  surface: '#ffffff',
  /** Recessed surface for wells and tracks inside a white card. */
  surfaceSunken: '#f1f2f5',
  /** Pressed state for a white surface. */
  surfacePressed: '#e9ebef',

  /** Primary text. Near-black, never pure black. */
  ink: '#0f1419',
  /** Secondary text — meets 4.5:1 on canvas and surface. */
  inkMuted: '#5b6570',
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
  ember: '#dc2626',
  emberPressed: '#b91c1c',
  emberText: '#c2261f',
  /** Recovered / positive. */
  sage: '#15803d',
  sageText: '#15803d',
  /** Progress and money accents. */
  gold: '#a16207',
  goldText: '#a16207',

  /* ---- Pastel tints. Each metric gets its own quiet surface. ---- */
  /** Burn / loss contexts. */
  tintPeach: '#ffe8e3',
  tintPeachInk: '#9f2d16',
  /** Recovered / positive contexts. */
  tintMint: '#dcf5e4',
  tintMintInk: '#166534',
  /** Neutral informational contexts. */
  tintSky: '#e0edfd',
  tintSkyInk: '#1d4ed8',
  /** Plan / progress contexts. */
  tintLilac: '#eae7fb',
  tintLilacInk: '#5b21b6',

  /** Unfilled portion of a progress track. */
  track: '#e4e6eb',
  /** Hairline separator, used sparingly — shadow and surface do most of the work. */
  hairline: '#e4e6eb',
  /** Disabled fill. */
  disabled: '#dcdfe4',
  /** Dimming layer behind a modal sheet — pushes the background back. */
  scrim: 'rgba(15,20,25,0.4)',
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
/**
 * Font families, keyed by the weight they carry.
 *
 * React Native does not synthesise weights from a single file — each weight is
 * a separate family name. So `fontWeight` alone would silently do nothing on
 * Android; the family is what actually selects the cut.
 */
export const family = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
} as const;

export const type = {
  hero: {
    fontSize: 44,
    lineHeight: 48,
    letterSpacing: -1.1,
    fontWeight: '600',
    fontFamily: family.semibold,
  },
  money: {
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.3,
    fontWeight: '600',
    fontFamily: family.semibold,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.5,
    fontWeight: '600',
    fontFamily: family.semibold,
  },
  heading: {
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.2,
    fontWeight: '600',
    fontFamily: family.semibold,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
    fontWeight: '400',
    fontFamily: family.regular,
  },
  bodySmall: {
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
    fontWeight: '400',
    fontFamily: family.regular,
  },
  /** The large value inside a stat chip. */
  chipValue: {
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.6,
    fontWeight: '600',
    fontFamily: family.semibold,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.3,
    fontWeight: '500',
    fontFamily: family.medium,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.4,
    fontWeight: '400',
    fontFamily: family.regular,
  },
  button: {
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0.1,
    fontWeight: '600',
    fontFamily: family.semibold,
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
  /**
   * Standard resting card. Tighter and lighter than a broad ambient shadow —
   * the canvas now sits close to the card colour, so the lift comes from a
   * crisp near-edge shadow rather than a large soft cloud.
   */
  card: {
    shadowColor: '#0f1419',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  /** The primary CTA sits slightly higher than the cards. */
  button: {
    shadowColor: '#dc2626',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
} as const satisfies Record<string, ViewStyle>;

/** Minimum hit target on every interactive element. */
export const touch = {
  minTarget: 44,
} as const;

export const tokens = {
  color,
  space,
  radius,
  type,
  family,
  font,
  elevation,
  touch,
} as const;

export type Color = keyof typeof color;
export type Space = keyof typeof space;
export type TypeStyle = keyof typeof type;
