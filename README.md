# Spend Smart

Personalized savings-suggestion engine for the Fiserv hackathon.
Upload 30 days of transactions or run the demo dataset to get rule-based, ₹-quantified savings tips.

> Built with Expo Router + Victory + papaparse. See `plan.md` for the full build plan.

---

## Quick start

```bash
npm install
npm run web        # opens at http://localhost:8081
# or
npm run ios        # requires Xcode
npm run android    # requires Android SDK
```

First run downloads Expo CLI to your local cache; subsequent starts are fast.

---

## File map

```
app/
  _layout.tsx        Expo Router stack + theming
  index.tsx          Home: 'Use Demo Data' + CSV upload
  dashboard.tsx      Charts + category breakdown + anomaly badges
  insights.tsx       Recommendation cards + total potential savings

components/
  SpendChart.tsx     Pie/bar chart wrapper (currently a legend placeholder)
  InsightCard.tsx    Single recommendation card
  AnomalyBadge.tsx   Outlier pill

lib/
  types.ts           Transaction, CategoryAggregate, Insight
  demoData.ts        30-day demo dataset (TODO: expand to ~45 rows)
  parser.ts          papaparse wrapper + column/amount validation
  categorizer.ts     totals, percentages, daily series, outliers
  engine.ts          Rule-based engine (high-share rule done; spike + subscription stubbed)
  curatedInsights.ts 4 hand-picked insights for the demo dataset
  store.ts           Minimal in-memory session state

theme/
  tokens.ts          Colors, spacing, radius, typography, category palette
```

---

## Demo flow

1. Launch the app → tap **Use Demo Data**.
2. Dashboard renders totals + per-category breakdown + outlier callouts.
3. Tap **View Insights** → see 4 curated insights with monthly ₹ savings.

---

## What's bare bones today

- `lib/demoData.ts` has 5 placeholder rows. Expand to ~45 rows with embedded weekend spikes and 3 recurring subscriptions so the curated insights fire from real math.
- `components/SpendChart.tsx` shows a legend, not an actual chart. Swap the placeholder block for `<VictoryPie>` / `<VictoryBar>` once `npm install` finishes.
- `lib/engine.ts` only implements Rule 1 (high-share). Rules 2 (7-day spike) and 3 (28–31 day recurring) are stubbed with TODOs.
- No tests yet. A unit test for `categorizer.ts` is the highest-leverage next addition.

---

## Tech notes

- **Victory Native v36**, not v41 — v41 requires Skia which complicates web setup. v36 is SVG-based via `react-native-svg` and works the same on iOS, Android, and web.
- **Module-level store** (`lib/store.ts`) is intentional. For a 2.5-hour POC it avoids Context/Zustand boilerplate. Re-renders work because every screen reads on mount.
- **Typed routes** are on (`experiments.typedRoutes` in `app.json`); `expo-env.d.ts` references `expo-router/types`.
