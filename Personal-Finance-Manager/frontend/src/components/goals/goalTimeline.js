import { parseIsoDate } from "../../utils/format.js";

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const AVERAGE_DAYS_PER_MONTH = 30.44;

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function daysUntil(isoDate, today = new Date()) {
  const targetDate = parseIsoDate(isoDate);
  if (!targetDate) return null;
  return Math.round((targetDate - startOfDay(today)) / MILLISECONDS_PER_DAY);
}

export function describeTimeLeft(isoDate, today = new Date()) {
  const daysLeft = daysUntil(isoDate, today);
  if (daysLeft === null) return "";
  if (daysLeft < 0) return "Deadline passed";
  if (daysLeft === 0) return "Due today";
  if (daysLeft === 1) return "1 day left";
  if (daysLeft < 45) return `${daysLeft} days left`;

  const monthsLeft = Math.round(daysLeft / AVERAGE_DAYS_PER_MONTH);
  if (monthsLeft < 24) return `${monthsLeft} months left`;
  return `About ${Math.round(monthsLeft / 12)} years left`;
}

export function monthlyAmountNeeded(remainingAmount, isoDate, today = new Date()) {
  const daysLeft = daysUntil(isoDate, today);
  if (daysLeft === null || daysLeft <= 0 || remainingAmount <= 0) return null;
  const monthsLeft = Math.max(1, Math.ceil(daysLeft / AVERAGE_DAYS_PER_MONTH));
  return remainingAmount / monthsLeft;
}
