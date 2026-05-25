import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, radius, typography } from '@/theme/tokens';

interface AnomalyBadgeProps {
  label?: string;
  tone?: 'warn' | 'danger';
}

export function AnomalyBadge({ label = 'Anomaly', tone = 'warn' }: AnomalyBadgeProps) {
  const bg = tone === 'danger' ? colors.danger : colors.warning;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  text: { ...typography.caption, color: '#1F1300', fontWeight: '700' },
});
