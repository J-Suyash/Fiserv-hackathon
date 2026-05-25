import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Insight } from '@/lib/types';
import { colors, spacing, radius, typography } from '@/theme/tokens';

interface InsightCardProps {
  insight: Insight;
}

const SEVERITY_COLOR: Record<Insight['severity'], string> = {
  info: colors.primary,
  warn: colors.warning,
  critical: colors.danger,
};

export function InsightCard({ insight }: InsightCardProps) {
  const accent = SEVERITY_COLOR[insight.severity];

  return (
    <View style={[styles.card, { borderLeftColor: accent }]}>
      <View style={styles.headerRow}>
        <Text style={styles.headline} numberOfLines={2}>
          {insight.headline}
        </Text>
        <View style={[styles.savingPill, { backgroundColor: colors.accent }]}>
          <Text style={styles.savingText}>
            ₹{insight.estimatedSaving.toLocaleString('en-IN')}/mo
          </Text>
        </View>
      </View>
      <Text style={styles.detail}>{insight.detail}</Text>
      {insight.category ? (
        <Text style={[styles.category, { color: accent }]}>
          {insight.category.toUpperCase()}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    padding: spacing.md,
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  headline: { ...typography.heading, color: colors.text, flex: 1 },
  savingPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  savingText: { ...typography.caption, color: '#06281C', fontWeight: '700' },
  detail: { ...typography.body, color: colors.textMuted },
  category: { ...typography.caption, letterSpacing: 1 },
});
