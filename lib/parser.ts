import Papa from 'papaparse';
import type { Transaction } from './types';
import type { CategoryName } from '@/theme/tokens';

const REQUIRED_COLUMNS = ['Date', 'Merchant', 'Amount', 'Category'] as const;
const KNOWN_CATEGORIES: CategoryName[] = [
  'Food', 'Travel', 'Subscriptions', 'Shopping', 'Utilities', 'Other',
];

export interface ParseResult {
  ok: boolean;
  transactions: Transaction[];
  errors: string[];
}

/**
 * Parse a CSV string into Transaction[].
 * Expects header row: Date, Merchant, Amount, Category.
 * Bare-bones skeleton — flesh out validation rules during the data-layer pass.
 */
export function parseCSV(csv: string): ParseResult {
  const result = Papa.parse<Record<string, string>>(csv.trim(), {
    header: true,
    skipEmptyLines: true,
  });

  const errors: string[] = [];
  const transactions: Transaction[] = [];

  // Column check
  const headers = result.meta.fields ?? [];
  for (const col of REQUIRED_COLUMNS) {
    if (!headers.includes(col)) errors.push(`Missing column: ${col}`);
  }
  if (errors.length) return { ok: false, transactions: [], errors };

  result.data.forEach((row, i) => {
    const amount = Number(row.Amount);
    if (Number.isNaN(amount) || amount <= 0) {
      errors.push(`Row ${i + 2}: invalid Amount "${row.Amount}"`);
      return;
    }
    const category = (KNOWN_CATEGORIES as string[]).includes(row.Category)
      ? (row.Category as CategoryName)
      : 'Other';

    transactions.push({
      date: row.Date,
      merchant: row.Merchant?.trim() ?? '',
      amount,
      category,
    });
  });

  return { ok: errors.length === 0, transactions, errors };
}
