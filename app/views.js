// views.js — one renderer per page. Each returns an HTML string for the
// #page container; main.js swaps it in on every hash change and wires the
// buttons afterwards. All figures come from store.js, so every page agrees.

import { CATEGORIES, CURRENT_MONTH, CURRENT_MONTH_KEY } from './data.js';
import {
  totalIncome, totalSpent, spentByCategory, totalPlanned, unpaidBills,
  monthSummaries, nextMonthProjection, subscriptionTotals,
} from './store.js';
import { money, percent, shortDate, escapeHtml } from './format.js';
import { payoffPlan } from './debt.js';
import { whatIf, BASE_MONTHLY_SAVING } from './whatif.js';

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
    '<section class="cards stats">' +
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
  // The whole legend, every category with spending, in two columns so it
  // fits beside the donut instead of running off the bottom of the screen.
  const legendRows = slices.map((s) => (
    '<li class="legend-row"><span class="dot" style="background:' + s.color + '"></span>' +
    '<span class="legend-name">' + s.label + '</span>' +
    '<span class="legend-value">' + money(s.value) + '</span></li>'
  )).join('');
  // How Maple compares with the average US household (BLS 2023, shares of
  // all spending) and what one small cut would save — counted live from
  // November's figures, so the strip can never disagree with the ledger.
  const novSpent = totalSpent(state);
  const foodShare = percent((spent.groceries || 0) + (spent.dining || 0), novSpent);
  const housingShare = percent(spent.housing || 0, novSpent);
  const transportShare = percent(spent.transport || 0, novSpent);
  const diningCut = Math.round((spent.dining || 0) * 0.25 * 100) / 100;
  const downPayment = state.goals.find((g) => g.id === 'g03') || state.goals[0];
  const cutResult = whatIf(spent.dining || 0, 0, 25, 0, downPayment);
  const subTotals = subscriptionTotals(state);
  const debtTotal = state.debts.reduce((s, d) => s + Number(d.balance), 0);
  const upcoming = unpaidBills(state).map((b) => (
    '<li class="bill-line"><span>' + escapeHtml(b.name) + '</span><span><strong>' + money(b.amount) + '</strong> · due Nov ' + b.dueDay + '</span></li>'
  )).join('') || '<li class="bill-line">All bills are paid for this month.</li>';
  const recent = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 4)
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
    '<p class="lede">November so far: what came in, what went out, and what is left.</p>' +
    summaryCards(state) +
    '<section class="card strip" aria-label="How November compares">' +
    '<p class="strip-line"><strong>How Maple compares (BLS 2023 US avg):</strong> housing 32.9% · food 12.9% · transport 17.0% — Maple ' + housingShare + '% · ' + foodShare + '% · ' + transportShare + '%.</p>' +
    '<p class="strip-line"><strong>What if:</strong> Dining out −25% saves ' + money(diningCut) + '/mo → House down payment ' + (cutResult.monthsSooner === 1 ? '1 month' : cutResult.monthsSooner + ' months') + ' sooner. <a href="#/insights">Try the sliders on Insights</a></p></section>' +
    '<section class="grid-two dash-main">' +
    '<article class="card"><h2>Spending by category</h2>' +
    '<div class="donut-wrap"><canvas id="donutChart" class="chart donut compact" width="300" height="190" aria-label="Donut chart of spending by category"></canvas>' +
    '<ul class="legend two-col">' + legendRows + '</ul></div></article>' +
    '<article class="card"><h2>Coming up</h2><h3>Bills still to pay</h3>' +
    '<ul class="plain">' + upcoming + '</ul>' +
    '<h3>Savings goals</h3><ul class="plain">' + goalPeek + '</ul>' +
    '<p class="hint">Subscriptions <strong>' + money(subTotals.monthly) + ' a month</strong> · ' + money(subTotals.cancellable) + ' a month could be cancelled. <a href="#/subscriptions">See subscriptions</a> · Debt: <strong>' + money(debtTotal) + ' owed</strong>. <a href="#/debt">See debt payoff</a></p>' +
    '<p><a class="btn" href="#/bills">See all bills</a> <a class="btn" href="#/goals">See all goals</a></p></article>' +
    '</section>' +
    '<section class="card recent-card"><h2>Recent transactions</h2><ul class="plain">' + recent + '</ul>' +
    '<p><a class="btn" href="#/transactions">All ' + state.transactions.length + ' transactions · Sep – Nov</a> <a class="btn" href="#/backup">Backup &amp; export · CSV · JSON</a></p></section>'
  );
}

export function renderBudget(state) {
  const spent = spentByCategory(state);
  const plannedTotal = totalPlanned(state);
  const spentTotal = totalSpent(state);
  const diningCut = Math.round((spent.dining || 0) * 0.25 * 100) / 100;
  const debtOwed = state.debts.reduce((s, d) => s + Number(d.balance), 0);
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
    '<p class="lede">Set what each part of the household may cost this month — the totals update at once.</p>' +
    '<section class="cards">' +
    '<article class="card stat"><p class="stat-label">Planned for November</p><p class="stat-value">' + money(plannedTotal) + '</p></article>' +
    '<article class="card stat"><p class="stat-label">Actually spent</p><p class="stat-value">' + money(spentTotal) + '</p></article>' +
    '<article class="card stat"><p class="stat-label">Planned but unspent</p><p class="stat-value">' + money(Math.max(0, plannedTotal - spentTotal)) + '</p></article>' +
    '</section>' +
    '<section class="card"><table class="budget-table"><thead><tr><th>Category</th><th>Planned</th><th>Actual</th><th>Progress</th></tr></thead><tbody>' +
    rows + '</tbody></table>' +
    '<p class="hint">Tip: keep housing under a third of income and aim for at least 10% of income into savings.</p></section>' +
    '<section class="card strip"><p class="strip-line"><strong>What if:</strong> cut Dining out by 25% → save ' + money(diningCut) + ' a month (' + money(diningCut * 12) + ' a year). <a href="#/insights">Try the sliders on Insights</a> · <a href="#/debt">Debt payoff: ' + money(debtOwed) + ' owed</a></p></section>'
  );
}

export function renderTransactions(state, filter, month) {
  const categories = CATEGORIES.filter((c) => c.id !== 'savings' || true);
  const options = ['all', ...CATEGORIES.map((c) => c.id), 'income']
    .map((id) => {
      const label = id === 'all' ? 'All categories' : id === 'income' ? 'Income' : categoryById(id).label;
      return '<option value="' + id + '"' + (filter === id ? ' selected' : '') + '>' + label + '</option>';
    }).join('');
  const monthOptions = [['all', 'All months'], ['2026-09', 'September 2026'], ['2026-10', 'October 2026'], ['2026-11', 'November 2026']]
    .map(([value, label]) => '<option value="' + value + '"' + (month === value ? ' selected' : '') + '>' + label + '</option>').join('');
  const formOptions = CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.label + '</option>').join('') +
    '<option value="income">Income</option>';
  const summaries = monthSummaries(state);
  const summaryRows = summaries.map((m) => (
    '<tr><td>' + m.label + ' 2026</td><td>' + m.count + '</td><td>' + money(m.income) + '</td><td>' + money(m.spent) + '</td><td>' + money(m.left) + '</td></tr>'
  )).join('');
  const summaryTotal = summaries.reduce((acc, m) => ({
    income: acc.income + m.income, spent: acc.spent + m.spent, left: acc.left + m.left, count: acc.count + m.count,
  }), { income: 0, spent: 0, left: 0, count: 0 });
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (month && month !== 'all') list = list.filter((t) => t.date.startsWith(month));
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
    '<p class="lede">' + state.transactions.length + ' transactions, September to November. Filter the list, or add, edit and delete rows.</p>' +
    '<section class="card strip"><p class="strip-line"><strong>Three months at a glance:</strong> ' + summaries.map((m) => m.label + ' ' + m.count).join(' · ') + ' — income ' + money(summaryTotal.income) + ' · spent ' + money(summaryTotal.spent) + ' · left ' + money(summaryTotal.left) + '. September and October are closed months; November is still in progress.</p></section>' +
    '<section class="card"><div class="toolbar"><h2>' + list.length + ' transactions</h2>' +
    '<span class="toolbar-filters"><label>Month <select id="txnMonth">' + monthOptions + '</select></label>' +
    '<label>Filter <select id="txnFilter">' + options + '</select></label>' +
    '<button class="btn small" type="button" id="exportCsvTop">Download CSV</button> <button class="btn small" type="button" id="exportJsonTop">Download JSON backup</button></span></div>' +
    '<p class="hint">Showing ' + money(shownIncome) + ' in · ' + money(shownSpent) + ' out.</p>' +
    '<div class="table-wrap"><table class="txn-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>' +
    rows + '</tbody></table></div></section>' +
    '<section class="card"><h2>Add a transaction</h2>' +
    '<form id="txnForm" class="form-grid">' +
    '<input type="hidden" id="txnId" value="">' +
    '<label>Date<input id="txnDate" type="date" value="2026-11-28" required></label>' +
    '<label class="wide">Description<input id="txnDesc" type="text" placeholder="e.g. Weekly shop — GreenMart" maxlength="80" required></label>' +
    '<label>Category<select id="txnCategory">' + formOptions + '</select></label>' +
    '<label>Amount ($)<input id="txnAmount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<span class="form-actions"><button class="btn primary" type="submit" id="txnSubmit">Add transaction</button> ' +
    '<button class="btn" type="button" id="txnCancel" hidden>Cancel edit</button></span>' +
    '</form></section>' +
    '<section class="card"><h2>Three months at a glance</h2>' +
    '<div class="table-wrap"><table class="txn-table"><thead><tr><th>Month</th><th>Transactions</th><th>Income</th><th>Spent</th><th>Left</th></tr></thead><tbody>' +
    summaryRows +
    '<tr><td><strong>Sep – Nov total</strong></td><td><strong>' + summaryTotal.count + '</strong></td><td><strong>' + money(summaryTotal.income) + '</strong></td><td><strong>' + money(summaryTotal.spent) + '</strong></td><td><strong>' + money(summaryTotal.left) + '</strong></td></tr>' +
    '</tbody></table></div>' +
    '<p class="hint">Every figure here is counted from the rows above.</p></section>' +
    backupCardHtml(state)
  );
}

export function backupCardHtml(state) {
  return (
    '<section class="card"><h2>Backup &amp; export</h2>' +
    '<p class="lede">Take the household’s data with you, or bring it back. The CSV holds all ' + state.transactions.length + ' transactions; the JSON backup holds everything — transactions, bills, goals, subscriptions, debts and planned budgets.</p>' +
    '<p><button class="btn primary" type="button" id="exportCsv">Download transactions (CSV)</button> ' +
    '<button class="btn" type="button" id="exportJson">Download full backup (JSON)</button></p>' +
    '<form id="importForm" class="import-form"><label>Restore from a file ' +
    '<input id="importFile" type="file" accept=".csv,.json,application/json,text/csv"></label> ' +
    '<button class="btn" type="submit">Import file</button></form>' +
    '<p class="hint" id="importStatus" role="status">Importing a CSV replaces the transaction list; importing a JSON backup restores the whole household.</p></section>'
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
  const projection = nextMonthProjection(state);
  const averages = monthSummaries(state).slice(-3);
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
  // Benchmark: Maple's November shares of spending against the average US
  // household (BLS Consumer Expenditure Surveys 2023, Report 1112), and
  // the 50/30/20 rule — all counted live from the ledger, never typed in.
  const benchRows = [
    ['Housing', spent.housing || 0, '32.9%'],
    ['Food (groceries + dining out)', (spent.groceries || 0) + (spent.dining || 0), '12.9%'],
    ['Transport', spent.transport || 0, '17.0%'],
    ['Health', spent.health || 0, '8.0%'],
    ['Entertainment', spent.entertainment || 0, '4.7%'],
  ].map(([label, value, us]) => '<tr><td>' + label + '</td><td>' + percent(value, totalSpent(state)) + '%</td><td>' + us + '</td></tr>').join('');
  const needs = (spent.housing || 0) + (spent.groceries || 0) + (spent.utilities || 0) + (spent.transport || 0) + (spent.health || 0);
  const wants = (spent.dining || 0) + (spent.entertainment || 0) + (spent.education || 0) + (spent.other || 0);
  const needsPct = percent(needs, income);
  const wantsPct = percent(wants, income);
  const savingsPct = percent(saved, income);
  // What-if: two sliders, live from November's dining and entertainment.
  const defaultGoal = state.goals.find((g) => g.id === 'g03') || state.goals[0];
  const whatifResult = whatIf(spent.dining || 0, spent.entertainment || 0, 25, 25, defaultGoal);
  const whatifText = 'Save ' + money(whatifResult.savedMonthly) + ' a month (' + money(whatifResult.savedYearly) + ' a year). At ' + money(whatifResult.newMonthlySaving) + ' a month toward the ' + escapeHtml(defaultGoal.name) + ', it is done in ' + whatifResult.newMonths + ' months instead of ' + whatifResult.baseMonths + ' — ' + (whatifResult.monthsSooner === 1 ? '1 month' : whatifResult.monthsSooner + ' months') + ' sooner.';
  const goalOptions = state.goals.map((g) => '<option value="' + g.id + '"' + (g.id === defaultGoal.id ? ' selected' : '') + '>' + escapeHtml(g.name) + ' (' + money(g.target - g.saved) + ' to go)</option>').join('');
  return (
    '<h1>Insights</h1>' +
    '<p class="lede">Where the money goes, and how November compares with the US average.</p>' +
    '<section class="cards stats">' +
    '<article class="card stat"><p class="stat-label">December income</p><p class="stat-value">' + money(projection.income) + '</p><p class="stat-note">Projected · average of Sep – Nov</p></article>' +
    '<article class="card stat"><p class="stat-label">December spending</p><p class="stat-value">' + money(projection.spent) + '</p><p class="stat-note">Projected · average of Sep – Nov</p></article>' +
    '<article class="card stat"><p class="stat-label">December left</p><p class="stat-value">' + money(projection.left) + '</p><p class="stat-note">Projected · income minus spending</p></article>' +
    '<article class="card stat"><p class="stat-label">3-month average spending</p><p class="stat-value">' + money(projection.spent) + '</p><p class="stat-note">Sep $' + Math.round(averages[0].spent).toLocaleString('en-US') + ' · Oct $' + Math.round(averages[1].spent).toLocaleString('en-US') + ' · Nov $' + Math.round(averages[2].spent).toLocaleString('en-US') + '</p></article>' +
    '</section>' +
    '<section class="grid-two">' +
    '<article class="card"><h2>Spending by category</h2>' +
    '<canvas id="donutChart" class="chart donut" width="320" height="240" aria-label="Donut chart of spending by category"></canvas>' +
    '<ul class="legend two-col">' + slices.slice(0, 5).map((s) => (
      '<li class="legend-row"><span class="dot" style="background:' + s.color + '"></span>' +
      '<span class="legend-name">' + s.label + '</span><span class="legend-value">' + money(s.value) + '</span></li>'
    )).join('') +
    '<li class="legend-row"><span class="dot" style="background:#94a3b8"></span>' +
    '<span class="legend-name">Other 5 categories</span><span class="legend-value">' + money(slices.slice(5).reduce((s, x) => s + x.value, 0)) + '</span></li></ul></article>' +
    '<article class="card"><h2>Income vs spending · Jun – Nov</h2>' +
    '<canvas id="trendChart" class="chart bars" width="520" height="260" aria-label="Bar chart of income and spending for June to November"></canvas>' +
    '<p class="hint">Green bars are income, amber bars are spending. September, October and November are counted from the transaction ledger; June to August are the household’s earlier months.</p></article>' +
    '</section>' +
    '<section class="grid-two">' +
    '<article class="card"><h2>How Maple compares</h2>' +
    '<p class="hint">Shares of all November spending. US figures: U.S. Bureau of Labor Statistics, Consumer Expenditure Surveys 2023, Report 1112 (Dec 2024) — the average household spent $77,280 a year: housing $25,436, food $9,985, transportation $13,174, healthcare $6,159, entertainment $3,635.</p>' +
    '<div class="table-wrap"><table class="txn-table"><thead><tr><th></th><th>Maple · Nov</th><th>US average · 2023</th></tr></thead><tbody>' +
    benchRows + '</tbody></table></div>' +
    '<p class="hint">The 50/30/20 rule (Elizabeth Warren &amp; Amelia Warren Tyagi, All Your Worth, 2005): needs 50% of income, wants 30%, savings 20%. Maple in November: needs ' + needsPct + '%, wants ' + wantsPct + '%, savings ' + savingsPct + '%.</p></article>' +
    '<article class="card"><h2>What if we spent a little less?</h2>' +
    '<p class="hint">Move the sliders — the saving and the goal date update at once. The household already saves ' + money(BASE_MONTHLY_SAVING) + ' a month; the cut adds to it.</p>' +
    '<label class="slider-label">Dining out: cut <strong id="whatifDiningVal">25%</strong> (now ' + money(spent.dining || 0) + ' a month)<input id="whatifDining" type="range" min="0" max="100" step="5" value="25"></label>' +
    '<label class="slider-label">Entertainment: cut <strong id="whatifEntVal">25%</strong> (now ' + money(spent.entertainment || 0) + ' a month)<input id="whatifEnt" type="range" min="0" max="100" step="5" value="25"></label>' +
    '<label class="slider-label">Put the saving toward <select id="whatifGoal">' + goalOptions + '</select></label>' +
    '<p id="whatifResult" role="status">' + whatifText + '</p></article>' +
    '</section>' +
    '<section class="card"><h2>Plan vs actual, every category</h2>' +
    '<div class="table-wrap"><table class="txn-table"><thead><tr><th>Category</th><th>Actual</th><th>Planned</th><th>Used</th></tr></thead><tbody>' +
    tableRows + '</tbody></table></div></section>' +
    '<section class="card"><h2>Three things worth doing</h2><ol class="tips">' + tipList + '</ol></section>'
  );
}

export function renderSubscriptions(state) {
  const totals = subscriptionTotals(state);
  const subOptions = CATEGORIES.map((c) => '<option value="' + c.id + '">' + c.label + '</option>').join('');
  const rows = [...state.subscriptions].sort((a, b) => b.amount - a.amount).map((s) => (
    '<tr><td><strong>' + escapeHtml(s.name) + '</strong><br><span class="hint">' + escapeHtml(s.detail) + '</span></td>' +
    '<td>' + categoryById(s.category).label + '</td>' +
    '<td>' + money(s.amount) + ' / mo</td><td>Day ' + s.renewDay + '</td>' +
    '<td>' + (s.canCancel ? '<span class="pill due">Could cancel</span>' : '<span class="pill paid">Keep</span>') + '</td>' +
    '<td><span class="pill ' + (s.active ? 'paid' : 'due') + '">' + (s.active ? 'Active' : 'Cancelled') + '</span></td>' +
    '<td class="row-actions"><button class="btn small" data-toggle-sub="' + s.id + '">' + (s.active ? 'Cancel' : 'Keep again') + '</button></td></tr>'
  )).join('');
  return (
    '<h1>Subscriptions</h1>' +
    '<p class="lede">Every monthly subscription the household pays for, what each one costs, and which ones could go. Cancelling one takes it out of the monthly total right away.</p>' +
    '<section class="cards stats">' +
    '<article class="card stat"><p class="stat-label">Subscriptions a month</p><p class="stat-value">' + money(totals.monthly) + '</p><p class="stat-note">' + totals.count + ' active subscriptions</p></article>' +
    '<article class="card stat"><p class="stat-label">Subscriptions a year</p><p class="stat-value">' + money(totals.yearly) + '</p><p class="stat-note">Monthly cost × 12</p></article>' +
    '<article class="card stat"><p class="stat-label">Could cancel</p><p class="stat-value">' + money(totals.cancellable) + ' / mo</p><p class="stat-note">' + money(totals.cancellableYearly) + ' a year</p></article>' +
    '<article class="card stat"><p class="stat-label">Already saved by cancelling</p><p class="stat-value">' + money(totals.savedByCancelling) + ' / mo</p><p class="stat-note">Cancelled subscriptions</p></article>' +
    '</section>' +
    '<section class="card"><div class="table-wrap"><table class="txn-table"><thead><tr><th>Subscription</th><th>Category</th><th>Cost</th><th>Renews</th><th>Verdict</th><th>Status</th><th></th></tr></thead><tbody>' +
    rows + '</tbody></table></div>' +
    '<p class="hint">FitTrack Pro, PhotoVault and LinguaLearn are marked “could cancel”: together they cost ' + money(totals.cancellable) + ' a month, ' + money(totals.cancellableYearly) + ' a year, for things the household barely uses.</p></section>' +
    '<section class="card"><h2>Add a subscription</h2>' +
    '<form id="subForm" class="form-grid">' +
    '<label class="wide">Name<input id="subName" type="text" placeholder="e.g. TuneWave Music" maxlength="60" required></label>' +
    '<label>Cost ($ / month)<input id="subAmount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<label>Renews (day)<input id="subDay" type="number" min="1" max="28" value="1" required></label>' +
    '<label>Category<select id="subCategory">' + subOptions + '</select></label>' +
    '<label>Could cancel?<select id="subCanCancel"><option value="no">No — keep it</option><option value="yes">Yes — could cancel</option></select></label>' +
    '<span class="form-actions"><button class="btn primary" type="submit">Add subscription</button></span></form></section>'
  );
}

export function renderDebt(state) {
  const totalBalance = state.debts.reduce((s, d) => s + Number(d.balance), 0);
  const totalPayment = state.debts.reduce((s, d) => s + Number(d.payment), 0);
  const cards = state.debts.map((d) => {
    const extra = d.extra || 0;
    const plan = payoffPlan(d.balance, d.apr, d.payment, extra);
    const baseLine = plan.base.never
      ? '<p class="debt-warn">This payment never clears the debt — it does not cover the monthly interest of ' + money(d.balance * d.apr / 100 / 12) + '. Raise the payment.</p>'
      : '<p class="debt-result">Debt-free in <strong>' + plan.base.months + ' months</strong> · interest still to pay <strong>' + money(plan.base.totalInterest) + '</strong> · total paid <strong>' + money(plan.base.totalPaid) + '</strong></p>';
    const extraLine = (!plan.base.never && extra > 0)
      ? '<p class="debt-result">With +' + money(extra) + ' a month: debt-free in <strong>' + plan.boosted.months + ' months</strong> · interest <strong>' + money(plan.boosted.totalInterest) + '</strong> · saves <strong>' + money(plan.interestSaved) + '</strong> and <strong>' + plan.monthsSaved + ' months</strong>.</p>'
      : '';
    return (
      '<article class="card debt-card"><h3>' + escapeHtml(d.name) + '</h3>' +
      '<p class="goal-note">' + escapeHtml(d.note) + '</p>' +
      '<p class="goal-amounts">Owed <strong>' + money(d.balance) + '</strong> · APR <strong>' + d.apr + '%</strong> · paying <strong>' + money(d.payment) + ' / month</strong></p>' +
      '<form class="debt-form" data-debt="' + d.id + '">' +
      '<label>Monthly payment ($)<input type="number" min="1" step="1" value="' + d.payment + '" data-debt-payment required></label>' +
      '<label>Extra per month ($)<input type="number" min="0" step="5" value="' + extra + '" data-debt-extra></label>' +
      '<span class="form-actions"><button class="btn primary small" type="submit">Recalculate</button></span></form>' +
      baseLine + extraLine + '</article>'
    );
  }).join('');
  const totalInterest = state.debts.reduce((s, d) => s + payoffPlan(d.balance, d.apr, d.payment, 0).base.totalInterest, 0);
  return (
    '<h1>Debt payoff</h1>' +
    '<p class="lede">What the household owes, what it costs to carry, and how much faster an extra payment clears it. Change any payment — the months and the interest update at once.</p>' +
    '<section class="cards stats">' +
    '<article class="card stat"><p class="stat-label">Total owed</p><p class="stat-value">' + money(totalBalance) + '</p><p class="stat-note">' + state.debts.length + ' debts</p></article>' +
    '<article class="card stat"><p class="stat-label">Paying each month</p><p class="stat-value">' + money(totalPayment) + '</p><p class="stat-note">Across all debts</p></article>' +
    '<article class="card stat"><p class="stat-label">Interest still to pay</p><p class="stat-value">' + money(totalInterest) + '</p><p class="stat-note">At the current payments</p></article>' +
    '</section>' +
    '<section class="grid-two">' + cards + '</section>' +
    '<section class="card"><h2>How it is worked out</h2>' +
    '<p>Each month the debt grows by one month of interest — the APR divided by 12 — and shrinks by the payment. The last payment is only what is still owed, so the total paid is the balance plus the interest actually charged. Paying the credit card first saves the most, because its rate (' + state.debts[0].apr + '%) is more than twice the loan’s.</p></section>'
  );
}

export function renderBackup(state) {
  return (
    '<h1>Backup &amp; export</h1>' +
    '<p class="lede">The household’s data lives in this browser. Download it to keep a copy, or restore it on another device — nothing is ever sent anywhere.</p>' +
    '<section class="cards stats">' +
    '<article class="card stat"><p class="stat-label">Transactions</p><p class="stat-value">' + state.transactions.length + '</p><p class="stat-note">Sep – Nov 2026</p></article>' +
    '<article class="card stat"><p class="stat-label">Bills · Goals</p><p class="stat-value">' + state.bills.length + ' · ' + state.goals.length + '</p><p class="stat-note">Recurring bills · savings goals</p></article>' +
    '<article class="card stat"><p class="stat-label">Subscriptions · Debts</p><p class="stat-value">' + state.subscriptions.length + ' · ' + state.debts.length + '</p><p class="stat-note">Tracked subscriptions · debts</p></article>' +
    '</section>' +
    backupCardHtml(state)
  );
}
