import type { Transaction, CategoryAggregate, Insight } from './types';
import type { CategoryName } from '@/theme/tokens';

/**
 * Rule-based recommendation engine.
 * Three rules applied in order:
 *   1. High-share rule  — category > 35% of spend → suggest 20% cut
 *   2. Spike rule       — last 7 days > 2× prior 7 days → flag trend
 *   3. Subscription rule — merchant repeats every 25–35 days → flag recurring
 */
export function runEngine(
  transactions: Transaction[],
  agg: CategoryAggregate,
): Insight[] {
  const insights: Insight[] = [];

  // ── Rule 1: High-share categories ──────────────────────────────────
  (Object.keys(agg.percentages) as CategoryName[]).forEach((cat) => {
    if (agg.percentages[cat] > 35) {
      const saving = Math.round(agg.totals[cat] * 0.2);
      insights.push({
        id: `high-share-${cat}`,
        category: cat,
        headline: `Reduce ${cat} by 20%`,
        detail: `${cat} accounts for ${agg.percentages[cat]}% of your total spend (₹${agg.totals[cat].toLocaleString('en-IN')}). Trimming 20% saves about ₹${saving}/month.`,
        estimatedSaving: saving,
        severity: agg.percentages[cat] > 50 ? 'critical' : 'warn',
      });
    }
  });

  // ── Rule 2: Spike detection (last 7 days vs prior 7 days) ──────────
  const sorted = [...transactions].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length >= 14) {
    const lastDateStr = sorted[sorted.length - 1].date;
    const lastDate = new Date(lastDateStr);

    const last7: Transaction[] = [];
    const prior7: Transaction[] = [];

    for (const tx of sorted) {
      const txDate = new Date(tx.date);
      const daysDiff = (lastDate.getTime() - txDate.getTime()) / (86400000);
      if (daysDiff <= 6) last7.push(tx);
      else if (daysDiff > 6 && daysDiff <= 13) prior7.push(tx);
    }

    if (prior7.length > 0) {
      const catTotals7 = groupByCategory(last7);
      const catTotalsPrior = groupByCategory(prior7);

      (Object.keys(catTotals7) as CategoryName[]).forEach((cat) => {
        const recent = catTotals7[cat] ?? 0;
        const prior = catTotalsPrior[cat] ?? 0;
        if (prior > 0 && recent > prior * 2) {
          const increase = recent - prior;
          const saving = Math.round(increase * 0.5);
          insights.push({
            id: `spike-${cat}`,
            category: cat,
            headline: `${cat} spending spiked recently`,
            detail: `Your ${cat} spend in the last 7 days was ₹${recent.toLocaleString('en-IN')}, compared to ₹${prior.toLocaleString('en-IN')} in the prior week — a ${Math.round((recent / prior) * 100 - 100)}% increase. Halving that spike saves ~₹${saving}/month.`,
            estimatedSaving: saving,
            severity: recent > prior * 3 ? 'critical' : 'warn',
          });
        }
      });
    }
  }

  // ── Rule 3: Recurring subscription detection ────────────────────────
  const merchantGroups = new Map<string, { dates: string[]; total: number }>();
  for (const tx of transactions) {
    const key = tx.merchant.trim().toLowerCase();
    if (!merchantGroups.has(key)) merchantGroups.set(key, { dates: [], total: 0 });
    const group = merchantGroups.get(key)!;
    group.dates.push(tx.date);
    group.total += tx.amount;
  }

  for (const [merchant, { dates, total }] of merchantGroups) {
    if (dates.length < 2) continue;
    const sd = [...dates].sort();
    const gaps: number[] = [];
    for (let i = 1; i < sd.length; i++) {
      gaps.push(Math.round((new Date(sd[i]).getTime() - new Date(sd[i - 1]).getTime()) / 86400000));
    }
    const avgGap = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    if (avgGap >= 25 && avgGap <= 35 && gaps.every((g) => g >= 20 && g <= 40)) {
      const perCycle = Math.round(total / dates.length);
      const displayName = merchant.charAt(0).toUpperCase() + merchant.slice(1);
      insights.push({
        id: `recurring-${merchant}`,
        category: 'Subscriptions',
        headline: `${displayName} is a recurring charge`,
        detail: `${displayName} appears every ~${Math.round(avgGap)} days (₹${perCycle.toLocaleString('en-IN')}/cycle). Review whether you still use it.`,
        estimatedSaving: perCycle,
        severity: 'info',
      });
    }
  }

  return insights;
}

function groupByCategory(txs: Transaction[]): Record<string, number> {
  const result: Record<string, number> = {};
  for (const tx of txs) {
    result[tx.category] = (result[tx.category] ?? 0) + tx.amount;
  }
  return result;
}