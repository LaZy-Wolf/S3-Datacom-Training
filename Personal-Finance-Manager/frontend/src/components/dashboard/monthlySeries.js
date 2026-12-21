import { formatCurrency } from "../../utils/format.js";

export function netForMonth(month) {
  return Number(month.income) - Number(month.expense);
}

export function balanceHistory(months, currentBalance) {
  let runningBalance = Number(currentBalance) || 0;
  const history = [];

  for (let index = months.length - 1; index >= 0; index -= 1) {
    history.unshift(runningBalance);
    runningBalance -= netForMonth(months[index]);
  }

  return history;
}

export function totalNet(months) {
  return months.reduce((total, month) => total + netForMonth(month), 0);
}

export function recentValues(months, fieldName, count) {
  return months.slice(-count).map((month) => Number(month[fieldName]));
}

export function formatSignedWhole(amount) {
  const formatted = formatCurrency(amount, { whole: true });
  return Number(amount) > 0 ? `+${formatted}` : formatted;
}

export function formatWhole(amount) {
  return formatCurrency(amount, { whole: true });
}
