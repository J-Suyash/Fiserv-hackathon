import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { CategoryAggregate } from '@/lib/types';
import type { CategoryName } from '@/theme/tokens';
import { colors, spacing, radius, typography } from '@/theme/tokens';

interface SpendChartProps {
  aggregate: CategoryAggregate;
  /** 'pie' is default; 'bar' is for daily spend */
  variant?: 'pie' | 'bar';
}

/**
 * Wraps Victory pie/bar charts with a consistent card frame.
 * Bare-bones implementation: shows a legend + numeric breakdown.
 * Swap in <VictoryPie> / <VictoryBar> once deps are installed.
 */
export function SpendChart({ aggregate, variant = 'pie' }: SpendChartProps) {
  const entries = (Object.keys(aggregate.totals) as CategoryName[])
    .filter((c) => aggregate.totals[c] > 0)
    .sort((a, b) => aggregate.totals[b] - aggregate.totals[a]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        {variant === 'pie' ? 'Spend by Category' : 'Daily Spend'}
      </Text>

      {/* TODO: replace with Victory chart */}
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>
          [chart goes here — {variant}]
        </Text>
      </View>

      <View style={styles.legend}>
        {entries.map((cat) => (
          <View key={cat} style={styles.legendRow}>
            <View
              style={[
                styles.swatch,
                { backgroundColor: colors.category[cat] },
              ]}
            />
            <Text style={styles.legendLabel}>{cat}</Text>
            <Text style={styles.legendAmount}>
              ₹{aggregate.totals[cat].toLocaleString('en-IN')} ·{' '}
              {aggregate.percentages[cat]}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: { ...typography.heading, color: colors.text },
  placeholder: {
    height: 180,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { ...typography.caption, color: colors.textSubtle },
  legend: { gap: spacing.sm },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  swatch: { width: 12, height: 12, borderRadius: 3 },
  legendLabel: { ...typography.body, color: colors.text, flex: 1 },
  legendAmount: { ...typography.caption, color: colors.textMuted },
});
