import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, radius, typography } from '@/theme/tokens';

interface AnomalyBadgeProps {
  label?: string;
  tone?: 'warn' | 'danger';
}

const TONE_CONFIG = {
  warn:   { bg: '#FFF8E1', text: '#B46000', border: colors.warning },
  danger: { bg: '#FFF0EE', text: '#B91C1C', border: colors.negative },
};

export function AnomalyBadge({ label = 'Anomaly', tone = 'warn' }: AnomalyBadgeProps) {
  const cfg = TONE_CONFIG[tone];
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg, borderColor: cfg.border }]}>
      <Text style={[styles.text, { color: cfg.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  text: { ...typography.caption, fontWeight: '700' },
});