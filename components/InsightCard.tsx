import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Insight } from '@/lib/types';
import { colors, spacing, radius, typography } from '@/theme/tokens';

interface InsightCardProps {
  insight: Insight;
}

const SEVERITY_CONFIG: Record<Insight['severity'], { bg: string; border: string; icon: string; text: string }> = {
  info:     { bg: '#E8F8F5', border: colors.primary,  icon: '💡', text: '#0D7A63' },
  warn:     { bg: '#FFF8E1', border: colors.warning,  icon: '⚠️', text: '#B46000' },
  critical: { bg: '#FFF0EE', border: colors.negative, icon: '🔴', text: '#B91C1C' },
};

export function InsightCard({ insight }: InsightCardProps) {
  const config = SEVERITY_CONFIG[insight.severity];

  return (
    <View style={[styles.card, { borderLeftColor: config.border, backgroundColor: config.bg }]}>
      <View style={styles.headerRow}>
        <Text style={styles.icon}>{config.icon}</Text>
        <Text style={styles.headline} numberOfLines={2}>
          {insight.headline}
        </Text>
        <View style={[styles.savingPill, { backgroundColor: colors.positive }]}>
          <Text style={styles.savingText}>
            ₹{insight.estimatedSaving.toLocaleString('en-IN')}/mo
          </Text>
        </View>
      </View>
      <Text style={styles.detail}>{insight.detail}</Text>
      {insight.category ? (
        <Text style={[styles.category, { color: config.text }]}>
          {insight.category.toUpperCase()}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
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
  icon: { fontSize: 18 },
  headline: { ...typography.heading, color: colors.text, flex: 1 },
  savingPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  savingText: { ...typography.caption, color: '#FFFFFF', fontWeight: '700' },
  detail: { ...typography.body, color: colors.textMuted, lineHeight: 20 },
  category: { ...typography.caption, letterSpacing: 1, fontWeight: '700' },
});