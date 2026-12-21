import {
  Banknote,
  Briefcase,
  Car,
  CircleDashed,
  CirclePlus,
  Clapperboard,
  CreditCard,
  Gift,
  GraduationCap,
  HeartPulse,
  House,
  Landmark,
  Laptop,
  PiggyBank,
  Plane,
  Repeat,
  ShieldCheck,
  ShoppingBag,
  ShoppingBasket,
  Smartphone,
  TrendingUp,
  Undo2,
  UtensilsCrossed,
  WalletCards,
  Zap,
} from "lucide-react";

export const INCOME_CATEGORIES = [
  { value: "salary", label: "Salary", icon: Briefcase },
  { value: "freelance", label: "Freelance", icon: Laptop },
  { value: "investments", label: "Investments", icon: TrendingUp },
  { value: "refunds", label: "Refunds", icon: Undo2 },
  { value: "gifts", label: "Gifts", icon: Gift },
  { value: "other_income", label: "Other income", icon: CirclePlus },
];

export const EXPENSE_CATEGORIES = [
  { value: "housing", label: "Housing", icon: House },
  { value: "groceries", label: "Groceries", icon: ShoppingBasket },
  { value: "dining", label: "Dining out", icon: UtensilsCrossed },
  { value: "transport", label: "Transport", icon: Car },
  { value: "shopping", label: "Shopping", icon: ShoppingBag },
  { value: "utilities", label: "Utilities", icon: Zap },
  { value: "health", label: "Health", icon: HeartPulse },
  { value: "entertainment", label: "Entertainment", icon: Clapperboard },
  { value: "education", label: "Education", icon: GraduationCap },
  { value: "travel", label: "Travel", icon: Plane },
  { value: "subscriptions", label: "Subscriptions", icon: Repeat },
  { value: "insurance", label: "Insurance", icon: ShieldCheck },
  { value: "savings", label: "Savings transfer", icon: PiggyBank },
  { value: "other_expense", label: "Other expense", icon: CircleDashed },
];

export const SAVINGS_CATEGORY = "savings";

export const BUDGET_CATEGORIES = EXPENSE_CATEGORIES.filter((category) => category.value !== SAVINGS_CATEGORY);

export const CATEGORIES_BY_TYPE = {
  income: INCOME_CATEGORIES,
  expense: EXPENSE_CATEGORIES,
};

const CATEGORY_LOOKUP = Object.fromEntries(
  [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES].map((category) => [category.value, category]),
);

export function categoryLabel(value) {
  return CATEGORY_LOOKUP[value]?.label ?? value;
}

export function categoryIcon(value) {
  return CATEGORY_LOOKUP[value]?.icon ?? CircleDashed;
}

export const ACCOUNT_TYPES = [
  { value: "savings", label: "Savings account", icon: Landmark },
  { value: "current", label: "Current account", icon: Landmark },
  { value: "credit_card", label: "Credit card", icon: CreditCard },
  { value: "cash", label: "Cash", icon: Banknote },
  { value: "wallet", label: "Digital wallet", icon: Smartphone },
];

const ACCOUNT_TYPE_LOOKUP = Object.fromEntries(ACCOUNT_TYPES.map((type) => [type.value, type]));

export function accountTypeLabel(value) {
  return ACCOUNT_TYPE_LOOKUP[value]?.label ?? value;
}

export function accountTypeIcon(value) {
  return ACCOUNT_TYPE_LOOKUP[value]?.icon ?? WalletCards;
}

export const ACCOUNT_COLORS = [
  { value: "graphite", label: "Graphite" },
  { value: "lime", label: "Lime" },
  { value: "ocean", label: "Ocean" },
  { value: "ember", label: "Ember" },
  { value: "plum", label: "Plum" },
  { value: "sand", label: "Sand" },
];

export const PAYMENT_METHODS = [
  { value: "upi", label: "UPI" },
  { value: "card", label: "Card" },
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "other", label: "Other" },
];

const PAYMENT_METHOD_LOOKUP = Object.fromEntries(PAYMENT_METHODS.map((method) => [method.value, method.label]));

export function paymentMethodLabel(value) {
  return PAYMENT_METHOD_LOOKUP[value] ?? value;
}

export const GOAL_TYPES = [
  { value: "savings", label: "Savings goal", description: "Put money aside for something specific." },
  { value: "budget", label: "Monthly budget", description: "Cap how much you spend in a category each month." },
];
