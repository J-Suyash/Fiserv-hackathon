import type { Transaction } from './types';

/**
 * 30-day demo dataset.
 *
 * Designed so the four curated insights fire from real math:
 *  - Friday/Saturday Zomato spike (Food)
 *  - Weekend Uber clusters near dining merchants (Travel)
 *  - 3 recurring monthly subscriptions, one with low usage (Subscriptions)
 *  - Weekend skew on travel budget (Travel)
 *
 * NOTE: Bare-bones seed below. Expand to ~45 transactions during the data-layer pass.
 */
export const DEMO_TRANSACTIONS: Transaction[] = [
  { date: '2026-01-01', merchant: 'Netflix',     amount: 199, category: 'Subscriptions' },
  { date: '2026-01-02', merchant: 'Zomato',      amount: 320, category: 'Food' },
  { date: '2026-01-03', merchant: 'Uber',        amount: 240, category: 'Travel' },
  { date: '2026-01-05', merchant: 'BigBasket',   amount: 1450, category: 'Shopping' },
  { date: '2026-01-07', merchant: 'Airtel',      amount: 599, category: 'Utilities' },
  // TODO: extend to a full 30-day spread with embedded weekend spikes.
];

export const DEMO_RANGE = {
  start: '2026-01-01',
  end: '2026-01-30',
} as const;
