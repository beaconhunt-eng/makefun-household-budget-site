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
  renderSubscriptions, renderDebt, renderBackup,
} from './views.js';
import {
  transactionsToCsv, csvToTransactions,
  stateToBackupJson, backupJsonToState,
} from './export.js';
import { whatIf } from './whatif.js';
import { money } from './format.js';

const state = loadState();
let txnFilter = 'all';
let txnMonth = 'all';

const PAGES = {
  '/': { title: 'Dashboard', render: () => renderDashboard(state) },
  '/budget': { title: 'Budget planner', render: () => renderBudget(state) },
  '/transactions': { title: 'Transactions', render: () => renderTransactions(state, txnFilter, txnMonth) },
  '/goals': { title: 'Savings goals', render: () => renderGoals(state) },
  '/bills': { title: 'Bills', render: () => renderBills(state) },
  '/insights': { title: 'Insights', render: () => renderInsights(state) },
  '/subscriptions': { title: 'Subscriptions', render: () => renderSubscriptions(state) },
  '/debt': { title: 'Debt payoff', render: () => renderDebt(state) },
  '/backup': { title: 'Backup & export', render: () => renderBackup(state) },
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
  if (route === '/transactions') { wireTransactions(); wireBackup(); }
  if (route === '/goals') wireGoals();
  if (route === '/bills') wireBills();
  if (route === '/insights') wireInsights();
  if (route === '/subscriptions') wireSubscriptions();
  if (route === '/debt') wireDebt();
  if (route === '/backup') wireBackup();
}

// Download a text file the site just built: CSV, JSON or anything else.
// The file is made in the browser from the household's own data.
function downloadFile(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function wireBackup() {
  const csvButton = document.getElementById('exportCsv');
  if (!csvButton) return;
  csvButton.addEventListener('click', () => {
    downloadFile('hearth-transactions.csv', transactionsToCsv(state.transactions), 'text/csv');
  });
  document.getElementById('exportJson').addEventListener('click', () => {
    downloadFile('hearth-backup.json', stateToBackupJson(state), 'application/json');
  });
  const csvTop = document.getElementById('exportCsvTop');
  if (csvTop) csvTop.addEventListener('click', () => {
    downloadFile('hearth-transactions.csv', transactionsToCsv(state.transactions), 'text/csv');
  });
  const jsonTop = document.getElementById('exportJsonTop');
  if (jsonTop) jsonTop.addEventListener('click', () => {
    downloadFile('hearth-backup.json', stateToBackupJson(state), 'application/json');
  });
  document.getElementById('importForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const status = document.getElementById('importStatus');
    const input = document.getElementById('importFile');
    const file = input.files && input.files[0];
    if (!file) {
      status.textContent = 'Choose a CSV or JSON file first.';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      if (file.name.toLowerCase().endsWith('.json') || text.trim().startsWith('{')) {
        const restored = backupJsonToState(text);
        if (!restored) {
          status.textContent = 'That JSON file is not a Hearth backup — nothing was changed.';
          return;
        }
        state.transactions = restored.transactions;
        state.bills = restored.bills;
        state.goals = restored.goals;
        state.subscriptions = restored.subscriptions;
        state.debts = restored.debts;
        state.planned = restored.planned;
        saveState(state);
        status.textContent = 'Backup restored: ' + state.transactions.length + ' transactions, ' + state.bills.length + ' bills, ' + state.goals.length + ' goals.';
        render();
        document.getElementById('importStatus').textContent = status.textContent;
        return;
      }
      const rows = csvToTransactions(text);
      if (!rows.length) {
        status.textContent = 'No usable transactions found in that CSV — nothing was changed.';
        return;
      }
      rows.forEach((row, index) => { row.id = nextId(state, 't') + '-' + index; });
      state.transactions = rows;
      saveState(state);
      render();
      document.getElementById('importStatus').textContent = 'Imported ' + rows.length + ' transactions from the CSV.';
    };
    reader.onerror = () => {
      status.textContent = 'That file could not be read — nothing was changed.';
    };
    reader.readAsText(file);
  });
}

function wireSubscriptions() {
  for (const button of document.querySelectorAll('[data-toggle-sub]')) {
    button.addEventListener('click', () => {
      const sub = state.subscriptions.find((s) => s.id === button.dataset.toggleSub);
      if (!sub) return;
      sub.active = !sub.active;
      saveState(state);
      render();
    });
  }
  const form = document.getElementById('subForm');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('subName').value.trim();
    const amount = Math.round(Number(document.getElementById('subAmount').value) * 100) / 100;
    const day = Math.min(28, Math.max(1, Math.round(Number(document.getElementById('subDay').value) || 1)));
    if (!name || !(amount > 0)) return;
    state.subscriptions.push({
      id: nextId(state, 'sub'),
      name,
      detail: 'Added by the household',
      amount,
      renewDay: day,
      category: document.getElementById('subCategory').value,
      canCancel: document.getElementById('subCanCancel').value === 'yes',
      active: true,
    });
    saveState(state);
    render();
  });
}

function wireDebt() {
  for (const form of document.querySelectorAll('.debt-form')) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const debt = state.debts.find((d) => d.id === form.dataset.debt);
      if (!debt) return;
      const payment = Math.max(1, Math.round(Number(form.querySelector('[data-debt-payment]').value) || 0));
      const extra = Math.max(0, Math.round(Number(form.querySelector('[data-debt-extra]').value) || 0));
      debt.payment = payment;
      debt.extra = extra;
      saveState(state);
      render();
    });
  }
}

function wireInsights() {
  const diningSlider = document.getElementById('whatifDining');
  if (!diningSlider) return;
  const entSlider = document.getElementById('whatifEnt');
  const goalSelect = document.getElementById('whatifGoal');
  const result = document.getElementById('whatifResult');
  const spent = spentByCategory(state);
  const update = () => {
    const diningPct = Number(diningSlider.value);
    const entPct = Number(entSlider.value);
    const goal = state.goals.find((g) => g.id === goalSelect.value) || state.goals[0];
    const cut = whatIf(spent.dining || 0, spent.entertainment || 0, diningPct, entPct, goal);
    document.getElementById('whatifDiningVal').textContent = diningPct + '%';
    document.getElementById('whatifEntVal').textContent = entPct + '%';
    result.textContent = 'Save ' + money(cut.savedMonthly) + ' a month (' + money(cut.savedYearly) + ' a year). At ' + money(cut.newMonthlySaving) + ' a month toward the ' + goal.name + ', it is done in ' + cut.newMonths + ' months instead of ' + cut.baseMonths + ' — ' + (cut.monthsSooner === 1 ? '1 month' : cut.monthsSooner + ' months') + ' sooner.';
  };
  diningSlider.addEventListener('input', update);
  entSlider.addEventListener('input', update);
  goalSelect.addEventListener('change', update);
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
  const monthFilter = document.getElementById('txnMonth');
  monthFilter.addEventListener('change', () => {
    txnMonth = monthFilter.value;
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
    state.subscriptions = fresh.subscriptions;
    state.debts = fresh.debts;
    state.planned = fresh.planned;
    saveState(state); // Persist the seed at once, so a reload shows it too.
    txnFilter = 'all';
    txnMonth = 'all';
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
