const LOCALE = "en-IN";
const CURRENCY = "INR";
const MINUS_SIGN = "\u2212";

const currencyFormatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const wholeCurrencyFormatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 0,
});

const compactCurrencyFormatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  notation: "compact",
  maximumFractionDigits: 1,
});

const shortDateFormatter = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", year: "numeric" });
const dayMonthFormatter = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short" });
const monthYearFormatter = new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric" });
const longDateFormatter = new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long" });

function withSign(formattedAbsolute, isNegative) {
  return isNegative ? `${MINUS_SIGN}${formattedAbsolute}` : formattedAbsolute;
}

export function formatCurrency(amount, { whole = false } = {}) {
  const value = Number(amount) || 0;
  const formatter = whole ? wholeCurrencyFormatter : currencyFormatter;
  return withSign(formatter.format(Math.abs(value)), value < 0);
}

export function formatCompactCurrency(amount) {
  const value = Number(amount) || 0;
  return withSign(compactCurrencyFormatter.format(Math.abs(value)), value < 0);
}

export function formatTransactionAmount(amount, transactionType) {
  const formatted = currencyFormatter.format(Math.abs(Number(amount) || 0));
  return transactionType === "income" ? `+${formatted}` : `${MINUS_SIGN}${formatted}`;
}

export function formatPercent(value, { signed = false, digits = 0 } = {}) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "–";
  const number = Number(value);
  const formatted = `${Math.abs(number).toFixed(digits)}%`;
  if (!signed) return withSign(formatted, number < 0);
  if (number > 0) return `+${formatted}`;
  return withSign(formatted, number < 0);
}

export function parseIsoDate(isoDate) {
  if (!isoDate) return null;
  const [year, month, day] = isoDate.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayIsoDate() {
  return toIsoDate(new Date());
}

export function currentMonthKey() {
  return todayIsoDate().slice(0, 7);
}

export function shiftMonthKey(monthKey, offset) {
  const [year, month] = monthKey.split("-").map(Number);
  const shifted = new Date(year, month - 1 + offset, 1);
  return toIsoDate(shifted).slice(0, 7);
}

export function formatDate(isoDate) {
  const date = parseIsoDate(isoDate);
  return date ? shortDateFormatter.format(date) : "–";
}

export function formatDayMonth(isoDate) {
  const date = parseIsoDate(isoDate);
  return date ? dayMonthFormatter.format(date) : "–";
}

export function formatMonthKey(monthKey) {
  return monthYearFormatter.format(parseIsoDate(`${monthKey}-01`));
}

export function formatLongToday() {
  return longDateFormatter.format(new Date());
}

export function describeDueDate(daysUntilDue) {
  if (daysUntilDue === null || daysUntilDue === undefined) return "";
  if (daysUntilDue === 0) return "Due today";
  if (daysUntilDue === 1) return "Due tomorrow";
  if (daysUntilDue > 1) return `Due in ${daysUntilDue} days`;
  const daysLate = Math.abs(daysUntilDue);
  return daysLate === 1 ? "1 day overdue" : `${daysLate} days overdue`;
}

export function greetingForNow() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function initialsFor(name) {
  return name
    .split(/[._\s]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function displayNameFor(username) {
  const firstPart = username.split(/[._]/)[0] || username;
  return firstPart.charAt(0).toUpperCase() + firstPart.slice(1);
}
