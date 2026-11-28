// export.js — turning the household's data into files to download, and
// reading those files back. Pure string work with no browser calls: the
// download itself lives in main.js. CSV follows the plain rule that a
// field holding a comma, a quote or a line break is wrapped in quotes and
// a quote inside it is doubled, so a round trip keeps every description.

export function transactionsToCsv(transactions) {
  const rows = [...transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const field = (value) => {
    const text = String(value ?? '');
    return /[",\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  };
  const lines = ['date,description,category,type,amount'];
  for (const t of rows) {
    lines.push([
      field(t.date),
      field(t.description),
      field(t.category),
      field(t.type),
      field(Number(t.amount).toFixed(2)),
    ].join(','));
  }
  return lines.join('\n') + '\n';
}

// Split one CSV line into fields, honouring quoted fields and doubled
// quotes. Returns null for a line that never closes its quote.
export function parseCsvLine(line) {
  const fields = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { field += '"'; i += 1; }
        else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { fields.push(field); field = ''; }
    else field += ch;
  }
  if (quoted) return null;
  fields.push(field);
  return fields;
}

export function csvToTransactions(text) {
  const lines = String(text).split(/\r?\n/).filter((line) => line.trim() !== '');
  if (lines.length < 2) return [];
  const header = parseCsvLine(lines[0]);
  if (!header || header.join(',') !== 'date,description,category,type,amount') return [];
  const out = [];
  for (const line of lines.slice(1)) {
    const parts = parseCsvLine(line);
    if (!parts || parts.length !== 5) continue;
    const [date, description, category, type, amountText] = parts;
    const amount = Number(amountText);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !description) continue;
    if (type !== 'income' && type !== 'expense') continue;
    if (!(amount > 0)) continue;
    out.push({ date, description, category, type, amount: Math.round(amount * 100) / 100 });
  }
  return out;
}

// A JSON backup holds the whole household: ledger, bills, goals,
// subscriptions, debts and planned budgets, so restoring it brings back
// everything exactly as it was exported.
export function stateToBackupJson(state) {
  return JSON.stringify({
    app: 'hearth-household-budget',
    version: 1,
    exportedAt: new Date().toISOString().slice(0, 10),
    transactions: state.transactions,
    bills: state.bills,
    goals: state.goals,
    subscriptions: state.subscriptions,
    debts: state.debts,
    planned: state.planned,
  }, null, 2) + '\n';
}

export function backupJsonToState(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!parsed || parsed.app !== 'hearth-household-budget') return null;
  if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.bills)) return null;
  if (!Array.isArray(parsed.goals) || !Array.isArray(parsed.subscriptions)) return null;
  if (!Array.isArray(parsed.debts) || !parsed.planned || typeof parsed.planned !== 'object') return null;
  return parsed;
}
