import type { Transaction, DataSource, CategoryBudgets } from './types';
import { DEMO_TRANSACTIONS } from './demoData';

interface SessionState {
  source: DataSource;
  transactions: Transaction[];
  budgets: CategoryBudgets | null;
}

let session: SessionState = {
  source: 'demo',
  transactions: DEMO_TRANSACTIONS,
  budgets: null,
};

export function getSession(): SessionState {
  return session;
}

export function setSession(next: SessionState): void {
  session = next;
}

export function resetToDemo(): void {
  session = { source: 'demo', transactions: DEMO_TRANSACTIONS, budgets: null };
}

export function setBudgets(budgets: CategoryBudgets): void {
  session = { ...session, budgets };
}

export function clearBudgets(): void {
  session = { ...session, budgets: null };
}