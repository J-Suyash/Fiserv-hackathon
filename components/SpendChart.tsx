import React, { useState, forwardRef } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { VictoryPie } from 'victory-native';
import type { CategoryAggregate } from '@/lib/types';
import type { CategoryName } from '@/theme/tokens';
import { colors, spacing, radius, typography } from '@/theme/tokens';

export const CATEGORY_CONFIG: Record<CategoryName, { emoji: string; color: string }> = {
  Food:          { emoji: '🍔', color: colors.category.Food },
  Travel:        { emoji: '🚗', color: colors.category.Travel },
  Subscriptions: { emoji: '📺', color: colors.category.Subscriptions },
  Shopping:      { emoji: '🛍️', color: colors.category.Shopping },
  Utilities:     { emoji: '⚡', color: colors.category.Utilities },
  Other:         { emoji: '📦', color: colors.category.Other },
};

interface SpendChartProps {
  aggregate: CategoryAggregate;
  variant?: 'pie' | 'bar';
}

export const SpendChart = forwardRef<View, SpendChartProps>(function SpendChart({ aggregate, variant = 'pie' }, ref) {
  const [showAll, setShowAll] = useState(false);
  const entries = (Object.keys(aggregate.totals) as CategoryName[])
    .filter((c) => aggregate.totals[c] > 0)
    .sort((a, b) => aggregate.totals[b] - aggregate.totals[a]);

  const INITIAL_COUNT = 4;
  const visible = showAll ? entries : entries.slice(0, INITIAL_COUNT);
  const hasMore = entries.length > INITIAL_COUNT;

  const pieData = entries.map((cat) => ({
    x: cat,
    y: aggregate.totals[cat],
  }));

  return (
    <View ref={ref} style={styles.card}>
      <Text style={styles.sectionTitle}>Spend by Category</Text>

      <View style={styles.donutContainer}>
        <VictoryPie
          data={pieData}
          colorScale={entries.map((c) => CATEGORY_CONFIG[c].color)}
          innerRadius={70}
          width={380}
          height={380}
          padAngle={2}
          cornerRadius={6}
          labelRadius={120}
          labels={({ datum }) => {
            const cat = datum.x as CategoryName;
            const pct = aggregate.percentages[cat];
            return pct >= 8 ? `${cat}\n${pct}%` : '';
          }}
          style={{
            data: { stroke: '#FFFFFF', strokeWidth: 1.5 },
            labels: {
              fill: colors.text,
              fontSize: 11,
              fontFamily: 'System',
              fontWeight: '600',
              lineHeight: 14,
              textAlign: 'center',
            },
          }}
          padding={{ top: 40, bottom: 40, left: 60, right: 60 }}
        />
        <View style={styles.donutCenter} pointerEvents="none">
          <Text style={styles.donutTotal}>
            ₹{aggregate.totalSpend.toLocaleString('en-IN')}
          </Text>
          <Text style={styles.donutSub}>Spent this month</Text>
        </View>
      </View>

      <View style={styles.breakdownHeader}>
        <Text style={styles.breakdownLabel}>View by Category</Text>
      </View>

      <View style={styles.breakdownList}>
        {visible.map((cat) => {
          const cfg = CATEGORY_CONFIG[cat];
          return (
            <View key={cat} style={styles.categoryRow}>
              <View style={[styles.categoryIcon, { backgroundColor: cfg.color + '18' }]}>
                <Text style={styles.categoryEmoji}>{cfg.emoji}</Text>
              </View>
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{cat}</Text>
                <Text style={styles.categoryPct}>
                  {aggregate.percentages[cat]}% of expenses
                </Text>
              </View>
              <Text style={styles.categoryAmount}>
                ₹{aggregate.totals[cat].toLocaleString('en-IN')}
              </Text>
            </View>
          );
        })}
      </View>

      {hasMore ? (
        <Pressable
          style={styles.seeMoreBtn}
          onPress={() => setShowAll(!showAll)}
        >
          <Text style={styles.seeMoreText}>
            {showAll ? 'SEE LESS' : 'SEE MORE'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.text,
  },
  donutContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  donutCenter: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -50 }, { translateY: -50 }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutTotal: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    lineHeight: 30,
  },
  donutSub: {
    fontSize: 12,
    color: colors.textSubtle,
    fontWeight: '500',
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  breakdownLabel: {
    ...typography.caption,
    color: colors.textSubtle,
    letterSpacing: 0.5,
  },
  breakdownList: {
    gap: spacing.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryEmoji: {
    fontSize: 16,
  },
  categoryInfo: {
    flex: 1,
    gap: 2,
  },
  categoryName: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  categoryPct: {
    fontSize: 12,
    color: colors.textSubtle,
  },
  categoryAmount: {
    ...typography.heading,
    color: colors.text,
    fontSize: 16,
  },
  seeMoreBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  seeMoreText: {
    ...typography.caption,
    color: colors.textMuted,
    letterSpacing: 1,
    fontWeight: '600',
  },
});