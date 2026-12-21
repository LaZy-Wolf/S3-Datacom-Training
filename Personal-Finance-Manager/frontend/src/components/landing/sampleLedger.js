export const SAMPLE_BALANCE = 284650.75;

export const SAMPLE_BALANCE_TREND = [
  241200, 246800, 243900, 251400, 255100, 252300, 259800, 264200, 261700, 270400, 276900, 284650,
];

export const SAMPLE_MONTH = {
  income: 96500,
  spending: 58230,
  net: 38270,
};

export const SAMPLE_CATEGORIES = [
  { category: "housing", label: "Housing", amount: 22000, tone: "var(--color-chart-1)" },
  { category: "groceries", label: "Groceries", amount: 9840, tone: "var(--color-chart-2)" },
  { category: "dining", label: "Dining out", amount: 6120, tone: "var(--color-chart-3)" },
  { category: "transport", label: "Transport", amount: 4380, tone: "var(--color-chart-4)" },
  { category: "subscriptions", label: "Subscriptions", amount: 1897, tone: "var(--color-chart-5)" },
];

export const SAMPLE_TRANSACTIONS = [
  { id: 1, category: "salary", description: "Salary for December", account: "HDFC Savings", date: "1 Dec", amount: 92000, type: "income" },
  { id: 2, category: "groceries", description: "Weekly vegetables and staples", account: "UPI", date: "19 Dec", amount: 1486, type: "expense" },
  { id: 3, category: "dining", description: "Dinner with college friends", account: "Credit card", date: "18 Dec", amount: 2340, type: "expense" },
  { id: 4, category: "transport", description: "Metro card top-up", account: "Paytm wallet", date: "17 Dec", amount: 500, type: "expense" },
];

export const SAMPLE_ACCOUNTS = [
  { name: "HDFC Savings", type: "Savings account", lastFour: "4821", balance: 186420.5, color: "ocean" },
  { name: "Amazon Pay ICICI", type: "Credit card", lastFour: "9034", balance: -12840, color: "lime" },
  { name: "Cash in hand", type: "Cash", lastFour: null, balance: 6200, color: "graphite" },
];

export const SAMPLE_BILLS = [
  { name: "Electricity", detail: "Due in 2 days", amount: 2340, tone: "warning", status: "Due soon" },
  { name: "Broadband", detail: "Due in 9 days", amount: 899, tone: "accent", status: "Upcoming" },
  { name: "Car insurance", detail: "3 days overdue", amount: 11250, tone: "expense", status: "Overdue" },
];

export const SAMPLE_BUDGETS = [
  { label: "Dining out", spent: 6120, limit: 7000, tone: "var(--color-warning)" },
  { label: "Groceries", spent: 9840, limit: 14000, tone: "var(--color-chart-income)" },
];

export const SAMPLE_YEAR = [
  { month: "Jan", income: 88000, expense: 61200 },
  { month: "Feb", income: 88000, expense: 57400 },
  { month: "Mar", income: 91500, expense: 66900 },
  { month: "Apr", income: 92000, expense: 59800 },
  { month: "May", income: 92000, expense: 71300 },
  { month: "Jun", income: 92000, expense: 58600 },
  { month: "Jul", income: 94500, expense: 62100 },
  { month: "Aug", income: 92000, expense: 60400 },
  { month: "Sep", income: 92000, expense: 64700 },
  { month: "Oct", income: 138000, expense: 92300 },
  { month: "Nov", income: 96500, expense: 63900 },
  { month: "Dec", income: 96500, expense: 58230 },
];

export const SAMPLE_CSV_LINES = [
  "occurred_on,description,category,amount",
  "2026-12-19,Weekly vegetables,groceries,-1486.00",
  "2026-12-18,Dinner with friends,dining,-2340.00",
  "2026-12-01,Salary for December,salary,92000.00",
];
