import React, { useState, useMemo } from 'react';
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

const STEP = 5;
const MAX_CUT = 50;

export default function SimulatorScreen() {
  const { transactions } = getSession();
  const aggregate = useMemo(() => categorize(transactions), [transactions]);

  const categories = (Object.keys(aggregate.totals) as CategoryName[])
    .filter((c) => aggregate.totals[c] > 0)
    .sort((a, b) => aggregate.totals[b] - aggregate.totals[a]);

  const [cuts, setCuts] = useState<Record<CategoryName, number>>(() => {
    const init: Record<string, number> = {};
    for (const c of categories) init[c] = 0;
    return init as Record<CategoryName, number>;
  });

  const originalTotal = aggregate.totalSpend;

  const newTotals = useMemo(() => {
    const result: Record<CategoryName, number> = {} as any;
    for (const cat of categories) {
      result[cat] = aggregate.totals[cat] * (1 - cuts[cat] / 100);
    }
    return result;
  }, [cuts, aggregate.totals, categories]);

  const newTotal = categories.reduce((sum, c) => sum + newTotals[c], 0);
  const savedTotal = originalTotal - newTotal;
  const savedPercent = originalTotal > 0 ? Math.round((savedTotal / originalTotal) * 100) : 0;

  const recommendations = useMemo(() => {
    const recs: { category: CategoryName; text: string; saving: number }[] = [];
    for (const cat of categories) {
      const cut = cuts[cat];
      const saving = Math.round(aggregate.totals[cat] * cut / 100);
      if (cut > 0 && saving > 0) {
        recs.push({ category: cat, text: getRecommendation(cat, cut), saving });
      }
    }
    if (recs.length === 0) {
      recs.push({
        category: categories[0],
        text: 'Move the sliders to see how much you could save each month.',
        saving: 0,
      });
    }
    return recs;
  }, [cuts, categories, aggregate.totals]);

  const adjust = (cat: CategoryName, delta: number) => {
    setCuts((prev) => {
      const next = Math.min(MAX_CUT, Math.max(0, prev[cat] + delta));
      return { ...prev, [cat]: next };
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.kicker}>WHAT-IF SIMULATOR</Text>
      <Text style={styles.title}>Reduce your spend</Text>
      <Text style={styles.subtitle}>
        Tap − or + to see how cutting each category affects your total.
      </Text>

      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryBlock}>
            <Text style={styles.summaryLabel}>Current</Text>
            <Text style={styles.summaryValue}>₹{originalTotal.toLocaleString('en-IN')}</Text>
          </View>
          <Text style={styles.summaryArrow}>→</Text>
          <View style={styles.summaryBlock}>
            <Text style={styles.summaryLabel}>After cuts</Text>
            <Text style={[styles.summaryValue, { color: colors.accent }]}>
              ₹{Math.round(newTotal).toLocaleString('en-IN')}
            </Text>
          </View>
        </View>
        <View style={styles.savingsRow}>
          <Text style={styles.savingsLabel}>You save</Text>
          <Text style={styles.savingsValue}>
            ₹{Math.round(savedTotal).toLocaleString('en-IN')} / month ({savedPercent}%)
          </Text>
        </View>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${savedPercent}%`, maxWidth: '100%' }]} />
        </View>
        <Text style={styles.progressHint}>{savedPercent}% of ₹{originalTotal.toLocaleString('en-IN')}</Text>
      </View>

      {categories.map((cat) => {
        const cfg = CATEGORY_CONFIG[cat];
        const cut = cuts[cat];
        const currentCatTotal = aggregate.totals[cat];
        const newCatTotal = newTotals[cat];
        const catSaving = Math.round(currentCatTotal - newCatTotal);
        const pct = aggregate.percentages[cat];
        const fillWidth = (cut / MAX_CUT) * 100;

        return (
          <View key={cat} style={styles.sliderCard}>
            <View style={styles.sliderHeader}>
              <View style={styles.sliderLeft}>
                <View style={[styles.sliderIcon, { backgroundColor: cfg.color + '22' }]}>
                  <Text style={styles.sliderEmoji}>{cfg.emoji}</Text>
                </View>
                <View>
                  <Text style={styles.sliderCat}>{cfg.label}</Text>
                  <Text style={styles.sliderSub}>
                    ₹{currentCatTotal.toLocaleString('en-IN')} · {pct}%
                  </Text>
                </View>
              </View>
              <Text style={[styles.sliderSaving, cut > 0 && { color: colors.accent }]}>
                {cut > 0 ? `-₹${catSaving.toLocaleString('en-IN')}` : '—'}
              </Text>
            </View>

            <View style={styles.stepperRow}>
              <Pressable
                style={[styles.stepperBtn, cut === 0 && styles.stepperBtnDisabled]}
                onPress={() => adjust(cat, -STEP)}
                disabled={cut === 0}
                hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
              >
                <Text style={[styles.stepperBtnText, cut === 0 && styles.stepperBtnTextDisabled]}>−</Text>
              </Pressable>
              <View style={styles.barContainer}>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${fillWidth}%`, backgroundColor: cfg.color }]} />
                </View>
                <View style={[styles.barThumb, { left: `${fillWidth}%`, borderColor: cfg.color }]}>
                  <Text style={[styles.barThumbText, { color: cfg.color }]}>{cut}%</Text>
                </View>
              </View>
              <Pressable
                style={[styles.stepperBtn, cut === MAX_CUT && styles.stepperBtnDisabled]}
                onPress={() => adjust(cat, STEP)}
                disabled={cut === MAX_CUT}
                hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
              >
                <Text style={[styles.stepperBtnText, cut === MAX_CUT && styles.stepperBtnTextDisabled]}>+</Text>
              </Pressable>
            </View>
          </View>
        );
      })}

      <View style={styles.recCard}>
        <Text style={styles.recTitle}>Suggestions</Text>
        {recommendations.map((rec) => {
          const cfg = CATEGORY_CONFIG[rec.category];
          return (
            <View key={rec.category} style={styles.recRow}>
              <Text style={styles.recEmoji}>{cfg.emoji}</Text>
              <View style={styles.recInfo}>
                <Text style={styles.recText}>{rec.text}</Text>
                {rec.saving > 0 && (
                  <Text style={styles.recSaving}>Save ₹{rec.saving.toLocaleString('en-IN')}/mo</Text>
                )}
              </View>
            </View>
          );
        })}
      </View>

      <Pressable
        style={({ pressed }) => [styles.resetBtn, pressed && { opacity: 0.7 }]}
        onPress={() => {
          const reset: Record<string, number> = {};
          for (const c of categories) reset[c] = 0;
          setCuts(reset as Record<CategoryName, number>);
        }}
      >
        <Text style={styles.resetText}>Reset all sliders</Text>
      </Pressable>
    </ScrollView>
  );
}

function getRecommendation(cat: CategoryName, cut: number): string {
  const tips: Record<CategoryName, string[]> = {
    Food: [
      'Cook at home 1 extra day/week — skip one delivery.',
      'Replace 2 weekly deliveries with home-cooked meals.',
      'Switch to meal-prep Sundays — batch cook for the week.',
      'Cut weekday deliveries entirely; reserve weekends for eating out.',
      'Go aggressive: weekly meal plan + grocery-only budget.',
    ],
    Travel: [
      'Walk or cycle for trips under 2 km.',
      'Use public transport for daily commute instead of cabs.',
      'Get a monthly metro/bus pass for regular routes.',
      'Carpool with colleagues for office commute.',
      'Switch entirely to public transport and walking.',
    ],
    Subscriptions: [
      'Audit your subscriptions — cancel one you rarely use.',
      'Downgrade one plan (e.g., Premium → Basic).',
      'Rotate services: activate one per month instead of all at once.',
      'Share family plans to split costs.',
      'Cancel all paid subscriptions — switch to free alternatives.',
    ],
    Shopping: [
      'Apply the 48-hour rule before any non-essential purchase.',
      'Use wishlists instead of impulse buys.',
      'Switch to budget brands for household essentials.',
      'Set a monthly shopping allowance and stick to it.',
      'Implement a no-spend month for non-essentials.',
    ],
    Utilities: [
      'Turn off standby appliances — saves ~5% on electricity.',
      'Switch to LED bulbs and optimise AC usage.',
      'Negotiate a better plan with your provider.',
      'Install a smart thermostat and monitor usage.',
      'Go solar or switch to a pre-paid plan.',
    ],
    Other: [
      'Review miscellaneous charges for anything you can trim.',
      'Set a fixed monthly "miscellaneous" envelope.',
      'Track every small purchase for a week — patterns will emerge.',
      'Bundle small recurring costs into one review session.',
      'Eliminate all discretionary spending in this bucket.',
    ],
  };
  const bucket = tips[cat] ?? tips.Other;
  const idx = Math.min(Math.floor(cut / 10), bucket.length - 1);
  return bucket[idx];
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
  kicker: { ...typography.caption, color: colors.textSubtle, letterSpacing: 1 },
  title: { ...typography.display, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: -spacing.sm },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  summaryBlock: { flex: 1 },
  summaryLabel: { ...typography.caption, color: colors.textSubtle },
  summaryValue: { ...typography.heading, color: colors.text, fontSize: 22 },
  summaryArrow: { ...typography.heading, color: colors.textSubtle, fontSize: 22 },
  savingsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xs },
  savingsLabel: { ...typography.body, color: colors.textMuted },
  savingsValue: { ...typography.heading, color: colors.accent, fontSize: 16 },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  progressHint: { ...typography.caption, color: colors.textSubtle },
  sliderCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sliderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sliderLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sliderIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  sliderEmoji: { fontSize: 18 },
  sliderCat: { ...typography.body, color: colors.text, fontWeight: '600' },
  sliderSub: { fontSize: 13, color: colors.textSubtle },
  sliderSaving: { ...typography.body, color: colors.textSubtle, fontWeight: '700', fontSize: 15 },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepperBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnDisabled: {
    backgroundColor: colors.surfaceAlt,
  },
  stepperBtnText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 32,
    includeFontPadding: false,
  },
  stepperBtnTextDisabled: {
    color: colors.textSubtle,
  },
  barContainer: {
    flex: 1,
    justifyContent: 'center',
    position: 'relative',
    height: 48,
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  barFill: {
    height: 8,
    borderRadius: 4,
  },
  barThumb: {
    position: 'absolute',
    top: 0,
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: -24 }],
  },
  barThumbText: {
    fontSize: 15,
    fontWeight: '800',
    includeFontPadding: false,
  },
  recCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  recTitle: { ...typography.heading, color: colors.text },
  recRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  recEmoji: { fontSize: 18 },
  recInfo: { flex: 1, gap: 2 },
  recText: { ...typography.body, color: colors.textMuted, lineHeight: 20 },
  recSaving: { ...typography.caption, color: colors.accent, fontWeight: '700' },
  resetBtn: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  resetText: { ...typography.caption, color: colors.textMuted, letterSpacing: 1, fontWeight: '600' },
});