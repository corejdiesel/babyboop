/**
 * Baby Boop design tokens.
 *
 * Direction "Soft glow" (Joe, 3 Dec 2026, inspired by the feel of Teamtailor):
 * modern, slick but friendly. A white canvas (always light, no dark mode), soft blurred orbs of
 * pink, butter and baby blue, generous rounded corners, and one light grotesk
 * (Hanken Grotesk). Warm near-black ink for text and the primary button; pink
 * leads, butter supports, baby blue is new; rose is a signal only.
 * Moodboard: https://claude.ai/artifact/XV7UUyGgmtxd73iStopkQP
 */
import { Platform } from 'react-native';

export const palette = {
  // Atmosphere (the orbs)
  pinkSoft: '#FBE3F2',
  pink: '#F6B8DD',
  pinkDeep: '#EE86C4',
  yellowSoft: '#F8F6D2',
  yellow: '#EDEB9A',
  yellowDeep: '#DCDA5E',
  blueSoft: '#E6F2FC',
  blue: '#C9E3F8',
  blueDeep: '#8FC2EC',
  lilac: '#E8DDF6',
  peach: '#F9DCCB',
} as const;

/** The three ribbon colours (welcome and landing animation only). */
export const ribbon = {
  blue: '#C9E3F8',
  pink: '#F6B8DD',
  rose: '#EE86C4',
} as const;

export const colors = {
  canvas: '#FFFFFF', // white page, always light (Joe: white backgrounds, never dark)
  surface: '#FFFFFF', // cards
  surfaceGlass: 'rgba(255,255,255,0.85)', // cards over orbs
  surfaceSoft: '#EFEBE5', // "mist": quiet inner panels, inputs, idle bubbles
  surfaceTint: '#FBE3F2', // the one warm tint
  greige: '#E6E0D6', // section bands, wall behind cards
  ink: '#2A2125', // warm near-black: text + primary button
  inkMuted: '#75696E',
  inkFaint: '#B2A9AC',
  hairline: '#E7E1DA',
  accent: '#E0479E', // rose: signal only (active, hearts, unread)
  accentSoft: '#FBE3F2',
  highlight: '#EDEB9A', // butter: the selected answer / current bubble
  onInk: '#FFFFFF',
  success: '#3FA97F',
  successSoft: '#DDF2E7',
  warn: '#C98A1E',
  warnSoft: '#F8F6D2',
  danger: '#D9475E',
  ...palette,
} as const;

export const radii = {
  sm: 14,
  md: 20, // inner elements, inputs
  lg: 28, // cards
  xl: 40, // hero card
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

/**
 * One family: Hanken Grotesk. The old serif-italic accent ("displayItalic")
 * now maps to the light weight, so an accent word reads lighter, not slanted.
 */
export const fonts = {
  display: 'HankenGrotesk_400Regular',
  displayItalic: 'HankenGrotesk_300Light',
  displayLight: 'HankenGrotesk_300Light',
  body: 'HankenGrotesk_400Regular',
  bodyBold: 'HankenGrotesk_500Medium',
  bodyHeavy: 'HankenGrotesk_600SemiBold',
} as const;

/** Type scale: 40 hero / 30 display / 22 title / 17 lead / 15 body / 13 small / 11 caption. */
export const type = {
  hero: { fontFamily: fonts.displayLight, fontSize: 40, lineHeight: 43, letterSpacing: -1.4 },
  display: { fontFamily: fonts.display, fontSize: 30, lineHeight: 33, letterSpacing: -0.9 },
  title: { fontFamily: fonts.display, fontSize: 22, lineHeight: 26, letterSpacing: -0.45 },
  lead: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24, letterSpacing: -0.1 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
  bodyBold: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 21 },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  caption: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
} as const;

/** One soft shadow for the whole app. */
export const shadow = Platform.select({
  web: { boxShadow: '0 1px 2px rgba(42, 33, 37, 0.03), 0 16px 40px rgba(42, 33, 37, 0.05)' },
  default: {
    shadowColor: '#2A2125',
    shadowOpacity: 0.05,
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
