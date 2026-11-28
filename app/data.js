// seedData.js — the household's starting figures: categories, planned budgets,
// November 2026 transactions, recurring bills, savings goals and past months.
// Every dashboard total is computed from these rows at run time, so the
// numbers on every page always agree with each other.

export const HOUSEHOLD_NAME = 'The Maple Household';
export const CURRENT_MONTH = 'November 2026';
export const CURRENCY = 'USD';

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6f5e', planned: 1650 },
  { id: 'groceries', label: 'Groceries', color: '#b45309', planned: 620 },
  { id: 'utilities', label: 'Utilities', color: '#1d4ed8', planned: 240 },
  { id: 'transport', label: 'Transport', color: '#6d28d9', planned: 310 },
  { id: 'dining', label: 'Dining out', color: '#be185d', planned: 180 },
  { id: 'entertainment', label: 'Entertainment', color: '#0e7490', planned: 140 },
  { id: 'health', label: 'Health', color: '#b91c1c', planned: 220 },
  { id: 'education', label: 'Education', color: '#4d7c0f', planned: 150 },
  { id: 'savings', label: 'Savings', color: '#0f766e', planned: 800 },
  { id: 'other', label: 'Other', color: '#64748b', planned: 120 },
];

// Income and spending for November 2026. Amounts are dollars; type is
// 'income' or 'expense'. Category 'income' marks money coming in.
export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: 'Monthly salary — Riverbank Studio', category: 'income', type: 'income', amount: 5400.00 },
  { id: 't02', date: '2026-11-01', description: 'Rent — Maple Street apartment', category: 'housing', type: 'expense', amount: 1650.00 },
  { id: 't03', date: '2026-11-01', description: 'Transfer to emergency fund', category: 'savings', type: 'expense', amount: 800.00 },
  { id: 't04', date: '2026-11-02', description: 'Fuel — Corner Gas', category: 'transport', type: 'expense', amount: 45.00 },
  { id: 't05', date: '2026-11-03', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 96.40 },
  { id: 't06', date: '2026-11-04', description: 'Dinner — Rosa’s Kitchen', category: 'dining', type: 'expense', amount: 38.50 },
  { id: 't07', date: '2026-11-05', description: 'Electric bill — City Power', category: 'utilities', type: 'expense', amount: 86.40 },
  { id: 't08', date: '2026-11-06', description: 'Monthly metro pass', category: 'transport', type: 'expense', amount: 96.00 },
  { id: 't09', date: '2026-11-07', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 128.75 },
  { id: 't10', date: '2026-11-07', description: 'Cleaning supplies — Home Depot run', category: 'other', type: 'expense', amount: 28.40 },
  { id: 't11', date: '2026-11-08', description: 'Streaming — Northflix', category: 'entertainment', type: 'expense', amount: 15.99 },
  { id: 't12', date: '2026-11-09', description: 'Water bill — City Water', category: 'utilities', type: 'expense', amount: 42.10 },
  { id: 't13', date: '2026-11-09', description: 'Pharmacy — cold medicine', category: 'health', type: 'expense', amount: 34.60 },
  { id: 't14', date: '2026-11-10', description: 'Fuel — Corner Gas', category: 'transport', type: 'expense', amount: 42.50 },
  { id: 't15', date: '2026-11-11', description: 'Lunch with friends — Bistro Lane', category: 'dining', type: 'expense', amount: 52.75 },
  { id: 't16', date: '2026-11-12', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 84.20 },
  { id: 't17', date: '2026-11-12', description: 'Online course — Woodworking basics', category: 'education', type: 'expense', amount: 59.00 },
  { id: 't18', date: '2026-11-13', description: 'Movie night — two tickets', category: 'entertainment', type: 'expense', amount: 28.00 },
  { id: 't19', date: '2026-11-14', description: 'Freelance illustration — weekend job', category: 'income', type: 'income', amount: 650.00 },
  { id: 't20', date: '2026-11-14', description: 'Birthday gift for Aunt Mara', category: 'other', type: 'expense', amount: 45.00 },
  { id: 't21', date: '2026-11-15', description: 'Internet — Fastline Broadband', category: 'utilities', type: 'expense', amount: 65.00 },
  { id: 't22', date: '2026-11-16', description: 'Gym membership — Ironworks', category: 'health', type: 'expense', amount: 45.00 },
  { id: 't23', date: '2026-11-17', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 112.55 },
  { id: 't24', date: '2026-11-18', description: 'Fuel — Corner Gas', category: 'transport', type: 'expense', amount: 48.20 },
  { id: 't25', date: '2026-11-18', description: 'Books — local bookshop', category: 'education', type: 'expense', amount: 42.50 },
  { id: 't26', date: '2026-11-19', description: 'Takeaway — Noodle House', category: 'dining', type: 'expense', amount: 44.00 },
  { id: 't27', date: '2026-11-20', description: 'Concert tickets — Harbor Lights', category: 'entertainment', type: 'expense', amount: 64.00 },
  { id: 't28', date: '2026-11-21', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 97.30 },
  { id: 't29', date: '2026-11-22', description: 'Gas bill — City Gas', category: 'utilities', type: 'expense', amount: 38.75 },
  { id: 't30', date: '2026-11-23', description: 'Dental check-up — Bright Smile', category: 'health', type: 'expense', amount: 120.00 },
  { id: 't31', date: '2026-11-24', description: 'Fuel — Corner Gas', category: 'transport', type: 'expense', amount: 41.80 },
  { id: 't32', date: '2026-11-25', description: 'Dinner — Taco Barn', category: 'dining', type: 'expense', amount: 36.90 },
  { id: 't33', date: '2026-11-26', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 88.15 },
  { id: 't34', date: '2026-11-27', description: 'Replacement light bulbs', category: 'other', type: 'expense', amount: 19.75 },
];

// Recurring monthly bills. `paid` tracks whether this month's bill is settled.
export const SEED_BILLS = [
  { id: 'b01', name: 'Rent — Maple Street apartment', amount: 1650.00, dueDay: 1, category: 'housing', paid: true },
  { id: 'b02', name: 'Electric — City Power', amount: 86.40, dueDay: 5, category: 'utilities', paid: true },
  { id: 'b03', name: 'Streaming — Northflix', amount: 15.99, dueDay: 8, category: 'entertainment', paid: true },
  { id: 'b04', name: 'Water — City Water', amount: 42.10, dueDay: 9, category: 'utilities', paid: true },
  { id: 'b05', name: 'Internet — Fastline Broadband', amount: 65.00, dueDay: 15, category: 'utilities', paid: true },
  { id: 'b06', name: 'Gym — Ironworks', amount: 45.00, dueDay: 16, category: 'health', paid: true },
  { id: 'b07', name: 'Gas — City Gas', amount: 38.75, dueDay: 22, category: 'utilities', paid: true },
  { id: 'b08', name: 'Mobile — TalkWave', amount: 55.00, dueDay: 28, category: 'other', paid: false },
];

// Savings goals: `saved` is the amount put aside so far.
export const SEED_GOALS = [
  { id: 'g01', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of essential bills, kept in a separate account.' },
  { id: 'g02', name: 'Coast trip next summer', target: 2400, saved: 1150, note: 'A week by the sea: train tickets, a small cabin, food.' },
  { id: 'g03', name: 'House down payment', target: 25000, saved: 4200, note: 'A little every month toward a place of our own.' },
  { id: 'g04', name: 'New laptop for work', target: 1200, saved: 860, note: 'The old one is five years old and the battery is gone.' },
];

// Past months, for the trend chart. November is computed live from the
// transactions above, so only June–October are stored here.
export const PAST_MONTHS = [
  { month: 'Jun', income: 5900, spent: 4150 },
  { month: 'Jul', income: 6050, spent: 4380 },
  { month: 'Aug', income: 5900, spent: 4020 },
  { month: 'Sep', income: 6200, spent: 4510 },
  { month: 'Oct', income: 6050, spent: 4290 },
];
