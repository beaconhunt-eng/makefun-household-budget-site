// views.js — one renderer per page. Each returns an HTML string for the
// #page container; main.js swaps it in on every hash change and wires the
// buttons afterwards. All figures come from store.js, so every page agrees.

import { CATEGORIES, CURRENT_MONTH } from './data.js';
import { totalIncome, totalSpent, spentByCategory, totalPlanned, unpaidBills } from './store.js';
import { money, percent, shortDate, escapeHtml } from './format.js';

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, label: id, color: '#64748b' };
}

export function progressBar(value, max, color) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const over = value > max;
  return (
    '<div class="bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100">' +
    '<span class="bar-fill' + (over ? ' over' : '') + '" style="width:' + pct + '%;background:' + color + '"></span></div>'
  );
}

function summaryCards(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const left = income - spent;
  const saved = spentByCategory(state).savings || 0;
  const rate = income > 0 ? Math.round((saved / income) * 100) : 0;
  return (
    '<section class="cards">' +
    '<article class="card stat"><p class="stat-label">Income · ' + CURRENT_MONTH + '</p><p class="stat-value">' + money(income) + '</p><p class="stat-note">Salary + freelance work</p></article>' +
    '<article class="card stat"><p class="stat-label">Spent</p><p class="stat-value">' + money(spent) + '</p><p class="stat-note">' + percent(spent, income) + '% of income</p></article>' +
    '<article class="card stat"><p class="stat-label">Left to budget</p><p class="stat-value">' + money(left) + '</p><p class="stat-note">Income minus spending</p></article>' +
    '<article class="card stat"><p class="stat-label">Savings rate</p><p class="stat-value">' + rate + '%</p><p class="stat-note">' + money(saved) + ' moved to savings</p></article>' +
    '</section>'
  );
}

export function renderDashboard(state) {
  const spent = spentByCategory(state);
  const slices = CATEGORIES.filter((c) => (spent[c.id] || 0) > 0)
    .map((c) => ({ label: c.label, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const topRows = slices.slice(0, 5).map((s) => (
    '<li class="legend-row"><span class="dot" style="background:' + s.color + '"></span>' +
    '<span class="legend-name">' + s.label + '</span>' +
    '<span class="legend-value">' + money(s.value) + '</span></li>'
  )).join('');
  const upcoming = unpaidBills(state).map((b) => (
    '<li class="bill-line"><span>' + escapeHtml(b.name) + '</span><span><strong>' + money(b.amount) + '</strong> · due Nov ' + b.dueDay + '</span></li>'
  )).join('') || '<li class="bill-line">All bills are paid for this month.</li>';
  const recent = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5)
    .map((t) => (
      '<li class="txn-line"><span class="txn-date">' + shortDate(t.date) + '</span>' +
      '<span class="txn-desc">' + escapeHtml(t.description) + '</span>' +
      '<span class="txn-amount ' + t.type + '">' + (t.type === 'income' ? '+' : '−') + money(t.amount) + '</span></li>'
    )).join('');
  const goalPeek = state.goals.map((g) => (
    '<li class="goal-line"><span>' + escapeHtml(g.name) + '</span>' +
    '<span>' + percent(g.saved, g.target) + '% · ' + money(g.saved) + ' of ' + money(g.target) + '</span></li>'
  )).join('');
  return (
    '<h1>Good evening, Maple Household</h1>' +
    '<p class="lede">Here is where November stands: what came in, what went out, and what is left for the rest of the month.</p>' +
    summaryCards(state) +
    '<section class="grid-two">' +
    '<article class="card"><h2>Spending by category</h2>' +
    '<canvas id="donutChart" class="chart donut" width="320" height="240" aria-label="Donut chart of spending by category"></canvas>' +
    '<ul class="legend">' + topRows + '</ul></article>' +
    '<article class="card"><h2>Coming up</h2><h3>Bills still to pay</h3>' +
    '<ul class="plain">' + upcoming + '</ul>' +
    '<h3>Savings goals</h3><ul class="plain">' + goalPeek + '</ul>' +
    '<p><a class="btn" href="#/bills">See all bills</a> <a class="btn" href="#/goals">See all goals</a></p></article>' +
    '</section>' +
    '<section class="card"><h2>Recent transactions</h2><ul class="plain">' + recent + '</ul>' +
    '<p><a class="btn" href="#/transactions">All transactions</a></p></section>'
  );
}

export function renderBudget(state) {
  const spent = spentByCategory(state);
  const plannedTotal = totalPlanned(state);
  const spentTotal = totalSpent(state);
  const rows = CATEGORIES.map((c) => {
    const actual = spent[c.id] || 0;
    const remaining = c.id === 'savings' ? null : state.planned[c.id] - actual;
    return (
      '<tr><td><span class="dot" style="background:' + c.color + '"></span> ' + c.label + '</td>' +
      '<td><label class="sr-only" for="plan-' + c.id + '">Planned amount for ' + c.label + '</label>' +
      '<input class="plan-input" id="plan-' + c.id + '" data-category="' + c.id + '" type="number" min="0" step="5" value="' + state.planned[c.id] + '"></td>' +
      '<td>' + money(actual) + '</td>' +
      '<td>' + progressBar(actual, state.planned[c.id], c.color) +
      '<span class="bar-note">' + percent(actual, state.planned[c.id]) + '% used' +
      (remaining === null ? '' : ' · ' + (remaining >= 0 ? money(remaining) + ' left' : money(-remaining) + ' over')) + '</span></td></tr>'
    );
  }).join('');
  return (
    '<h1>Budget planner</h1>' +
    '<p class="lede">Set what each part of the household may cost this month, then watch the plan against what was really spent. Change any planned amount — the totals update at once.</p>' +
    '<section class="cards">' +
    '<article class="card stat"><p class="stat-label">Planned for November</p><p class="stat-value">' + money(plannedTotal) + '</p></article>' +
    '<article class="card stat"><p class="stat-label">Actually spent</p><p class="stat-value">' + money(spentTotal) + '</p></article>' +
    '<article class="card stat"><p class="stat-label">Planned but unspent</p><p class="stat-value">' + money(Math.max(0, plannedTotal - spentTotal)) + '</p></article>' +
    '</section>' +
    '<section class="card"><table class="budget-table"><thead><tr><th>Category</th><th>Planned</th><th>Actual</th><th>Progress</th></tr></thead><tbody>' +
    rows + '</tbody></table>' +
    '<p class="hint">Tip: keep housing under a third of income and aim for at least 10% of income into savings.</p></section>'
  );
}

export function renderTransactions(state, filter) {
  const categories = CATEGORIES.filter((c) => c.id !== 'savings' || true);
  const options = ['all', ...CATEGORIES.map((c) => c.id), 'income']
    .map((id) => {
      const label = id === 'all' ? 'All categories' : id === 'income' ? 'Income' : categoryById(id).label;
      return '<option value="' + id + '"' + (filter === id ? ' selected' : '') + '>' + label + '</option>';
    }).join('');
  const formOptions = CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.label + '</option>').join('') +
    '<option value="income">Income</option>';
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (filter === 'income') list = list.filter((t) => t.type === 'income');
  else if (filter && filter !== 'all') list = list.filter((t) => t.category === filter);
  const rows = list.map((t) => (
    '<tr><td>' + shortDate(t.date) + '</td><td>' + escapeHtml(t.description) + '</td>' +
    '<td>' + (t.type === 'income' ? 'Income' : categoryById(t.category).label) + '</td>' +
    '<td class="amount ' + t.type + '">' + (t.type === 'income' ? '+' : '−') + money(t.amount) + '</td>' +
    '<td class="row-actions"><button class="btn small" data-edit-txn="' + t.id + '">Edit</button> ' +
    '<button class="btn small danger" data-delete-txn="' + t.id + '">Delete</button></td></tr>'
  )).join('') || '<tr><td colspan="5">No transactions match this filter.</td></tr>';
  const shownSpent = list.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const shownIncome = list.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  return (
    '<h1>Transactions</h1>' +
    '<p class="lede">Every dollar in and out for November. Add a new one, fix a mistake, or filter the list — the dashboard totals change with every edit.</p>' +
    '<section class="card"><h2>Add a transaction</h2>' +
    '<form id="txnForm" class="form-grid">' +
    '<input type="hidden" id="txnId" value="">' +
    '<label>Date<input id="txnDate" type="date" value="2026-11-28" required></label>' +
    '<label>Description<input id="txnDesc" type="text" placeholder="e.g. Weekly shop — GreenMart" maxlength="80" required></label>' +
    '<label>Category<select id="txnCategory">' + formOptions + '</select></label>' +
    '<label>Amount ($)<input id="txnAmount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<span class="form-actions"><button class="btn primary" type="submit" id="txnSubmit">Add transaction</button> ' +
    '<button class="btn" type="button" id="txnCancel" hidden>Cancel edit</button></span>' +
    '</form></section>' +
    '<section class="card"><div class="toolbar"><h2>' + list.length + ' transactions</h2>' +
    '<label>Filter <select id="txnFilter">' + options + '</select></label></div>' +
    '<p class="hint">Showing ' + money(shownIncome) + ' in · ' + money(shownSpent) + ' out.</p>' +
    '<div class="table-wrap"><table class="txn-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>' +
    rows + '</tbody></table></div></section>'
  );
}

export function renderGoals(state) {
  const cards = state.goals.map((g) => (
    '<article class="card goal-card"><h3>' + escapeHtml(g.name) + '</h3>' +
    '<p class="goal-note">' + escapeHtml(g.note) + '</p>' +
    '<p class="goal-amounts"><strong>' + money(g.saved) + '</strong> of ' + money(g.target) + ' · ' + money(g.target - g.saved) + ' to go</p>' +
    progressBar(g.saved, g.target, '#2f6f5e') +
    '<p class="bar-note">' + percent(g.saved, g.target) + '% saved</p>' +
    '<form class="goal-form" data-goal="' + g.id + '">' +
    '<label class="sr-only" for="add-' + g.id + '">Add to ' + escapeHtml(g.name) + '</label>' +
    '<input id="add-' + g.id + '" type="number" min="1" step="1" placeholder="Amount ($)" required> ' +
    '<button class="btn primary small" type="submit">Add money</button></form></article>'
  )).join('');
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return (
    '<h1>Savings goals</h1>' +
    '<p class="lede">What the household is saving toward, and how far along each goal is. Add money to any goal — the bar moves right away.</p>' +
    '<section class="cards"><article class="card stat"><p class="stat-label">Saved across all goals</p><p class="stat-value">' + money(totalSaved) + '</p></article>' +
    '<article class="card stat"><p class="stat-label">Total target</p><p class="stat-value">' + money(totalTarget) + '</p></article>' +
    '<article class="card stat"><p class="stat-label">Overall progress</p><p class="stat-value">' + percent(totalSaved, totalTarget) + '%</p></article></section>' +
    '<section class="grid-two">' + cards + '</section>' +
    '<section class="card"><h2>Start a new goal</h2>' +
    '<form id="goalForm" class="form-grid">' +
    '<label>Goal name<input id="goalName" type="text" placeholder="e.g. New washing machine" maxlength="60" required></label>' +
    '<label>Target amount ($)<input id="goalTarget" type="number" min="1" step="1" placeholder="0" required></label>' +
    '<label>Already saved ($)<input id="goalSaved" type="number" min="0" step="1" value="0"></label>' +
    '<label>Note<input id="goalNote" type="text" placeholder="Why this goal matters" maxlength="120"></label>' +
    '<span class="form-actions"><button class="btn primary" type="submit">Add goal</button></span></form></section>'
  );
}

export function renderBills(state) {
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const unpaidTotal = unpaidBills(state).reduce((s, b) => s + Number(b.amount), 0);
  const paidTotal = state.bills.filter((b) => b.paid).reduce((s, b) => s + Number(b.amount), 0);
  const rows = sorted.map((b) => (
    '<tr><td>' + escapeHtml(b.name) + '</td><td>' + money(b.amount) + '</td><td>Nov ' + b.dueDay + '</td>' +
    '<td><span class="pill ' + (b.paid ? 'paid' : 'due') + '">' + (b.paid ? 'Paid' : 'Not paid') + '</span></td>' +
    '<td><button class="btn small" data-toggle-bill="' + b.id + '">' + (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></td></tr>'
  )).join('');
  return (
    '<h1>Bills</h1>' +
    '<p class="lede">The household’s recurring bills for November, in due-date order. Mark one paid as soon as the money leaves the account.</p>' +
    '<section class="cards">' +
    '<article class="card stat"><p class="stat-label">Still to pay</p><p class="stat-value">' + money(unpaidTotal) + '</p><p class="stat-note">' + unpaidBills(state).length + ' bill(s) open</p></article>' +
    '<article class="card stat"><p class="stat-label">Already paid</p><p class="stat-value">' + money(paidTotal) + '</p><p class="stat-note">' + (state.bills.length - unpaidBills(state).length) + ' bill(s) settled</p></article>' +
    '<article class="card stat"><p class="stat-label">All bills this month</p><p class="stat-value">' + money(paidTotal + unpaidTotal) + '</p></article>' +
    '</section>' +
    '<section class="card"><div class="table-wrap"><table class="txn-table"><thead><tr><th>Bill</th><th>Amount</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>' +
    rows + '</tbody></table></div></section>' +
    '<section class="card"><h2>Add a recurring bill</h2>' +
    '<form id="billForm" class="form-grid">' +
    '<label>Bill name<input id="billName" type="text" placeholder="e.g. Mobile — TalkWave" maxlength="80" required></label>' +
    '<label>Amount ($)<input id="billAmount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<label>Due day of month<input id="billDay" type="number" min="1" max="28" value="1" required></label>' +
    '<span class="form-actions"><button class="btn primary" type="submit">Add bill</button></span></form></section>'
  );
}

export function renderInsights(state) {
  const spent = spentByCategory(state);
  const slices = CATEGORIES.filter((c) => (spent[c.id] || 0) > 0)
    .map((c) => ({ label: c.label, value: spent[c.id], color: c.color }))
    .sort((a, b) => b.value - a.value);
  const tableRows = CATEGORIES.map((c) => {
    const actual = spent[c.id] || 0;
    const planned = state.planned[c.id];
    return '<tr><td><span class="dot" style="background:' + c.color + '"></span> ' + c.label + '</td><td>' +
      money(actual) + '</td><td>' + money(planned) + '</td><td>' + percent(actual, planned) + '%</td></tr>';
  }).join('');
  const over = CATEGORIES.filter((c) => (spent[c.id] || 0) > state.planned[c.id]);
  const tips = [];
  if (over.length) {
    tips.push('Over budget in: ' + over.map((c) => c.label).join(', ') + '. Look for one small cut in each before next month.');
  } else {
    tips.push('Every category is inside its plan this month — the budget is holding.');
  }
  const dining = spent.dining || 0;
  if (dining > 150) tips.push('Dining out is ' + money(dining) + ' this month. Cooking two more meals at home a week would save about $60.');
  const income = totalIncome(state);
  const saved = spent.savings || 0;
  tips.push('Savings are ' + percent(saved, income) + '% of income. A steady 15% would reach the emergency fund a month sooner.');
  const tipList = tips.map((t) => '<li>' + escapeHtml(t) + '</li>').join('');
  return (
    '<h1>Insights</h1>' +
    '<p class="lede">Where the money actually goes, and how November compares with the five months before it.</p>' +
    '<section class="grid-two">' +
    '<article class="card"><h2>Spending by category</h2>' +
    '<canvas id="donutChart" class="chart donut" width="320" height="240" aria-label="Donut chart of spending by category"></canvas>' +
    '<ul class="legend">' + slices.map((s) => (
      '<li class="legend-row"><span class="dot" style="background:' + s.color + '"></span>' +
      '<span class="legend-name">' + s.label + '</span><span class="legend-value">' + money(s.value) + ' · ' + percent(s.value, totalSpent(state)) + '%</span></li>'
    )).join('') + '</ul></article>' +
    '<article class="card"><h2>Income vs spending · Jun – Nov</h2>' +
    '<canvas id="trendChart" class="chart bars" width="520" height="260" aria-label="Bar chart of income and spending for June to November"></canvas>' +
    '<p class="hint">Green bars are income, amber bars are spending. November is the month in progress.</p></article>' +
    '</section>' +
    '<section class="card"><h2>Plan vs actual, every category</h2>' +
    '<div class="table-wrap"><table class="txn-table"><thead><tr><th>Category</th><th>Actual</th><th>Planned</th><th>Used</th></tr></thead><tbody>' +
    tableRows + '</tbody></table></div></section>' +
    '<section class="card"><h2>Three things worth doing</h2><ol class="tips">' + tipList + '</ol></section>'
  );
}
