import { ACCOUNT_COLORS, ACCOUNT_TYPES } from "../../constants/finance.js";

const TEXT_LIMIT = 60;
const LAST_FOUR_PATTERN = /^\d{4}$/;
const AMOUNT_PATTERN = /^-?\d{1,10}(\.\d{1,2})?$/;

const ACCOUNT_TYPE_VALUES = ACCOUNT_TYPES.map((type) => type.value);
const ACCOUNT_COLOR_VALUES = ACCOUNT_COLORS.map((color) => color.value);

export function normalizeAmountInput(value) {
  return String(value ?? "").replace(/[,\s]/g, "");
}

export function parseOpeningBalance(value) {
  const normalized = normalizeAmountInput(value);
  return AMOUNT_PATTERN.test(normalized) ? Number(normalized) : 0;
}

export function validateAccount(values) {
  const errors = {};
  const trimmedName = values.name.trim();

  if (!trimmedName) {
    errors.name = "Give this account a name";
  } else if (trimmedName.length > TEXT_LIMIT) {
    errors.name = `Keep the name under ${TEXT_LIMIT} characters`;
  }

  if (!ACCOUNT_TYPE_VALUES.includes(values.account_type)) {
    errors.account_type = "Choose an account type";
  }

  if (values.institution.trim().length > TEXT_LIMIT) {
    errors.institution = `Keep the institution under ${TEXT_LIMIT} characters`;
  }

  if (values.last_four && !LAST_FOUR_PATTERN.test(values.last_four)) {
    errors.last_four = "Enter exactly 4 digits";
  }

  if ("opening_balance" in values) {
    const normalizedBalance = normalizeAmountInput(values.opening_balance);
    if (normalizedBalance && !AMOUNT_PATTERN.test(normalizedBalance)) {
      errors.opening_balance = "Enter an amount like 25000 or 1250.50";
    }
  }

  if (!ACCOUNT_COLOR_VALUES.includes(values.color)) {
    errors.color = "Pick a card color";
  }

  return errors;
}
