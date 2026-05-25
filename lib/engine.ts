import type { Transaction, CategoryAggregate, Insight } from './types';
import type { CategoryName } from '@/theme/tokens';

/**
 * Rule-based engine producing generic insights from any uploaded CSV.
 * Three rules (applied in order):
 *   1. High-share rule  — category > 35% of spend → suggest 20% cut
 *   2. Spike rule       — last 7 days > 2x prior 7 days → flag trend
 *   3. Subscription rule— merchant repeats every 28–31 days → flag recurring
 *
 * Bare-bones skeleton — flesh out each rule during the engine pass.
 */
export function runEngine(
  transactions: Transaction[],
  agg: CategoryAggregate,
): Insight[] {
  const insights: Insight[] = [];

  // Rule 1: high-share
  (Object.keys(agg.percentages) as CategoryName[]).forEach((cat) => {
    if (agg.percentages[cat] > 35) {
      const saving = Math.round(agg.totals[cat] * 0.2);
      insights.push({
        id: `high-share-${cat}`,
        category: cat,
        headline: `Reduce ${cat} by 20%`,
        detail: `${cat} is ${agg.percentages[cat]}% of your spend. Trimming 20% saves about ₹${saving}.`,
        estimatedSaving: saving,
        severity: 'warn',
      });
    }
  });

  // Rule 2: spike (placeholder — implement 7d vs prior 7d window)
  // TODO: split transactions by date window and compute deltas per category.

  // Rule 3: recurring subscriptions (placeholder)
  // TODO: detect merchants whose timestamps are 28–31 days apart.

  return insights;
}
