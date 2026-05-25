import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { InsightCard } from '@/components/InsightCard';
import { categorize } from '@/lib/categorizer';
import { runEngine } from '@/lib/engine';
import { CURATED_INSIGHTS } from '@/lib/curatedInsights';
import { getSession } from '@/lib/store';
import { colors, spacing, radius, typography } from '@/theme/tokens';

export default function InsightsScreen() {
  const { source, transactions } = getSession();

  const insights = useMemo(() => {
    if (source === 'demo') return CURATED_INSIGHTS;
    const agg = categorize(transactions);
    return runEngine(transactions, agg);
  }, [source, transactions]);

  const totalSavings = insights.reduce((s, i) => s + i.estimatedSaving, 0);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.summary}>
        <Text style={styles.kicker}>POTENTIAL MONTHLY SAVINGS</Text>
        <Text style={styles.total}>
          ₹{totalSavings.toLocaleString('en-IN')}
        </Text>
        <Text style={styles.totalSub}>
          {insights.length} {insights.length === 1 ? 'recommendation' : 'recommendations'}
          {' · '}
          {source === 'demo' ? 'curated for demo dataset' : 'rule-based engine'}
        </Text>
      </View>

      {insights.length === 0 ? (
        <Text style={styles.empty}>
          No actionable patterns yet. Try the demo dataset or upload more transactions.
        </Text>
      ) : (
        insights.map((ins) => <InsightCard key={ins.id} insight={ins} />)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.md,
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
  },
  summary: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.lg,
    gap: spacing.xs,
    borderLeftWidth: 4,
    borderLeftColor: colors.accent,
  },
  kicker: { ...typography.caption, color: colors.textSubtle, letterSpacing: 1 },
  total: { ...typography.display, color: colors.accent },
  totalSub: { ...typography.body, color: colors.textMuted },
  empty: { ...typography.body, color: colors.textMuted, textAlign: 'center', padding: spacing.xl },
});
