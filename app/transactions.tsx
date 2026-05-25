import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { getSession } from '@/lib/store';
import { categorize } from '@/lib/categorizer';
import type { CategoryName } from '@/theme/tokens';
import { colors, spacing, radius, typography } from '@/theme/tokens';

const CATEGORY_CONFIG: Record<CategoryName, { emoji: string; color: string; label: string }> = {
  Food:          { emoji: '🍔', color: colors.category.Food, label: 'Food' },
  Travel:        { emoji: '🚗', color: colors.category.Travel, label: 'Travel' },
  Subscriptions: { emoji: '📺', color: colors.category.Subscriptions, label: 'Subscriptions' },
  Shopping:      { emoji: '🛍️', color: colors.category.Shopping, label: 'Shopping' },
  Utilities:     { emoji: '⚡', color: colors.category.Utilities, label: 'Utilities' },
  Other:         { emoji: '📦', color: colors.category.Other, label: 'Other' },
};

const CATEGORY_TYPE: Record<CategoryName, string> = {
  Food: 'Food & Dining',
  Travel: 'Transport & Travel',
  Subscriptions: 'Services',
  Shopping: 'Shopping',
  Utilities: 'Bills & Utilities',
  Other: 'Miscellaneous',
};

const ALL_CATEGORIES: (CategoryName | 'All')[] = [
  'All', 'Food', 'Travel', 'Subscriptions', 'Shopping', 'Utilities', 'Other',
];

type TxFlag = 'normal' | 'overspend' | 'spike' | 'recurring';

export default function TransactionsScreen() {
  const { transactions, source } = getSession();
  const [filter, setFilter] = useState<CategoryName | 'All'>('All');

  const aggregate = useMemo(() => categorize(transactions), [transactions]);
  const avgDaily = aggregate.average;

  const dailyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of transactions) {
      map.set(tx.date, (map.get(tx.date) ?? 0) + tx.amount);
    }
    return map;
  }, [transactions]);

  const recurringMerchants = useMemo(() => {
    const groups = new Map<string, string[]>();
    for (const tx of transactions) {
      const key = tx.merchant.trim().toLowerCase();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(tx.date);
    }
    const set = new Set<string>();
    for (const [merchant, dates] of groups) {
      if (dates.length < 2) continue;
      const sd = [...dates].sort();
      const gaps: number[] = [];
      for (let i = 1; i < sd.length; i++) {
        gaps.push(Math.round((new Date(sd[i]).getTime() - new Date(sd[i - 1]).getTime()) / 86400000));
      }
      const avgGap = gaps.reduce((a, b) => a + b, 0) / gaps.length;
      if (avgGap >= 25 && avgGap <= 35 && gaps.every((g) => g >= 20 && g <= 40)) {
        set.add(merchant);
      }
    }
    return set;
  }, [transactions]);

  const flagTx = useMemo(() => {
    const flagged = new Map<number, TxFlag>();
    const outlierSet = new Set(aggregate.outliers);
    const spikeThreshold = avgDaily * 1.5;

    transactions.forEach((tx, i) => {
      const dayTotal = dailyMap.get(tx.date) ?? 0;
      const isOverspend = tx.amount > avgDaily * 2 && outlierSet.has(tx.category);
      const isSpike = dayTotal > spikeThreshold * 1.5;
      const isRecurring = recurringMerchants.has(tx.merchant.trim().toLowerCase());

      if (isOverspend) flagged.set(i, 'overspend');
      else if (isSpike) flagged.set(i, 'spike');
      else if (isRecurring) flagged.set(i, 'recurring');
      else flagged.set(i, 'normal');
    });
    return flagged;
  }, [transactions, aggregate, dailyMap, avgDaily, recurringMerchants]);

  const sorted = useMemo(
    () => [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.amount - a.amount),
    [transactions]
  );

  const filtered = filter === 'All' ? sorted : sorted.filter((t) => t.category === filter);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const tx of filtered) {
      const group = map.get(tx.date) ?? [];
      group.push(tx);
      map.set(tx.date, group);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const overspendCount = [...flagTx.values()].filter((f) => f === 'overspend').length;
  const spikeCount = [...flagTx.values()].filter((f) => f === 'spike').length;
  const recurringCount = [...flagTx.values()].filter((f) => f === 'recurring').length;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.kicker}>{source === 'demo' ? 'DEMO DATASET' : 'YOUR UPLOAD'}</Text>
      <Text style={styles.title}>{filtered.length} Transactions</Text>

      {(overspendCount > 0 || spikeCount > 0 || recurringCount > 0) && (
        <View style={styles.flagSummary}>
          {overspendCount > 0 && (
            <View style={[styles.flagPill, { backgroundColor: '#FFF0EE' }]}>
              <Text style={[styles.flagPillText, { color: colors.negative }]}>
                {overspendCount} overspend
              </Text>
            </View>
          )}
          {spikeCount > 0 && (
            <View style={[styles.flagPill, { backgroundColor: '#FFF8E1' }]}>
              <Text style={[styles.flagPillText, { color: '#B46000' }]}>
                {spikeCount} spike day
              </Text>
            </View>
          )}
          {recurringCount > 0 && (
            <View style={[styles.flagPill, { backgroundColor: '#E8F8F5' }]}>
              <Text style={[styles.flagPillText, { color: colors.primary }]}>
                {recurringCount} recurring
              </Text>
            </View>
          )}
        </View>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {ALL_CATEGORIES.map((cat) => {
          const isActive = filter === cat;
          const cfg = cat === 'All' ? null : CATEGORY_CONFIG[cat];
          return (
            <Pressable
              key={cat}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              onPress={() => setFilter(cat)}
            >
              <Text style={styles.filterEmoji}>{cfg ? cfg.emoji : '📋'}</Text>
              <Text style={[styles.filterLabel, isActive && styles.filterLabelActive]}>
                {cat}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {grouped.map(([date, txs]) => (
        <View key={date} style={styles.dateGroup}>
          <Text style={styles.dateHeader}>
            {formatDate(date)} · {formatDay(date)}
          </Text>
          {txs.map((tx, i) => {
            const cfg = CATEGORY_CONFIG[tx.category];
            const originalIdx = transactions.indexOf(tx);
            const flag = flagTx.get(originalIdx) ?? 'normal';
            const flagStyle = flagStyles[flag];
            return (
              <View
                key={`${tx.date}-${tx.merchant}-${tx.amount}-${i}`}
                style={[styles.txRow, { borderLeftColor: flagStyle.color, borderLeftWidth: 3 }]}
              >
                <View style={[styles.txIcon, { backgroundColor: cfg.color + '22' }]}>
                  <Text style={styles.txEmoji}>{cfg.emoji}</Text>
                </View>
                <View style={styles.txInfo}>
                  <View style={styles.txMerchantRow}>
                    <Text style={styles.txMerchant} numberOfLines={1}>{tx.merchant}</Text>
                    {flag !== 'normal' && (
                      <View style={[styles.flagBadge, { backgroundColor: flagStyle.bg }]}>
                        <Text style={[styles.flagBadgeText, { color: flagStyle.color }]}>
                          {flagStyle.label}
                        </Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.txTagRow}>
                    <View style={[styles.txTag, { backgroundColor: cfg.color + '33' }]}>
                      <Text style={[styles.txTagText, { color: cfg.color }]}>{cfg.label}</Text>
                    </View>
                    <View style={[styles.txTag, { backgroundColor: colors.surfaceAlt }]}>
                      <Text style={[styles.txTagText, { color: colors.textSubtle }]}>{CATEGORY_TYPE[tx.category]}</Text>
                    </View>
                  </View>
                </View>
                <Text style={styles.txAmount}>₹{tx.amount.toLocaleString('en-IN')}</Text>
              </View>
            );
          })}
        </View>
      ))}

      {filtered.length === 0 && (
        <Text style={styles.empty}>No transactions in this category.</Text>
      )}

      <View style={styles.legend}>
        <Text style={styles.legendTitle}>Flags</Text>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: colors.danger }]} />
          <Text style={styles.legendText}>Overspend — above 2× daily avg in an outlier category</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: colors.warning }]} />
          <Text style={styles.legendText}>Spike day — total day spend above 1.5× average</Text>
        </View>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
          <Text style={styles.legendText}>Recurring — monthly subscription detected</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const flagStyles: Record<TxFlag, { color: string; bg: string; label: string }> = {
  normal:    { color: colors.textSubtle, bg: 'transparent', label: '' },
  overspend: { color: colors.negative,  bg: '#FFF0EE',  label: 'overspend' },
  spike:     { color: '#B46000', bg: '#FFF8E1', label: 'spike' },
  recurring: { color: colors.primary,  bg: '#E8F8F5', label: 'recurring' },
};

function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDay(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday: 'long' });
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.lg,
    gap: spacing.md,
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
  },
  kicker: { ...typography.caption, color: colors.textSubtle, letterSpacing: 1 },
  title: { ...typography.display, color: colors.text, fontSize: 28, lineHeight: 34 },
  flagSummary: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  flagPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
  flagPillText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  filterRow: { gap: spacing.sm, paddingBottom: spacing.xs },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary + '22',
    borderColor: colors.primary,
  },
  filterEmoji: { fontSize: 14 },
  filterLabel: { ...typography.caption, color: colors.textMuted },
  filterLabelActive: { color: colors.primary, fontWeight: '700' },
  dateGroup: { gap: spacing.sm },
  dateHeader: {
    ...typography.caption,
    color: colors.textSubtle,
    letterSpacing: 0.5,
    marginTop: spacing.sm,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txEmoji: { fontSize: 18 },
  txInfo: { flex: 1, gap: 4 },
  txMerchantRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  txMerchant: { ...typography.body, color: colors.text, fontWeight: '600', flex: 1 },
  flagBadge: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4 },
  flagBadgeText: { fontSize: 9, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  txTagRow: { flexDirection: 'row', gap: 4 },
  txTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  txTagText: { fontSize: 10, fontWeight: '600', letterSpacing: 0.3 },
  txAmount: {
    ...typography.heading,
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  empty: { ...typography.body, color: colors.textSubtle, textAlign: 'center', padding: spacing.xl },
  legend: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  legendTitle: { ...typography.caption, color: colors.textSubtle, letterSpacing: 0.5, fontWeight: '700' },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { ...typography.caption, color: colors.textMuted, flex: 1 },
});