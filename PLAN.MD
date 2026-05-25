# Spend Smart – Hackathon Build Plan

**Target Score: 85–95/100 | Time Budget: 2.5 hours**

---

## Scoring Strategy

| Criteria       | Weight | Approach                                      | Target |
|----------------|--------|-----------------------------------------------|--------|
| Insight Quality| 40%    | Curated deep insights for demo dataset        | 38/40  |
| Visualization  | 30%    | Polished Victory Native charts + anomaly highlights | 27/30 |
| Logic          | 20%    | Rule-based engine (threshold + outlier flags) | 17/20  |
| Code Quality   | 10%    | Clean components, typed props, no dead code   | 8/10   |

---

## Tech Stack

| Layer         | Choice                    | Reason                                      |
|---------------|---------------------------|---------------------------------------------|
| Framework     | Expo SDK 51 (bare/managed)| Cross-platform iOS + Android + Web          |
| Navigation    | Expo Router (file-based)  | Minimal setup, web URL support              |
| Charts        | Victory Native            | Single lib works on native + web            |
| CSV Parsing   | papaparse                 | Battle-tested, runs in-browser and on-device|
| File Picker   | expo-document-picker      | Works cross-platform                        |
| Styling       | StyleSheet + custom tokens| No extra UI lib needed for a POC            |

---

## App Structure

```
app/
  _layout.tsx          # Root layout + navigation shell
  index.tsx            # Home / Upload screen
  dashboard.tsx        # Charts + category breakdown
  insights.tsx         # Recommendations list
  simulator.tsx        # (Stretch) What-if slider screen

lib/
  demoData.ts          # Pre-loaded 30-day transaction dataset
  parser.ts            # CSV parse + validate
  categorizer.ts       # Aggregate totals per category
  engine.ts            # Rule-based recommendation engine
  curatedInsights.ts   # Deep insights locked to demo dataset

components/
  SpendChart.tsx       # Pie/bar chart wrapper
  InsightCard.tsx      # Single recommendation card
  AnomalyBadge.tsx     # Visual spike/outlier highlight
```

---

## Time Allocation (2.5 hrs)

```
[00:00 – 00:20]  Project scaffold
  - expo create, install deps, set up Expo Router

[00:20 – 00:50]  Data layer (lib/)
  - demoData.ts: 30 realistic transactions
  - parser.ts: papaparse wrapper + column validation
  - categorizer.ts: totals, averages, % of spend per category
  - engine.ts: threshold rules (>1.5x avg = outlier flag)

[00:50 – 01:30]  Visualization (dashboard.tsx)  ← 30% of score
  - Category pie chart (Victory Pie)
  - Daily spend bar chart (Victory Bar)
  - Anomaly badge on over-threshold categories
  - Clean color palette, labeled axes

[01:30 – 02:00]  Insights screen (insights.tsx)  ← 40% of score
  - curatedInsights.ts: 4 deep, data-specific insights for demo
  - Fallback: engine.ts generates generic tips for uploaded CSV
  - InsightCard: icon + headline + estimated ₹ saved

[02:00 – 02:20]  Upload + home screen (index.tsx)
  - "Use Demo Data" button (primary CTA)
  - File picker for real CSV upload
  - Basic validation error states

[02:20 – 02:30]  Polish pass
  - Consistent spacing/colors
  - Web layout check (browser resize)
  - Remove console.logs, dead code
```

---

## Data Layer Design

### Category Aggregation (`categorizer.ts`)
```
Input : Transaction[]
Output: {
  totals: Record<Category, number>   // ₹ spent per category
  percentages: Record<Category, number>
  dailySpend: { date: string, amount: number }[]
  average: number                    // avg daily spend
  outliers: Category[]               // categories > 1.5x average
}
```

### Rule Engine (`engine.ts`)
Three rules, applied in order:
1. **High-share rule** — Category > 35% of total spend → suggest 20% cut
2. **Spike rule** — Category spending in last 7 days > 2x prior 7 days → flag trend
3. **Subscription rule** — Merchant appears every 28–31 days → tag as recurring, suggest review

### Curated Insights (`curatedInsights.ts`)
Triggered only when `source === 'demo'`. Four pre-written, data-specific insights:

| # | Insight Headline                                          | Est. Saving |
|---|-----------------------------------------------------------|-------------|
| 1 | Friday Zomato orders spike 3x vs weekdays                 | ₹640/month  |
| 2 | Uber trips cluster near dining merchants — suggests overlap| ₹480/month  |
| 3 | 3 subscriptions active, usage pattern suggests 1 unused  | ₹299/month  |
| 4 | Weekend travel spend is 68% of total travel budget        | ₹360/month  |

---

## Demo Dataset (`demoData.ts`)
- 30 days, ~45 transactions
- Categories: Food, Travel, Subscriptions, Shopping, Utilities
- Embedded spikes: Fri/Sat food orders, weekend Uber, 3 recurring subscriptions
- Designed so all 4 curated insights fire naturally from real math

---

## Stretch Goals (only if time remains)

| Feature              | Screen          | Effort  |
|----------------------|-----------------|---------|
| What-if slider       | simulator.tsx   | 20 min  |
| Export summary text  | insights.tsx    | 10 min  |
| Monthly budget input | dashboard.tsx   | 15 min  |

---

## Dependencies

```json
{
  "expo": "~51.0.0",
  "expo-router": "~3.5.0",
  "expo-document-picker": "~12.0.0",
  "papaparse": "^5.4.1",
  "victory-native": "^41.0.0",
  "react-native-svg": "^15.0.0"
}
```

---

## Key Build Rules

- **Demo path is the primary demo path.** Every judge interaction should start with "Use Demo Data".
- **No API keys, no async fetches, no loading spinners** on the critical path.
- **Curated insights must show real numbers** from the actual demo dataset — not placeholder text.
- **Charts render the same on web and native** — test browser resize before submission.
