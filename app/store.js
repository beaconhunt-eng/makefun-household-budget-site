// store.js — the household's data, kept in localStorage. On first visit the
// seed data is loaded; afterwards every change (add, edit, delete, pay a
// bill, add to a goal, change a budget) is saved here and survives reloads.

import {
  SEED_TRANSACTIONS,
  SEED_BILLS,
  SEED_GOALS,
  SEED_SUBSCRIPTIONS,
  SEED_DEBTS,
  CATEGORIES,
  PAST_MONTHS,
  CURRENT_MONTH_KEY,
} from './data.js';

const STORAGE_KEY = 'hearth-budget-v1';

function freshState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    bills: SEED_BILLS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    subscriptions: SEED_SUBSCRIPTIONS.map((s) => ({ ...s })),
    debts: SEED_DEBTS.map((d) => ({ ...d })),
    planned: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.planned])),
  };
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return freshState();
    // Data saved before the September–October ledger existed is stale:
    // start fresh so every saved household has the full three months.
    if (!Array.isArray(parsed.subscriptions) || !Array.isArray(parsed.debts)) return freshState();
    if (parsed.transactions.length < 50) return freshState();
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
// Every total is for one month. With no month given it is the current
// month (November 2026), so the dashboard, budget and insights pages keep
// showing November while the ledger holds September and October too.

export function monthKey(isoDate) {
  return String(isoDate).slice(0, 7);
}

export function txnsInMonth(state, key) {
  return state.transactions.filter((t) => monthKey(t.date) === key);
}

export function totalIncome(state, key = CURRENT_MONTH_KEY) {
  return txnsInMonth(state, key)
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

export function totalSpent(state, key = CURRENT_MONTH_KEY) {
  return txnsInMonth(state, key)
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

export function spentByCategory(state, key = CURRENT_MONTH_KEY) {
  const totals = {};
  for (const t of txnsInMonth(state, key)) {
    if (t.type !== 'expense') continue;
    totals[t.category] = (totals[t.category] || 0) + Number(t.amount);
  }
  return totals;
}

const MONTH_LABELS = {
  '2026-09': 'Sep', '2026-10': 'Oct', '2026-11': 'Nov',
};

// One summary row per month in the ledger, oldest first: income, spending,
// what is left and how many transactions the month holds.
export function monthSummaries(state) {
  const keys = [...new Set(state.transactions.map((t) => monthKey(t.date)))].sort();
  return keys.map((key) => {
    const income = totalIncome(state, key);
    const spent = totalSpent(state, key);
    return {
      key,
      label: MONTH_LABELS[key] || key,
      income,
      spent,
      left: income - spent,
      count: txnsInMonth(state, key).length,
    };
  });
}

export function totalPlanned(state) {
  return Object.values(state.planned).reduce((sum, v) => sum + Number(v), 0);
}

// Six months for the trend chart: June–August are stored figures, and
// September–November are counted live from the ledger, so the chart can
// never disagree with the transactions page.
export function monthlyTrend(state) {
  const months = PAST_MONTHS.map((m) => ({ ...m }));
  for (const summary of monthSummaries(state)) {
    months.push({ month: summary.label, income: summary.income, spent: summary.spent });
  }
  return months;
}

// Next month's projection: the average income and spending of the last
// three ledger months (September–November).
export function nextMonthProjection(state) {
  const summaries = monthSummaries(state).slice(-3);
  const n = summaries.length || 1;
  const income = summaries.reduce((s, m) => s + m.income, 0) / n;
  const spent = summaries.reduce((s, m) => s + m.spent, 0) / n;
  return { income, spent, left: income - spent, months: n };
}

export function unpaidBills(state) {
  return state.bills.filter((b) => !b.paid);
}

// Subscription totals, from the active subscriptions only. Cancelling one
// removes it from the monthly cost at once.
export function subscriptionTotals(state) {
  const active = (state.subscriptions || []).filter((s) => s.active);
  const monthly = active.reduce((s, sub) => s + Number(sub.amount), 0);
  const cancellable = active
    .filter((s) => s.canCancel)
    .reduce((s, sub) => s + Number(sub.amount), 0);
  const kept = (state.subscriptions || []).filter((s) => !s.active)
    .reduce((s, sub) => s + Number(sub.amount), 0);
  return { monthly, yearly: monthly * 12, cancellable, cancellableYearly: cancellable * 12, savedByCancelling: kept, count: active.length };
}
