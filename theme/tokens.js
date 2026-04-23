import { StyleSheet } from 'react-native';

// Light theme — the original design system palette.
const lightColors = {
  scheme: 'light',

  background: '#FFFFFF',
  surface: '#FAFAFA',
  surfaceElevated: '#F3F4F6',

  text: '#0A0A0A',
  textSecondary: '#4B5563',
  textMuted: '#9CA3AF',

  border: '#E5E7EB',
  borderStrong: '#D1D5DB',

  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primarySoft: '#EFF6FF',

  success: '#059669',
  successSoft: '#ECFDF5',
  warning: '#D97706',
  warningSoft: '#FFFBEB',
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',

  chartLine: '#2563EB',
  chartGrid: '#F3F4F6',
};

// Dark theme — tuned for comfortable evening use. Keeps the same blue accent
// so brand identity stays consistent; surfaces are warm-black greys (not pure
// black) to reduce OLED smearing and match the "calm" feel of the light theme.
const darkColors = {
  scheme: 'dark',

  background: '#0B0F14',
  surface: '#131924',
  surfaceElevated: '#1C2432',

  text: '#F3F4F6',
  textSecondary: '#B0B8C4',
  textMuted: '#6B7280',

  border: '#1F2937',
  borderStrong: '#374151',

  primary: '#60A5FA',
  primaryDark: '#3B82F6',
  primarySoft: '#17213A',

  success: '#34D399',
  successSoft: '#0F2A22',
  warning: '#FBBF24',
  warningSoft: '#2A2011',
  danger: '#F87171',
  dangerSoft: '#2B1414',

  chartLine: '#60A5FA',
  chartGrid: '#1F2937',
};

// The exported `colors` object is intentionally mutable so that calling
// `applyColorScheme('dark')` at boot swaps every screen's palette before any
// StyleSheet.create runs. Screens keep importing `colors` by reference — we
// just overwrite its fields in place here.
export const colors = { ...lightColors };

export const COLOR_SCHEMES = {
  light: lightColors,
  dark: darkColors,
};

// Swap the live `colors` object to match the requested scheme. Call this
// BEFORE any screen module loads its StyleSheet.create — otherwise the old
// values will be baked in and a full JS reload is required to pick up the
// new palette. See theme/themeBoot.js for the one place we do that.
export const applyColorScheme = (scheme) => {
  const next = COLOR_SCHEMES[scheme] || COLOR_SCHEMES.light;
  Object.keys(colors).forEach((k) => delete colors[k]);
  Object.assign(colors, next);
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

export const type = {
  display: 40,
  title: 28,
  heading: 20,
  subtitle: 17,
  body: 15,
  bodySmall: 13,
  label: 12,
  caption: 11,
};

export const weight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

export const hairline = StyleSheet.hairlineWidth;
