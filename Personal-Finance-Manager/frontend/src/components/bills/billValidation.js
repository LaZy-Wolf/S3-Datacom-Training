import { todayIsoDate } from "../../utils/format.js";

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;
const LARGEST_AMOUNT = 9999999999.99;

function validateAmount(amount) {
  const trimmedAmount = amount.trim();
  if (!trimmedAmount) return "Enter the bill amount";
  if (!AMOUNT_PATTERN.test(trimmedAmount)) return "Use a number with up to 2 decimal places";
  const value = Number(trimmedAmount);
  if (value <= 0) return "Amount must be more than zero";
  if (value > LARGEST_AMOUNT) return "Amount is too large";
  return undefined;
}

export function validateBill({ name, description, category, amount, due_date }) {
  const errors = {};
  const trimmedName = name.trim();

  if (!trimmedName) errors.name = "Give the bill a name";
  else if (trimmedName.length > 60) errors.name = "Keep the name under 60 characters";

  if (description.trim().length > 160) errors.description = "Keep the description under 160 characters";
  if (!category) errors.category = "Choose a category";

  const amountError = validateAmount(amount);
  if (amountError) errors.amount = amountError;

  if (!due_date) errors.due_date = "Choose the due date";
  return errors;
}

export function validatePayment({ account_id, paid_on }) {
  const errors = {};
  if (!account_id) errors.account_id = "Choose the account you paid from";
  if (!paid_on) errors.paid_on = "Choose the date you paid";
  else if (paid_on > todayIsoDate()) errors.paid_on = "Payment date cannot be in the future";
  return errors;
}
