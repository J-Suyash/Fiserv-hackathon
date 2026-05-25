import Papa from 'papaparse';
import type { Transaction } from './types';
import type { CategoryName } from '@/theme/tokens';

const REQUIRED_COLUMNS = ['Date', 'Merchant', 'Amount', 'Category'] as const;
const KNOWN_CATEGORIES: CategoryName[] = [
  'Food', 'Travel', 'Subscriptions', 'Shopping', 'Utilities', 'Other',
];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface ParseResult {
  ok: boolean;
  transactions: Transaction[];
  errors: string[];
}

export function parseCSV(csv: string): ParseResult {
  const result = Papa.parse<Record<string, string>>(csv.trim(), {
    header: true,
    skipEmptyLines: true,
  });

  const errors: string[] = [];
  const transactions: Transaction[] = [];

  const headers = result.meta.fields ?? [];
  for (const col of REQUIRED_COLUMNS) {
    if (!headers.includes(col)) errors.push(`Missing column: "${col}"`);
  }
  if (errors.length) return { ok: false, transactions: [], errors };

  result.data.forEach((row, i) => {
    const rowNum = i + 2;
    const rawDate = (row.Date ?? '').trim();
    const rawMerchant = (row.Merchant ?? '').trim();
    const rawAmount = (row.Amount ?? '').trim();
    const rawCategory = (row.Category ?? '').trim();

    if (!rawDate) {
      errors.push(`Row ${rowNum}: empty Date`);
      return;
    }
    if (!DATE_RE.test(rawDate)) {
      errors.push(`Row ${rowNum}: invalid Date "${rawDate}" (expected YYYY-MM-DD)`);
      return;
    }
    if (!rawMerchant) {
      errors.push(`Row ${rowNum}: empty Merchant`);
      return;
    }
    const amount = Number(rawAmount);
    if (rawAmount === '' || Number.isNaN(amount) || amount <= 0) {
      errors.push(`Row ${rowNum}: invalid Amount "${rawAmount}" (must be a positive number)`);
      return;
    }
    if (!rawCategory) {
      errors.push(`Row ${rowNum}: empty Category`);
      return;
    }
    const category: CategoryName = (KNOWN_CATEGORIES as string[]).includes(rawCategory)
      ? (rawCategory as CategoryName)
      : 'Other';

    transactions.push({
      date: rawDate,
      merchant: rawMerchant,
      amount,
      category,
    });
  });

  if (transactions.length === 0 && errors.length === 0) {
    errors.push('CSV has no data rows');
  }

  return { ok: errors.length === 0, transactions, errors };
}