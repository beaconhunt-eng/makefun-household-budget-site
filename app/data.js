// seedData.js — the household's starting figures: categories, planned budgets,
// September–November 2026 transactions (99 rows), recurring bills, savings
// goals, subscriptions, debts and past months. Every total on every page is
// computed from these rows at run time, so the numbers always agree with
// each other. November is the month in progress; September and October are
// closed months whose income and spending match the trend chart exactly.

export const HOUSEHOLD_NAME = 'The Maple Household';
export const CURRENT_MONTH = 'November 2026';
export const CURRENT_MONTH_KEY = '2026-11';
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

// September 2026 — a closed month: income $6,200.00, spending $4,510.00.
export const SEED_TRANSACTIONS_SEP = [
  { id: 's01', date: '2026-09-01', description: 'Monthly salary — Riverbank Studio', category: 'income', type: 'income', amount: 5400.00 },
  { id: 's02', date: '2026-09-12', description: 'Freelance illustration — weekend job', category: 'income', type: 'income', amount: 800.00 },
  { id: 's03', date: '2026-09-01', description: 'Rent — Maple Street apartment', category: 'housing', type: 'expense', amount: 1650.00 },
  { id: 's04', date: '2026-09-01', description: 'Transfer to emergency fund', category: 'savings', type: 'expense', amount: 800.00 },
  { id: 's05', date: '2026-09-02', description: 'Fuel — Corner Gas', category: 'transport', type: 'expense', amount: 44.10 },
  { id: 's06', date: '2026-09-03', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 104.30 },
  { id: 's07', date: '2026-09-04', description: 'Electric bill — City Power', category: 'utilities', type: 'expense', amount: 88.20 },
  { id: 's08', date: '2026-09-05', description: 'Dinner — Rosa’s Kitchen', category: 'dining', type: 'expense', amount: 41.20 },
  { id: 's09', date: '2026-09-06', description: 'Movie night — two tickets', category: 'entertainment', type: 'expense', amount: 28.00 },
  { id: 's10', date: '2026-09-07', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 118.60 },
  { id: 's11', date: '2026-09-08', description: 'Streaming — Northflix', category: 'entertainment', type: 'expense', amount: 15.99 },
  { id: 's12', date: '2026-09-09', description: 'Water bill — City Water', category: 'utilities', type: 'expense', amount: 41.50 },
  { id: 's13', date: '2026-09-10', description: 'Fuel — Corner Gas', category: 'transport', type: 'expense', amount: 47.80 },
  { id: 's14', date: '2026-09-10', description: 'Pharmacy — cold medicine', category: 'health', type: 'expense', amount: 31.75 },
  { id: 's15', date: '2026-09-11', description: 'Lunch with friends — Bistro Lane', category: 'dining', type: 'expense', amount: 58.90 },
  { id: 's16', date: '2026-09-12', description: 'Online course — Woodworking basics', category: 'education', type: 'expense', amount: 59.00 },
  { id: 's17', date: '2026-09-13', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 92.45 },
  { id: 's18', date: '2026-09-14', description: 'Monthly metro pass', category: 'transport', type: 'expense', amount: 96.00 },
  { id: 's19', date: '2026-09-15', description: 'Internet — Fastline Broadband', category: 'utilities', type: 'expense', amount: 65.00 },
  { id: 's20', date: '2026-09-16', description: 'Gym membership — Ironworks', category: 'health', type: 'expense', amount: 45.00 },
  { id: 's21', date: '2026-09-17', description: 'Fuel — Corner Gas', category: 'transport', type: 'expense', amount: 43.25 },
  { id: 's22', date: '2026-09-18', description: 'Books — local bookshop', category: 'education', type: 'expense', amount: 38.60 },
  { id: 's23', date: '2026-09-19', description: 'Takeaway — Noodle House', category: 'dining', type: 'expense', amount: 36.75 },
  { id: 's24', date: '2026-09-20', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 121.80 },
  { id: 's25', date: '2026-09-21', description: 'Car service — Maple Auto', category: 'other', type: 'expense', amount: 310.00 },
  { id: 's26', date: '2026-09-22', description: 'Gas bill — City Gas', category: 'utilities', type: 'expense', amount: 36.90 },
  { id: 's27', date: '2026-09-23', description: 'Dental check-up — Bright Smile', category: 'health', type: 'expense', amount: 118.00 },
  { id: 's28', date: '2026-09-24', description: 'Fuel — Corner Gas', category: 'transport', type: 'expense', amount: 46.40 },
  { id: 's29', date: '2026-09-25', description: 'Concert tickets — Harbor Lights', category: 'entertainment', type: 'expense', amount: 54.00 },
  { id: 's30', date: '2026-09-26', description: 'Birthday gift for Aunt Mara', category: 'other', type: 'expense', amount: 48.00 },
  { id: 's31', date: '2026-09-27', description: 'Cleaning supplies — Home Depot run', category: 'other', type: 'expense', amount: 26.35 },
  { id: 's32', date: '2026-09-28', description: 'Mobile — TalkWave', category: 'other', type: 'expense', amount: 55.00 },
  { id: 's33', date: '2026-09-29', description: 'Bike repair — new brake pads', category: 'other', type: 'expense', amount: 147.16 },
];

// October 2026 — a closed month: income $6,050.00, spending $4,290.00.
export const SEED_TRANSACTIONS_OCT = [
  { id: 'o01', date: '2026-10-01', description: 'Monthly salary — Riverbank Studio', category: 'income', type: 'income', amount: 5400.00 },
  { id: 'o02', date: '2026-10-10', description: 'Freelance illustration — weekend job', category: 'income', type: 'income', amount: 650.00 },
  { id: 'o03', date: '2026-10-01', description: 'Rent — Maple Street apartment', category: 'housing', type: 'expense', amount: 1650.00 },
  { id: 'o04', date: '2026-10-01', description: 'Transfer to emergency fund', category: 'savings', type: 'expense', amount: 800.00 },
  { id: 'o05', date: '2026-10-02', description: 'Fuel — Corner Gas', category: 'transport', type: 'expense', amount: 45.60 },
  { id: 'o06', date: '2026-10-03', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 98.40 },
  { id: 'o07', date: '2026-10-04', description: 'Electric bill — City Power', category: 'utilities', type: 'expense', amount: 84.60 },
  { id: 'o08', date: '2026-10-05', description: 'Dinner — Taco Barn', category: 'dining', type: 'expense', amount: 44.50 },
  { id: 'o09', date: '2026-10-06', description: 'Movie night — two tickets', category: 'entertainment', type: 'expense', amount: 32.00 },
  { id: 'o10', date: '2026-10-07', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 112.25 },
  { id: 'o11', date: '2026-10-08', description: 'Streaming — Northflix', category: 'entertainment', type: 'expense', amount: 15.99 },
  { id: 'o12', date: '2026-10-09', description: 'Water bill — City Water', category: 'utilities', type: 'expense', amount: 39.80 },
  { id: 'o13', date: '2026-10-10', description: 'Fuel — Corner Gas', category: 'transport', type: 'expense', amount: 41.90 },
  { id: 'o14', date: '2026-10-10', description: 'Pharmacy — cold medicine', category: 'health', type: 'expense', amount: 26.90 },
  { id: 'o15', date: '2026-10-11', description: 'Lunch with friends — Bistro Lane', category: 'dining', type: 'expense', amount: 39.80 },
  { id: 'o16', date: '2026-10-12', description: 'Online course — Woodworking basics', category: 'education', type: 'expense', amount: 49.00 },
  { id: 'o17', date: '2026-10-13', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 87.60 },
  { id: 'o18', date: '2026-10-14', description: 'Monthly metro pass', category: 'transport', type: 'expense', amount: 96.00 },
  { id: 'o19', date: '2026-10-15', description: 'Internet — Fastline Broadband', category: 'utilities', type: 'expense', amount: 65.00 },
  { id: 'o20', date: '2026-10-16', description: 'Gym membership — Ironworks', category: 'health', type: 'expense', amount: 45.00 },
  { id: 'o21', date: '2026-10-17', description: 'Fuel — Corner Gas', category: 'transport', type: 'expense', amount: 48.75 },
  { id: 'o22', date: '2026-10-18', description: 'Books — local bookshop', category: 'education', type: 'expense', amount: 44.75 },
  { id: 'o23', date: '2026-10-19', description: 'Takeaway — Noodle House', category: 'dining', type: 'expense', amount: 52.10 },
  { id: 'o24', date: '2026-10-20', description: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 105.90 },
  { id: 'o25', date: '2026-10-21', description: 'Winter coat — Northgate Outfitters', category: 'other', type: 'expense', amount: 189.00 },
  { id: 'o26', date: '2026-10-22', description: 'Gas bill — City Gas', category: 'utilities', type: 'expense', amount: 34.20 },
  { id: 'o27', date: '2026-10-23', description: 'Eye test — ClearView Opticians', category: 'health', type: 'expense', amount: 85.00 },
  { id: 'o28', date: '2026-10-24', description: 'Fuel — Corner Gas', category: 'transport', type: 'expense', amount: 44.30 },
  { id: 'o29', date: '2026-10-25', description: 'Theatre — two tickets', category: 'entertainment', type: 'expense', amount: 68.00 },
  { id: 'o30', date: '2026-10-26', description: 'Birthday gift for Uncle Ray', category: 'other', type: 'expense', amount: 42.50 },
  { id: 'o31', date: '2026-10-27', description: 'Home repair — leaking tap', category: 'other', type: 'expense', amount: 146.16 },
  { id: 'o32', date: '2026-10-28', description: 'Mobile — TalkWave', category: 'other', type: 'expense', amount: 55.00 },
];

// November 2026 — the month in progress: income $6,050.00, spending $4,237.49.
export const SEED_TRANSACTIONS_NOV = [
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

// The full ledger: September, October and November 2026, oldest first.
// Amounts are dollars; type is 'income' or 'expense'. Category 'income'
// marks money coming in.
export const SEED_TRANSACTIONS = [
  ...SEED_TRANSACTIONS_SEP,
  ...SEED_TRANSACTIONS_OCT,
  ...SEED_TRANSACTIONS_NOV,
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

// Monthly subscriptions. `active` means the household still pays for it;
// switching one off removes it from the monthly total and shows the saving.
// Together the seven cost $65.93 a month; the three marked "could cancel"
// would save $25.97 a month, $311.64 a year.
export const SEED_SUBSCRIPTIONS = [
  { id: 'sub01', name: 'Northflix', detail: 'Films and series, 2 screens', amount: 15.99, renewDay: 8, category: 'entertainment', canCancel: false, active: true },
  { id: 'sub02', name: 'TuneWave Music', detail: 'Music streaming, family plan', amount: 10.99, renewDay: 11, category: 'entertainment', canCancel: false, active: true },
  { id: 'sub03', name: 'CloudBox', detail: '200 GB photo and file backup', amount: 2.99, renewDay: 3, category: 'other', canCancel: false, active: true },
  { id: 'sub04', name: 'Daily Post digital', detail: 'News, crosswords and recipes', amount: 9.99, renewDay: 19, category: 'education', canCancel: false, active: true },
  { id: 'sub05', name: 'FitTrack Pro', detail: 'Workout plans — barely opened lately', amount: 12.99, renewDay: 16, category: 'health', canCancel: true, active: true },
  { id: 'sub06', name: 'PhotoVault', detail: 'Extra photo storage, overlaps CloudBox', amount: 4.99, renewDay: 21, category: 'other', canCancel: true, active: true },
  { id: 'sub07', name: 'LinguaLearn', detail: 'Language lessons — last opened in August', amount: 7.99, renewDay: 26, category: 'education', canCancel: true, active: true },
];

// Debts the household is paying down. `payment` is what is paid each month
// on top of interest; the payoff calculator works out the months left and
// the interest still to pay from these three figures.
export const SEED_DEBTS = [
  { id: 'd01', name: 'Credit card — Riverbank Visa', balance: 1850.00, apr: 22.9, payment: 100, note: 'Leftover from the summer holiday; highest rate first.' },
  { id: 'd02', name: 'Personal loan — Riverbank', balance: 4200.00, apr: 9.5, payment: 150, note: 'Taken for the kitchen refit, fixed rate.' },
];

// Past months, for the trend chart. September–November are computed live
// from the ledger above, so only June–August are stored here.
export const PAST_MONTHS = [
  { month: 'Jun', income: 5900, spent: 4150 },
  { month: 'Jul', income: 6050, spent: 4380 },
  { month: 'Aug', income: 5900, spent: 4020 },
];
