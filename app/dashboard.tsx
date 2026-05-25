import React, { useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { SpendChart } from '@/components/SpendChart';
import { AnomalyBadge } from '@/components/AnomalyBadge';
import { categorize } from '@/lib/categorizer';
import { getSession } from '@/lib/store';
import { generatePdf } from '@/lib/exportPdf';
import { colors, spacing, radius, typography } from '@/theme/tokens';

export default function DashboardScreen() {
  const { transactions, source, budgets } = getSession();
  const aggregate = useMemo(() => categorize(transactions), [transactions]);
  const chartRef = useRef<View>(null);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await generatePdf({
        chartRef,
        transactions,
        aggregate,
        budgets,
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.kicker}>{source === 'demo' ? 'DEMO DATASET' : 'YOUR UPLOAD'}</Text>
            <Text style={styles.total}>
              ₹{aggregate.totalSpend.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.totalSub}>
              {transactions.length} transactions · avg ₹
              {Math.round(aggregate.average).toLocaleString('en-IN')}/day
            </Text>
          </View>
          {aggregate.outliers.length > 0 ? (
            <AnomalyBadge
              label={`${aggregate.outliers.length} anomal${aggregate.outliers.length > 1 ? 'ies' : 'y'}`}
              tone="warn"
            />
          ) : null}
        </View>
      </View>

      <SpendChart ref={chartRef} aggregate={aggregate} variant="pie" />

      {aggregate.outliers.length > 0 ? (
        <View style={styles.outlierCard}>
          <Text style={styles.outlierTitle}>Categories above baseline</Text>
          {aggregate.outliers.map((cat) => (
            <View key={cat} style={styles.outlierRow}>
              <View style={[styles.dot, { backgroundColor: colors.category[cat] }]} />
              <Text style={styles.outlierItem}>
                {cat} — {aggregate.percentages[cat]}% of spend (₹{aggregate.totals[cat].toLocaleString('en-IN')})
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.actionRow}>
        <Pressable
          style={({ pressed }) => [styles.cta, styles.ctaSecondary, pressed && { opacity: 0.7 }]}
          onPress={() => router.push('/transactions')}
        >
          <Text style={styles.ctaTextSecondary}>Transactions</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.cta, styles.ctaSecondary, pressed && { opacity: 0.7 }]}
          onPress={() => router.push('/simulator')}
        >
          <Text style={styles.ctaTextSecondary}>What-If</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.cta, styles.ctaPrimary, pressed && { opacity: 0.8 }]}
          onPress={() => router.push('/insights')}
        >
          <Text style={styles.ctaTextPrimary}>Insights →</Text>
        </Pressable>
      </View>

      <Pressable
        style={({ pressed }) => [styles.ctaBudget, pressed && { opacity: 0.85 }]}
        onPress={() => router.push('/budget')}
      >
        <Text style={styles.ctaTextPrimary}>Set Monthly Budget 💰</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [styles.ctaExport, pressed && { opacity: 0.85 }]}
        onPress={handleExport}
        disabled={exporting}
      >
        {exporting ? (
          <View style={styles.exportLoadingRow}>
            <ActivityIndicator color="#6366F1" size="small" />
            <Text style={styles.ctaTextExport}>Generating PDF…</Text>
          </View>
        ) : (
          <Text style={styles.ctaTextExport}>📄 Export PDF Report</Text>
        )}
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
    paddingBottom: spacing.xxl,
  },
  headerCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  kicker: { ...typography.caption, color: colors.textSubtle, letterSpacing: 1 },
  total: { ...typography.display, color: colors.text },
  totalSub: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs },
  outlierCard: {
    backgroundColor: '#FFF8E1',
    padding: spacing.md,
    borderRadius: radius.md,
    gap: spacing.sm,
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
  },
  outlierTitle: { ...typography.heading, color: colors.text },
  outlierRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  outlierItem: { ...typography.body, color: colors.textMuted },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  cta: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  ctaPrimary: {
    backgroundColor: colors.primary,
  },
  ctaSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ctaTextPrimary: { ...typography.heading, color: '#FFFFFF', fontSize: 15 },
  ctaTextSecondary: { ...typography.heading, color: colors.textMuted, fontSize: 15 },
  ctaBudget: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  ctaExport: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  ctaTextExport: { ...typography.caption, color: colors.textMuted, letterSpacing: 0.5, fontWeight: '600' },
  exportLoadingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});