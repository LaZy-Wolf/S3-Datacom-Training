import { apiRequest } from "./client.js";

export function fetchSummary() {
  return apiRequest("/insights/summary");
}

export function fetchMonthlyFlow(months = 12) {
  return apiRequest("/insights/monthly", { query: { months } });
}

export function fetchCategoryBreakdown(month) {
  return apiRequest("/insights/categories", { query: { month } });
}
