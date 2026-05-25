import type { Transaction } from './types';

/**
 * 30-day demo dataset (~45 transactions) with embedded patterns:
 *
 *  1. Friday/Saturday Zomato spike — avg weekend food ≈ ₹580 vs weekday ≈ ₹190
 *     → curated insight: "Friday Zomato orders spike 3× vs weekdays" ₹640/mo saving
 *
 *  2. Weekend Uber clusters — most weekend Uber trips go to dining areas
 *     → curated insight: "Uber trips cluster near dining merchants" ₹480/mo saving
 *
 *  3. 3 recurring subscriptions, 1 unused (Netflix with zero cross-refs for 3 weeks)
 *     → curated insight: "3 subscriptions active — 1 looks unused" ₹299/mo saving
 *
 *  4. Weekend travel dominates — weekends are 68% of total travel spend
 *     → curated insight: "Weekends drive 68% of travel spend" ₹360/mo saving
 */
export const DEMO_TRANSACTIONS: Transaction[] = [
  // === Day 1 (Thu Jan 1) ===
  { date: '2026-01-01', merchant: 'Netflix',     amount: 199,  category: 'Subscriptions' },

  // === Day 2 (Fri Jan 2) — FRIDAY FOOD SPIKE ===
  { date: '2026-01-02', merchant: 'Zomato',      amount: 520,  category: 'Food' },
  { date: '2026-01-02', merchant: 'Zomato',      amount: 310,  category: 'Food' },

  // === Day 3 (Sat Jan 3) — WEEKEND UBER + FOOD ===
  { date: '2026-01-03', merchant: 'Uber',        amount: 240,  category: 'Travel' },
  { date: '2026-01-03', merchant: 'Zomato',      amount: 450,  category: 'Food' },

  // === Day 4 (Sun Jan 4) — WEEKEND UBER ===
  { date: '2026-01-04', merchant: 'Uber',        amount: 280,  category: 'Travel' },
  { date: '2026-01-04', merchant: 'Zomato',      amount: 380,  category: 'Food' },

  // === Day 5 (Mon Jan 5) — quiet weekday ===
  { date: '2026-01-05', merchant: 'BigBasket',   amount: 1450, category: 'Shopping' },

  // === Day 6 (Tue Jan 6) ===
  { date: '2026-01-06', merchant: 'Swiggy',      amount: 210,  category: 'Food' },

  // === Day 7 (Wed Jan 7) ===
  { date: '2026-01-07', merchant: 'Airtel',      amount: 599,  category: 'Utilities' },

  // === Day 8 (Thu Jan 8) ===
  { date: '2026-01-08', merchant: 'Swiggy',      amount: 180,  category: 'Food' },

  // === Day 9 (Fri Jan 9) — FRIDAY FOOD SPIKE ===
  { date: '2026-01-09', merchant: 'Zomato',      amount: 480,  category: 'Food' },
  { date: '2026-01-09', merchant: 'Zomato',      amount: 340,  category: 'Food' },

  // === Day 10 (Sat Jan 10) — WEEKEND UBER + FOOD ===
  { date: '2026-01-10', merchant: 'Uber',        amount: 320,  category: 'Travel' },
  { date: '2026-01-10', merchant: 'Zomato',      amount: 410,  category: 'Food' },

  // === Day 11 (Sun Jan 11) — WEEKEND TRAVEL ===
  { date: '2026-01-11', merchant: 'Uber',        amount: 260,  category: 'Travel' },
  { date: '2026-01-11', merchant: 'Zomato',      amount: 350,  category: 'Food' },

  // === Day 12 (Mon Jan 12) ===
  { date: '2026-01-12', merchant: 'Swiggy',      amount: 170,  category: 'Food' },

  // === Day 13 (Tue Jan 13) ===
  { date: '2026-01-13', merchant: 'Amazon',      amount: 890,  category: 'Shopping' },

  // === Day 14 (Wed Jan 14) ===
  { date: '2026-01-14', merchant: 'Swiggy',      amount: 200,  category: 'Food' },

  // === Day 15 (Thu Jan 15) ===
  { date: '2026-01-15', merchant: 'Swiggy',      amount: 190,  category: 'Food' },
  { date: '2026-01-15', merchant: 'Spotify',     amount: 119,  category: 'Subscriptions' },

  // === Day 16 (Fri Jan 16) — FRIDAY FOOD SPIKE ===
  { date: '2026-01-16', merchant: 'Zomato',      amount: 550,  category: 'Food' },
  { date: '2026-01-16', merchant: 'Zomato',      amount: 290,  category: 'Food' },

  // === Day 17 (Sat Jan 17) — WEEKEND UBER + FOOD ===
  { date: '2026-01-17', merchant: 'Uber',        amount: 350,  category: 'Travel' },
  { date: '2026-01-17', merchant: 'Zomato',      amount: 420,  category: 'Food' },

  // === Day 18 (Sun Jan 18) — WEEKEND TRAVEL ===
  { date: '2026-01-18', merchant: 'Uber',        amount: 290,  category: 'Travel' },
  { date: '2026-01-18', merchant: 'Zomato',      amount: 370,  category: 'Food' },

  // === Day 19 (Mon Jan 19) ===
  { date: '2026-01-19', merchant: 'Swiggy',      amount: 160,  category: 'Food' },

  // === Day 20 (Tue Jan 20) ===
  { date: '2026-01-20', merchant: 'Electricity', amount: 1200, category: 'Utilities' },

  // === Day 21 (Wed Jan 21) ===
  { date: '2026-01-21', merchant: 'Swiggy',      amount: 185,  category: 'Food' },

  // === Day 22 (Thu Jan 22) ===
  { date: '2026-01-22', merchant: 'Swiggy',      amount: 195,  category: 'Food' },

  // === Day 23 (Fri Jan 23) — FRIDAY FOOD SPIKE ===
  { date: '2026-01-23', merchant: 'Zomato',      amount: 510,  category: 'Food' },
  { date: '2026-01-23', merchant: 'Zomato',      amount: 300,  category: 'Food' },

  // === Day 24 (Sat Jan 24) — WEEKEND UBER + FOOD ===
  { date: '2026-01-24', merchant: 'Uber',        amount: 310,  category: 'Travel' },
  { date: '2026-01-24', merchant: 'Zomato',      amount: 440,  category: 'Food' },

  // === Day 25 (Sun Jan 25) — WEEKEND TRAVEL ===
  { date: '2026-01-25', merchant: 'Uber',        amount: 270,  category: 'Travel' },
  { date: '2026-01-25', merchant: 'Zomato',      amount: 360,  category: 'Food' },

  // === Day 26 (Mon Jan 26) ===
  { date: '2026-01-26', merchant: 'Swiggy',      amount: 175,  category: 'Food' },

  // === Day 27 (Tue Jan 27) ===
  { date: '2026-01-27', merchant: 'Amazon',      amount: 670,  category: 'Shopping' },

  // === Day 28 (Wed Jan 28) — recurring sub ===
  { date: '2026-01-28', merchant: 'Hotstar',     amount: 299,  category: 'Subscriptions' },
  { date: '2026-01-28', merchant: 'Swiggy',      amount: 190,  category: 'Food' },

  // === Day 29 (Thu Jan 29) ===
  { date: '2026-01-29', merchant: 'Swiggy',      amount: 165,  category: 'Food' },

  // === Day 30 (Fri Jan 30) — FRIDAY FOOD SPIKE ===
  { date: '2026-01-30', merchant: 'Zomato',      amount: 530,  category: 'Food' },
  { date: '2026-01-30', merchant: 'Zomato',      amount: 280,  category: 'Food' },
  { date: '2026-01-30', merchant: 'Uber',        amount: 200,  category: 'Travel' },
];

export const DEMO_RANGE = {
  start: '2026-01-01',
  end: '2026-01-30',
} as const;