const CATEGORY_COLOR_TOKENS = {
  salary: "var(--color-chart-1)",
  freelance: "var(--color-chart-2)",
  investments: "var(--color-chart-4)",
  refunds: "var(--color-chart-5)",
  gifts: "var(--color-chart-3)",
  other_income: "var(--color-chart-6)",
  housing: "var(--color-chart-2)",
  groceries: "var(--color-chart-1)",
  dining: "var(--color-chart-3)",
  transport: "var(--color-chart-4)",
  shopping: "var(--color-chart-5)",
  utilities: "var(--color-chart-2)",
  health: "var(--color-chart-3)",
  entertainment: "var(--color-chart-4)",
  education: "var(--color-chart-5)",
  travel: "var(--color-chart-1)",
  subscriptions: "var(--color-chart-4)",
  insurance: "var(--color-chart-2)",
  savings: "var(--color-chart-1)",
  other_expense: "var(--color-chart-6)",
};

export const NEUTRAL_CATEGORY_COLOR = "var(--color-chart-6)";

export function categoryColor(category) {
  return CATEGORY_COLOR_TOKENS[category] ?? NEUTRAL_CATEGORY_COLOR;
}
