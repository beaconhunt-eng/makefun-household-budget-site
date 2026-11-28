// store.js — the household's data, kept in localStorage. On first visit the
// seed data is loaded; afterwards every change (add, edit, delete, pay a
// bill, add to a goal, change a budget) is saved here and survives reloads.

import {
  SEED_TRANSACTIONS,
  SEED_BILLS,
  SEED_GOALS,
  CATEGORIES,
  PAST_MONTHS,
} from './data.js';

const STORAGE_KEY = 'hearth-budget-v1';

function freshState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    bills: SEED_BILLS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    planned: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.planned])),
  };
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the page keeps working in memory.
  }
}

export function resetState() {
  window.localStorage.removeItem(STORAGE_KEY);
  return freshState();
}

export function nextId(state, prefix) {
  let n = state.transactions.length + state.bills.length + state.goals.length + 1;
  let id = prefix + n;
  const taken = new Set([
    ...state.transactions.map((t) => t.id),
    ...state.bills.map((b) => b.id),
    ...state.goals.map((g) => g.id),
  ]);
  while (taken.has(id)) {
    n += 1;
    id = prefix + n;
  }
  return id;
}

// --- Totals, always computed from the transactions so pages agree ---

export function totalIncome(state) {
  return state.transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

export function totalSpent(state) {
  return state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

export function spentByCategory(state) {
  const totals = {};
  for (const t of state.transactions) {
    if (t.type !== 'expense') continue;
    totals[t.category] = (totals[t.category] || 0) + Number(t.amount);
  }
  return totals;
}

export function totalPlanned(state) {
  return Object.values(state.planned).reduce((sum, v) => sum + Number(v), 0);
}

export function monthlyTrend(state) {
  const months = PAST_MONTHS.map((m) => ({ ...m }));
  months.push({ month: 'Nov', income: totalIncome(state), spent: totalSpent(state) });
  return months;
}

export function unpaidBills(state) {
  return state.bills.filter((b) => !b.paid);
}
