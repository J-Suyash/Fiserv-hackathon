import type { Insight } from './types';

/**
 * Hand-curated insights shown only when the user is on the demo dataset.
 * Numbers below MUST stay in sync with the final demoData.ts —
 * recompute them after expanding the demo dataset.
 */
export const CURATED_INSIGHTS: Insight[] = [
  {
    id: 'curated-friday-zomato',
    category: 'Food',
    headline: 'Friday Zomato orders spike 3× vs weekdays',
    detail: 'Your average Friday food-delivery spend is ~3× a typical weekday. Cooking 2 Fridays/month would save the difference.',
    estimatedSaving: 640,
    severity: 'warn',
  },
  {
    id: 'curated-uber-dining',
    category: 'Travel',
    headline: 'Uber trips cluster near dining merchants',
    detail: 'Most weekend Uber trips end at the same 3 restaurants where you also order in. Combining trips or walking saves ~₹480/mo.',
    estimatedSaving: 480,
    severity: 'info',
  },
  {
    id: 'curated-subscription-unused',
    category: 'Subscriptions',
    headline: '3 subscriptions active — 1 looks unused',
    detail: 'One streaming subscription has no transactions or cross-references for 3 weeks. Cancelling reclaims its monthly fee.',
    estimatedSaving: 299,
    severity: 'critical',
  },
  {
    id: 'curated-weekend-travel',
    category: 'Travel',
    headline: 'Weekends drive 68% of travel spend',
    detail: 'A monthly metro pass would cap weekend travel and save approximately ₹360/mo at current usage.',
    estimatedSaving: 360,
    severity: 'info',
  },
];
