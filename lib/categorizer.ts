import type { Transaction, CategoryAggregate } from './types';
import type { CategoryName } from '@/theme/tokens';

const ZERO_TOTALS = (): Record<CategoryName, number> => ({
  Food: 0, Travel: 0, Subscriptions: 0, Shopping: 0, Utilities: 0, Other: 0,
});

/**
 * Aggregate transactions into category totals, percentages, and daily series.
 * Outliers: categories whose share exceeds 1.5x the equal-share baseline.
 */
export function categorize(transactions: Transaction[]): CategoryAggregate {
  const totals = ZERO_TOTALS();
  const dailyMap = new Map<string, number>();

  for (const tx of transactions) {
    totals[tx.category] += tx.amount;
    dailyMap.set(tx.date, (dailyMap.get(tx.date) ?? 0) + tx.amount);
  }

  const totalSpend = Object.values(totals).reduce((a, b) => a + b, 0);
  const percentages = ZERO_TOTALS();
  if (totalSpend > 0) {
    (Object.keys(totals) as CategoryName[]).forEach((k) => {
      percentages[k] = +((totals[k] / totalSpend) * 100).toFixed(1);
    });
  }

  const dailySpend = Array.from(dailyMap.entries())
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const average = dailySpend.length
    ? totalSpend / dailySpend.length
    : 0;

  // Naive outlier rule for the skeleton; refine in data-layer pass.
  const activeCategories = (Object.keys(totals) as CategoryName[])
    .filter((c) => totals[c] > 0).length || 1;
  const baselineShare = 100 / activeCategories;
  const outliers = (Object.keys(percentages) as CategoryName[])
    .filter((c) => percentages[c] > baselineShare * 1.5);

  return { totals, percentages, dailySpend, average, outliers, totalSpend };
}
