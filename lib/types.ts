import type { CategoryName } from '@/theme/tokens';

/**
 * Canonical transaction shape used across the app.
 * Source columns: Date, Merchant, Amount, Category.
 */
export interface Transaction {
  date: string;       // ISO YYYY-MM-DD
  merchant: string;
  amount: number;     // positive number, INR
  category: CategoryName;
}

export type DataSource = 'demo' | 'upload';

export interface CategoryAggregate {
  totals: Record<CategoryName, number>;
  percentages: Record<CategoryName, number>;
  dailySpend: { date: string; amount: number }[];
  average: number;          // average daily spend
  outliers: CategoryName[]; // categories > 1.5x average share
  totalSpend: number;
}

export interface Insight {
  id: string;
  headline: string;
  detail: string;
  estimatedSaving: number; // ₹ per month
  category?: CategoryName;
  severity: 'info' | 'warn' | 'critical';
}

export type CategoryBudgets = Record<CategoryName, number>;
