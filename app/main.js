// main.js — the site's entry point: hash routing, page rendering and every
// control's behaviour. Pages are rendered from views.js, totals from
// store.js, charts from charts.js; this file only connects them.

import { CATEGORIES } from './data.js';
import {
  loadState, saveState, resetState, nextId,
  spentByCategory, monthlyTrend,
} from './store.js';
import { drawDonut, drawTrendBars } from './charts.js';
import {
  renderDashboard, renderBudget, renderTransactions,
  renderGoals, renderBills, renderInsights,
} from './views.js';

const state = loadState();
let txnFilter = 'all';

const PAGES = {
  '/': { title: 'Dashboard', render: () => renderDashboard(state) },
  '/budget': { title: 'Budget planner', render: () => renderBudget(state) },
  '/transactions': { title: 'Transactions', render: () => renderTransactions(state, txnFilter) },
  '/goals': { title: 'Savings goals', render: () => renderGoals(state) },
  '/bills': { title: 'Bills', render: () => renderBills(state) },
  '/insights': { title: 'Insights', render: () => renderInsights(state) },
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return PAGES[hash] ? hash : '/';
}

function drawCharts(route) {
  const donut = document.getElementById('donutChart');
  if (donut) {
    const spent = spentByCategory(state);
    const slices = CATEGORIES.filter((c) => (spent[c.id] || 0) > 0)
      .map((c) => ({ label: c.label, value: spent[c.id], color: c.color }))
      .sort((a, b) => b.value - a.value);
    drawDonut(donut, slices);
  }
  const trend = document.getElementById('trendChart');
  if (trend) drawTrendBars(trend, monthlyTrend(state));
}

function render() {
  const route = currentRoute();
  const page = PAGES[route];
  document.getElementById('page').innerHTML = page.render();
  document.title = page.title + ' · Hearth Household Budget';
  for (const link of document.querySelectorAll('.nav-link')) {
    link.classList.toggle('active', link.getAttribute('href') === '#' + route);
    if (link.classList.contains('active')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  drawCharts(route);
  wirePage(route);
  window.__shotReady = true;
}

// --- Page controls ---

function wirePage(route) {
  if (route === '/budget') wireBudget();
  if (route === '/transactions') wireTransactions();
  if (route === '/goals') wireGoals();
  if (route === '/bills') wireBills();
}

function wireBudget() {
  for (const input of document.querySelectorAll('.plan-input')) {
    input.addEventListener('change', () => {
      const value = Math.max(0, Math.round(Number(input.value) || 0));
      state.planned[input.dataset.category] = value;
      saveState(state);
      render();
    });
  }
}

function wireTransactions() {
  const form = document.getElementById('txnForm');
  const filter = document.getElementById('txnFilter');
  filter.addEventListener('change', () => {
    txnFilter = filter.value;
    render();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const id = document.getElementById('txnId').value;
    const category = document.getElementById('txnCategory').value;
    const record = {
      id: id || nextId(state, 't'),
      date: document.getElementById('txnDate').value || '2026-11-28',
      description: document.getElementById('txnDesc').value.trim(),
      category,
      type: category === 'income' ? 'income' : 'expense',
      amount: Math.round(Number(document.getElementById('txnAmount').value) * 100) / 100,
    };
    if (!record.description || !(record.amount > 0)) return;
    const existing = state.transactions.findIndex((t) => t.id === id);
    if (existing >= 0) state.transactions[existing] = record;
    else state.transactions.push(record);
    saveState(state);
    render();
  });
  document.getElementById('txnCancel').addEventListener('click', () => render());
  for (const button of document.querySelectorAll('[data-edit-txn]')) {
    button.addEventListener('click', () => {
      const txn = state.transactions.find((t) => t.id === button.dataset.editTxn);
      if (!txn) return;
      document.getElementById('txnId').value = txn.id;
      document.getElementById('txnDate').value = txn.date;
      document.getElementById('txnDesc').value = txn.description;
      document.getElementById('txnCategory').value = txn.category;
      document.getElementById('txnAmount').value = txn.amount;
      document.getElementById('txnSubmit').textContent = 'Save changes';
      document.getElementById('txnCancel').hidden = false;
      document.getElementById('txnForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById('txnDesc').focus();
    });
  }
  for (const button of document.querySelectorAll('[data-delete-txn]')) {
    button.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== button.dataset.deleteTxn);
      saveState(state);
      render();
    });
  }
}

function wireGoals() {
  for (const form of document.querySelectorAll('.goal-form')) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      const input = form.querySelector('input');
      const amount = Math.round(Number(input.value) || 0);
      if (!goal || amount <= 0) return;
      goal.saved = Math.min(goal.target, goal.saved + amount);
      saveState(state);
      render();
    });
  }
  const newGoal = document.getElementById('goalForm');
  newGoal.addEventListener('submit', (event) => {
    event.preventDefault();
    const target = Math.round(Number(document.getElementById('goalTarget').value) || 0);
    const name = document.getElementById('goalName').value.trim();
    if (!name || target <= 0) return;
    state.goals.push({
      id: nextId(state, 'g'),
      name,
      target,
      saved: Math.max(0, Math.round(Number(document.getElementById('goalSaved').value) || 0)),
      note: document.getElementById('goalNote').value.trim() || 'A new goal for the household.',
    });
    saveState(state);
    render();
  });
}

function wireBills() {
  for (const button of document.querySelectorAll('[data-toggle-bill]')) {
    button.addEventListener('click', () => {
      const bill = state.bills.find((b) => b.id === button.dataset.toggleBill);
      if (!bill) return;
      bill.paid = !bill.paid;
      saveState(state);
      render();
    });
  }
  const form = document.getElementById('billForm');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('billName').value.trim();
    const amount = Math.round(Number(document.getElementById('billAmount').value) * 100) / 100;
    const day = Math.min(28, Math.max(1, Math.round(Number(document.getElementById('billDay').value) || 1)));
    if (!name || !(amount > 0)) return;
    state.bills.push({ id: nextId(state, 'b'), name, amount, dueDay: day, category: 'other', paid: false });
    saveState(state);
    render();
  });
}

// --- Shell controls ---

document.getElementById('resetData').addEventListener('click', () => {
  if (window.confirm('Reset all data to the original November figures?')) {
    const fresh = resetState();
    state.transactions = fresh.transactions;
    state.bills = fresh.bills;
    state.goals = fresh.goals;
    state.planned = fresh.planned;
    saveState(state); // Persist the seed at once, so a reload shows it too.
    txnFilter = 'all';
    render();
  }
});

document.getElementById('navToggle').addEventListener('click', () => {
  document.getElementById('siteNav').classList.toggle('open');
});
for (const link of document.querySelectorAll('.nav-link')) {
  link.addEventListener('click', () => document.getElementById('siteNav').classList.remove('open'));
}

window.addEventListener('hashchange', render);
window.addEventListener('resize', () => drawCharts(currentRoute()));
render();
