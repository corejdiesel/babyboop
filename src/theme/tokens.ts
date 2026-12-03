/**
 * Baby Boop design tokens.
 *
 * Direction (Joe, 3 Dec 2026): calm and collected. A white page, generous
 * whitespace, refined type, and Threads-launch style ribbons (baby blue, baby
 * pink, deeper rose) drawing themselves across the screen as the one moment
 * of colour. Deep plum ink for text and the primary button, rose as the signal.
 */
import { Platform } from 'react-native';

export const palette = {
  // Atmosphere (the swirl)
  blue: '#BFE2FF',
  blueDeep: '#8CC7FF',
  pink: '#FFC9DE',
  pinkDeep: '#FF9CC2',
  yellow: '#FFF0B3',
  yellowDeep: '#FFDD6B',
  lilac: '#E3D4FF',
  peach: '#FFD9C7',
} as const;

/** The three ribbon colours. */
export const ribbon = {
  blue: '#B9DDFB',
  pink: '#FBD3E2',
  rose: '#F59DBF',
} as const;

export const colors = {
  canvas: '#FFFFFF', // page background
  surface: '#FFFFFF', // cards
  surfaceSoft: '#F8F6F8', // quiet inner panels, inputs
  surfaceTint: '#FDF3F7', // the one warm tint
  ink: '#2C2135', // deep plum: text + primary button
  inkMuted: '#7B6F86',
  inkFaint: '#B3A8BC',
  hairline: '#EEEAEF',
  accent: '#EE6A9C', // THE rose: signal only (active, hearts, highlights)
  accentSoft: '#FDE6EF',
  onInk: '#FFFFFF',
  success: '#3FB98A',
  successSoft: '#DDF5EA',
  warn: '#E9A23B',
  warnSoft: '#FFF2DB',
  danger: '#E5566B',
  ...palette,
} as const;

export const radii = {
  sm: 12,
  md: 16, // inner elements
  lg: 24, // cards
  xl: 32, // hero card
  pill: 999,
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  gutter: 20,
} as const;

export const fonts = {
  display: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_600SemiBold_Italic',
  displayLight: 'Fraunces_400Regular_Italic',
  body: 'Nunito_500Medium',
  bodyBold: 'Nunito_700Bold',
  bodyHeavy: 'Nunito_800ExtraBold',
} as const;

/** Type scale: 40 hero / 30 display / 22 title / 17 lead / 15 body / 13 small / 11 caption. */
export const type = {
  hero: { fontFamily: fonts.display, fontSize: 40, lineHeight: 44, letterSpacing: -0.8 },
  display: { fontFamily: fonts.display, fontSize: 30, lineHeight: 34, letterSpacing: -0.5 },
  title: { fontFamily: fonts.display, fontSize: 22, lineHeight: 27, letterSpacing: -0.2 },
  lead: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
  bodyBold: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 21 },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  caption: {
    fontFamily: fonts.bodyHeavy,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.1,
    textTransform: 'uppercase' as const,
  },
} as const;

/** One soft shadow for the whole app. */
export const shadow = Platform.select({
  web: { boxShadow: '0 1px 2px rgba(44, 33, 53, 0.04), 0 12px 32px rgba(44, 33, 53, 0.06)' },
  default: {
    shadowColor: '#2C2135',
    shadowOpacity: 0.07,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
}) as object;

/**
 * Motion vocabulary (ported from getsorted's CSS curves so both products feel
 * related): a gentle "rise" ease for entrances, an iOS-like sheet curve, and a
 * springy "pop" overshoot for celebratory moments (the boop).
 */
export const motion = {
  rise: [0.22, 0.61, 0.36, 1] as const,
  sheet: [0.32, 0.72, 0, 1] as const,
  pop: [0.34, 1.56, 0.64, 1] as const,
  stagger: 60, // ms between staggered children
  enter: 380, // ms
  spring: { damping: 14, stiffness: 220, mass: 0.8 },
  press: { damping: 18, stiffness: 420, mass: 0.6 },
} as const;
