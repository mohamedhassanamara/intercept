// Design tokens: the single source of truth for colors and sizes.
// Flutter equivalent: a ThemeData you build once and read everywhere.

export const colors = {
  bg: '#0B1220',
  surface: '#141C2E',
  surfaceAlt: '#1B2540',
  border: '#26324F',
  text: '#E8EEFC',
  textMuted: '#8C9AB8',
  primary: '#5EEAD4',
  primaryDim: '#134E4A',
  success: '#4ADE80',
  warning: '#FBBF24',
  danger: '#F87171',
  sos: '#EF4444',
  onPrimary: '#04201D',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

export const font = {
  small: 13,
  body: 16,
  title: 22,
  hero: 40,
} as const;
