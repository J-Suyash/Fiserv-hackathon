# Spend Smart — Project Summary

## Overview

Spend Smart is an Expo (React Native) cross-platform personal finance analyser built for a 2–3 hour hackathon. Users upload 30 days of transaction data (or use the built-in demo), and the app produces category breakdowns, visualisations, flagged anomalies, personalised savings insights, and an interactive "what-if" simulator.

---

## Architecture

```
app/                          # Expo Router screens (file-based routing)
  _layout.tsx                   Root layout + Stack navigator
  index.tsx                     Home / Upload screen
  dashboard.tsx                 Spending overview + donut chart
  insights.tsx                  Recommendation list
  transactions.tsx              Transaction list with flags
  simulator.tsx                 What-if savings slider

lib/                          # Business logic (no UI imports)
  types.ts                      Shared TypeScript interfaces
  store.ts                      In-memory session state
  parser.ts                     CSV parsing + validation (papaparse)
  categorizer.ts                Category aggregation engine
  engine.ts                     3-rule recommendation engine
  curatedInsights.ts            Demo-specific hardcoded insights
  demoData.ts                    30-day demo dataset (44 transactions)

components/                   # Reusable UI components
  SpendChart.tsx                VictoryPie donut + category breakdown
  InsightCard.tsx               Single recommendation card
  AnomalyBadge.tsx              Outlier count badge

theme/
  tokens.ts                     Design system (colors, spacing, typography)
```

---

## Design System — `theme/tokens.ts`

Splitwise-inspired light theme with clean, transactional, low-cognitive-load aesthetics.

| Token | Value | Usage |
|-------|-------|-------|
| `primary` | `#1CC29F` (Minty Teal) | Brand, primary buttons, positive states |
| `negative` | `#E55C43` (Coral Orange) | Overspend, debt, error states |
| `positive` | `#5BC5A7` (Soft Teal Green) | Savings, "you are owed" indicators |
| `warning` | `#FF9F43` (Amber) | Spike day flags |
| `bg` | `#F8F9FA` | App background |
| `surface` | `#FFFFFF` | Cards, modals |
| `surfaceAlt` | `#F1F3F5` | Subtle fills, progress bars |
| `border` | `#E9ECEF` | Dividers, card borders |
| `text` | `#212529` | Primary text |
| `textMuted` | `#6C757D` | Secondary text |
| `textSubtle` | `#ADB5BD` | Captions, timestamps |

**Category palette**: Food → `#E55C43`, Travel → `#3B82F6`, Subscriptions → `#8B5CF6`, Shopping → `#EC4899`, Utilities → `#FF9F43`, Other → `#6C757D`

**Spacing**: 4 / 8 / 16 / 24 / 32 / 48 px  
**Radius**: 6 / 12 / 20 / 999 (pill)  
**Typography**: display(32/700) / title(22/700) / heading(18/600) / body(15/400) / caption(13/500)

---

## Data Flow

```
CSV Upload ──→ parseCSV() ──→ Transaction[] ──→ setSession()
                                                     │
Demo Data ──→ DEMO_TRANSACTIONS ──→ setSession() ──→ getSession()
                                                     │
                                     ┌───────────────┤
                                     ▼               ▼
                              categorize()       runEngine()
                                     │               │
                                     ▼               ▼
                            CategoryAggregate   Insight[]
                                     │               │
                                     ▼               ▼
                              SpendChart       InsightCard
                              Dashboard        InsightsScreen
                              Transactions     Simulator
```

---

## File-by-File Technical Details

### `app/_layout.tsx`

- Expo Router `Stack` navigator with 5 screens: index, dashboard, insights, transactions, simulator
- Light-themed headers: white background, charcoal titles, teal tint
- `StatusBar` set to `dark` style
- Suppresses Victory Native `accessibilityHint`/`accessibilityLabel` DOM warnings on web via `console.error` monkey-patch

### `app/index.tsx`

Entry point. Two paths:
1. **"Use Demo Data"** — calls `resetToDemo()`, navigates to `/dashboard`
2. **"Upload CSV"** — uses `expo-document-picker` to pick a CSV, reads it (web: `file.text()`, native: `fetch(uri).text()`), parses via `parseCSV()`, validates ≥2 transactions, stores session, navigates to `/dashboard`

Validation failures render a styled error box with `#FFF5F5` background and coral left border.

### `app/dashboard.tsx`

- Reads `getSession()` transactions, computes `categorize(transactions)` via `useMemo`
- Header card: data source label, total spend, transaction count, daily average, anomaly badge
- `SpendChart` (donut + breakdown list)
- Outlier card listing categories >1.5× baseline share
- Three CTA buttons: Transactions, What-If, Insights →
- All cards use `borderWidth: 1, borderColor: colors.border` for subtle definition

### `app/insights.tsx`

- Source branch: `source === 'demo'` → returns `CURATED_INSIGHTS`; otherwise runs `runEngine(transactions, agg)`
- Summary card: total potential savings (green-tinted `#E8F8F5` background), insight count, source label
- Each `InsightCard` has severity-dependent styling (info/teal, warn/amber, critical/red)
- Empty state message if no insights

### `app/transactions.tsx`

- Category filter chips (horizontal `ScrollView`)
- Transactions sorted by date descending, grouped by date
- **Overspend detection**: amount > 2× daily average in an outlier category
- **Spike detection**: day total > 1.5× average daily spend
- **Recurring detection**: merchant repeats every 25–35 days
- Each row has a coloured left border (`borderLeftWidth: 3`) and a badge pill based on flag type
- Summary pills at top showing count of each flag type
- Legend card at bottom explaining flag definitions
- Flag colours: overspend=coral (`#E55C43`), spike=amber (`#B46000`), recurring=teal (`#1CC29F`)

### `app/simulator.tsx`

- Reads transactions, computes aggregate
- Per-category stepper control: −/+ buttons in 5% increments (0–50%)
- Summary card: current spend → projected spend, savings amount + percentage, progress bar
- Each category card shows: emoji icon, label, current spend, percentage, projected saving
- Dynamic recommendations: 5 tiered tips per category based on cut percentage (5 buckets: 10/20/30/40/50%)
- Reset button clears all sliders
- Visual stepper: teal filled buttons, neutral disabled state on boundaries

---

### `lib/types.ts`

```typescript
Transaction    { date, merchant, amount, category: CategoryName }
DataSource     'demo' | 'upload'
CategoryAggregate { totals, percentages, dailySpend, average, outliers, totalSpend }
Insight        { id, headline, detail, estimatedSaving, category?, severity: 'info'|'warn'|'critical' }
CategoryBudgets Record<CategoryName, number>
```

`CategoryName` is derived from `theme/tokens.ts` → `keyof typeof colors.category` → `'Food' | 'Travel' | 'Subscriptions' | 'Shopping' | 'Utilities' | 'Other'`

### `lib/store.ts`

Mutable in-memory session object: `{ source, transactions, budgets }`.  
Exports: `getSession()`, `setSession()`, `resetToDemo()`, `setBudgets()`, `clearBudgets()`.  
Not reactive — suitable for single-session POC workflow.

### `lib/parser.ts`

Uses `papaparse` with `header: true, skipEmptyLines: true`.

Validation per row:
1. Required columns check: `Date`, `Merchant`, `Amount`, `Category`
2. Date format: must match `/^\d{4}-\d{2}-\d{2}$/`
3. Merchant: must be non-empty after trim
4. Amount: must be a positive number (`Number()` + `> 0` check)
5. Category: maps unknown values to `"Other"` (not an error)

Returns `{ ok: boolean, transactions: Transaction[], errors: string[] }`.

### `lib/categorizer.ts`

Input: `Transaction[]` → Output: `CategoryAggregate`
- Sums totals per category
- Computes percentage of total spend per category
- Builds `dailySpend` array sorted by date
- Computes average daily spend
- Identifies outliers: categories whose percentage share exceeds 1.5× the equal-share baseline (`100 / activeCategories`)

### `lib/engine.ts`

Three rules applied in order:

1. **High-share rule**: Any category >35% of total spend → suggest 20% cut. Severity: `critical` if >50%, otherwise `warn`.

2. **Spike rule**: Compares last 7 days vs prior 7 days per category. If recent spend >2× prior week → flag with % increase and estimated saving = 50% of the increase.

3. **Subscription rule**: Groups transactions by merchant (case-insensitive). If a merchant appears ≥2 times with average gap 25–35 days and all gaps between 20–40 days → flagged as recurring. Suggests reviewing the subscription.

### `lib/curatedInsights.ts`

5 hand-curated insights for the demo dataset with real verified numbers:

| # | Headline | Saving | Severity |
|---|----------|--------|----------|
| 1 | Friday food orders spike 5× vs weekdays | ₹640/mo | warn |
| 2 | Uber trips cluster near dining merchants | ₹480/mo | info |
| 3 | 3 subscriptions active — 1 looks unused | ₹299/mo | critical |
| 4 | 92% of travel spend falls on weekends | ₹360/mo | info |
| 5 | Food is 54% of total spend (₹9,310/₹17,256) | ₹1,860/mo | critical |

### `lib/demoData.ts`

44 transactions spanning Jan 1–30, 2026. Intentionally embedded patterns:
- **Friday food spikes**: Avg Friday food ≈₹1,028 vs weekday ≈₹184 (5.6× ratio)
- **Weekend Uber clusters**: ₹2,320 of ₹2,520 total travel on weekends (92%)
- **3 subscriptions**: Netflix ₹199, Spotify ₹119, Hotstar ₹299
- **Food dominance**: 54% of total spend

---

### `components/SpendChart.tsx`

- Uses `VictoryPie` from `victory-native` (v36.9.2)
- Donut chart: `innerRadius={70}`, `padAngle={2}`, `cornerRadius={6}`, white stroke between segments
- Labels: categories with ≥8% of spend get `Category\n%` label; smaller ones are blank
- Center overlay: total spend amount + "Spent this month" subtitle (absolute positioned `View`)
- Category breakdown list with emoji icons, percentage text, and formatted amounts
- "SEE MORE / SEE LESS" toggle showing top 4 by default

### `components/InsightCard.tsx`

Severity-driven card:
- `info`: teal left border, `#E8F8F5` bg, 💡 icon
- `warn`: amber left border, `#FFF8E1` bg, ⚠️ icon
- `critical`: red left border, `#FFF0EE` bg, 🔴 icon

Green savings pill (`₹XXX/mo`) using `colors.primary`.

### `components/AnomalyBadge.tsx`

Compact pill badge. Tones:
- `warn`: `#FFF8E1` bg, `#B46000` text, amber border
- `danger`: `#FFF0EE` bg, `#B91C1C` text, red border

---

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| expo | ~51.0.28 | Core framework |
| expo-router | ~3.5.23 | File-based navigation |
| expo-document-picker | ~12.0.2 | CSV file picker |
| react-native | 0.74.5 | UI runtime |
| victory-native | ^36.9.2 | Pie/donut charts |
| react-native-svg | 15.2.0 | SVG rendering for Victory |
| papaparse | ^5.4.1 | CSV parsing |
| nativewind | 5.0.0-preview.2 | Tailwind CSS support (installed but not yet wired) |
| tailwindcss | ^4 | CSS engine (installed but not yet wired) |

---

## Scoring Criteria Alignment

| Criteria | Weight | Implementation |
|----------|--------|----------------|
| Insight Quality | 40% | 5 curated insights with verified real math + 3-rule engine for uploaded data |
| Visualisation | 30% | Victory donut chart with labels + category breakdown list + SEE MORE toggle |
| Logic | 20% | Parser validation, categorizer aggregation, spike/subscription/high-share detection, flag system |
| Code Quality | 10% | TypeScript strict mode, shared type system, clean component separation, design tokens |

---

## Test CSV Files

Located at project root:

| File | Purpose |
|------|---------|
| `test-data-valid.csv` | 30 valid transactions across 5 categories |
| `test-data-invalid-amounts.csv` | Rows with NaN amount, negative amount, empty date |
| `test-data-missing-column.csv` | Missing `Date` column → immediate rejection |
| `test-data-unknown-categories.csv` | `Health` and `Drinks` categories mapped to `Other` |

Parser rejects files where ANY row fails validation (>0 errors → `ok: false`), preventing navigation to the dashboard with bad data.