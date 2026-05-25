import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { SpendChart } from '@/components/SpendChart';
import { AnomalyBadge } from '@/components/AnomalyBadge';
import { categorize } from '@/lib/categorizer';
import { getSession } from '@/lib/store';
import { colors, spacing, radius, typography } from '@/theme/tokens';

export default function DashboardScreen() {
  const { transactions, source } = getSession();
  const aggregate = useMemo(() => categorize(transactions), [transactions]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.kicker}>{source === 'demo' ? 'DEMO DATASET' : 'YOUR UPLOAD'}</Text>
          <Text style={styles.total}>
            ₹{aggregate.totalSpend.toLocaleString('en-IN')}
          </Text>
          <Text style={styles.totalSub}>
            across {transactions.length} transactions · avg ₹
            {Math.round(aggregate.average).toLocaleString('en-IN')}/day
          </Text>
        </View>
        {aggregate.outliers.length > 0 ? (
          <AnomalyBadge label={`${aggregate.outliers.length} anomaly`} tone="warn" />
        ) : null}
      </View>

      <SpendChart aggregate={aggregate} variant="pie" />
      <SpendChart aggregate={aggregate} variant="bar" />

      {aggregate.outliers.length > 0 ? (
        <View style={styles.outlierCard}>
          <Text style={styles.outlierTitle}>Categories above baseline</Text>
          {aggregate.outliers.map((cat) => (
            <Text key={cat} style={styles.outlierItem}>
              • {cat} — {aggregate.percentages[cat]}% of spend
            </Text>
          ))}
        </View>
      ) : null}

      <Pressable
        style={({ pressed }) => [styles.cta, pressed && { opacity: 0.85 }]}
        onPress={() => router.push('/insights')}
      >
        <Text style={styles.ctaText}>View Insights →</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.lg,
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  kicker: { ...typography.caption, color: colors.textSubtle, letterSpacing: 1 },
  total: { ...typography.display, color: colors.text },
  totalSub: { ...typography.body, color: colors.textMuted },
  outlierCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
    gap: spacing.xs,
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
  },
  outlierTitle: { ...typography.heading, color: colors.text, marginBottom: spacing.xs },
  outlierItem: { ...typography.body, color: colors.textMuted },
  cta: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  ctaText: { ...typography.heading, color: '#FFFFFF' },
});
