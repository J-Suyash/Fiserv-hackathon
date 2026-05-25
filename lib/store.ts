import type { Transaction, DataSource } from './types';
import { DEMO_TRANSACTIONS } from './demoData';

/**
 * Minimal in-memory session store.
 * Replace with Zustand/Context if reactive cross-screen updates become necessary.
 */
interface SessionState {
  source: DataSource;
  transactions: Transaction[];
}

let session: SessionState = {
  source: 'demo',
  transactions: DEMO_TRANSACTIONS,
};

export function getSession(): SessionState {
  return session;
}

export function setSession(next: SessionState): void {
  session = next;
}

export function resetToDemo(): void {
  session = { source: 'demo', transactions: DEMO_TRANSACTIONS };
}
