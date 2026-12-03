/**
 * Baby Boop design tokens.
 *
 * Direction: pastel baby blue / pink / butter yellow swirling behind a crisp
 * white card. Cute but premium ("the Raya for babies"): one deep plum ink for
 * text and the primary button, pastels as atmosphere, pink as the signal.
 *
 * Structure borrowed from getsorted's design rules: semantic tokens, pill
 * geometry, one soft shadow + hairlines, a strict type scale (nothing < 11px).
 */
import { Platform } from 'react-native';

export const palette = {
  // Atmosphere (the swirl)
  blue: '#BFE2FF',
  blueDeep: '#9ACFFF',
  pink: '#FFC9DE',
  pinkDeep: '#FFA8C9',
  yellow: '#FFF0B3',
  yellowDeep: '#FFE48A',
  lilac: '#E3D4FF',
  peach: '#FFD9C7',
} as const;

export const colors = {
  canvas: '#FFF9F7', // page background behind content
  surface: '#FFFFFF', // the white card
  surfaceSoft: '#FFF4F8', // tinted inner panels
  ink: '#2C2135', // deep plum: text + primary button
  inkMuted: '#7B6F86',
  inkFaint: '#B3A8BC',
  hairline: '#F1E6EC',
  accent: '#FF6FA3', // THE pink: signal only (active, hearts, highlights)
  accentSoft: '#FFE4EE',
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
  web: { boxShadow: '0 12px 40px rgba(90, 40, 90, 0.10), 0 2px 6px rgba(90, 40, 90, 0.05)' },
  default: {
    shadowColor: '#5A285A',
    shadowOpacity: 0.1,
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
