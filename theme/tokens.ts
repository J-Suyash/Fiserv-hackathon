/**
 * Design tokens for Spend Smart.
 * Keep this file dependency-free so any component or screen can import it.
 */

export const colors = {
  // Brand
  primary: '#6366F1',       // indigo-500
  primaryDark: '#4F46E5',
  accent: '#10B981',        // emerald-500 (savings/positive)
  warning: '#F59E0B',       // amber-500 (anomaly)
  danger: '#EF4444',        // red-500 (overspend)

  // Surfaces
  bg: '#0F172A',            // slate-900
  surface: '#1E293B',       // slate-800
  surfaceAlt: '#334155',    // slate-700
  border: '#475569',        // slate-600

  // Text
  text: '#F8FAFC',          // slate-50
  textMuted: '#CBD5E1',     // slate-300
  textSubtle: '#94A3B8',    // slate-400

  // Category palette (stable order matters for charts)
  category: {
    Food: '#F97316',        // orange-500
    Travel: '#3B82F6',      // blue-500
    Subscriptions: '#A855F7', // purple-500
    Shopping: '#EC4899',    // pink-500
    Utilities: '#14B8A6',   // teal-500
    Other: '#64748B',       // slate-500
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 20,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 32, fontWeight: '700' as const, lineHeight: 40 },
  title: { fontSize: 22, fontWeight: '700' as const, lineHeight: 28 },
  heading: { fontSize: 18, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '500' as const, lineHeight: 18 },
};

export type CategoryName = keyof typeof colors.category;
