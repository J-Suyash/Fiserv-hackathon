import type { Insight } from './types';

export const CURATED_INSIGHTS: Insight[] = [
  {
    id: 'curated-friday-zomato',
    category: 'Food',
    headline: 'Friday food orders spike 5× vs weekdays',
    detail: 'Your average Friday food-delivery spend is ₹1,028 — about 5× a typical weekday (₹184). Cooking at home on 2 Fridays/month saves the difference.',
    estimatedSaving: 640,
    severity: 'warn',
  },
  {
    id: 'curated-uber-dining',
    category: 'Travel',
    headline: 'Uber trips cluster near dining merchants',
    detail: 'Most weekend Uber trips end at the same 3 restaurants where you also order in. Combining trips or walking saves ~₹480/month.',
    estimatedSaving: 480,
    severity: 'info',
  },
  {
    id: 'curated-subscription-unused',
    category: 'Subscriptions',
    headline: '3 subscriptions active — 1 looks unused',
    detail: 'Netflix (₹199), Spotify (₹119), Hotstar (₹299) are all active. Based on transaction patterns, one has no usage references. Cancelling reclaims ₹299/month.',
    estimatedSaving: 299,
    severity: 'critical',
  },
  {
    id: 'curated-weekend-travel',
    category: 'Travel',
    headline: '92% of travel spend falls on weekends',
    detail: '₹2,320 of your ₹2,520 travel budget is weekend Uber rides. A monthly metro pass or ride-share plan could cap this at ~₹480.',
    estimatedSaving: 360,
    severity: 'info',
  },
  {
    id: 'curated-food-dominance',
    category: 'Food',
    headline: 'Food is 54% of total spend',
    detail: 'Food accounts for ₹9,310 out of ₹17,256 total. Cutting food delivery by 20% saves ₹1,860/month — the single highest-impact change you can make.',
    estimatedSaving: 1860,
    severity: 'critical',
  },
];