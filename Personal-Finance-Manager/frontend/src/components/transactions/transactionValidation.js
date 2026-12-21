const AMOUNT_PATTERN = /^\d{1,10}(\.\d{1,2})?$/;
const DESCRIPTION_LIMIT = 120;

export function normalizeAmount(rawAmount) {
  return rawAmount.replace(/,/g, "").trim();
}

export function validateTransaction(values) {
  const errors = {};
  const amount = normalizeAmount(values.amount);
  const description = values.description.trim();

  if (!amount) {
    errors.amount = "Enter an amount";
  } else if (!AMOUNT_PATTERN.test(amount)) {
    errors.amount = "Use a number with up to 2 decimal places";
  } else if (Number(amount) <= 0) {
    errors.amount = "Amount must be more than zero";
  }

  if (!description) {
    errors.description = "Describe what this was for";
  } else if (description.length > DESCRIPTION_LIMIT) {
    errors.description = `Keep it under ${DESCRIPTION_LIMIT} characters`;
  }

  if (!values.category) errors.category = "Choose a category";
  if (!values.account_id) errors.account_id = "Choose an account";
  if (!values.payment_method) errors.payment_method = "Choose how you paid";
  if (!values.occurred_on) errors.occurred_on = "Pick a date";

  return errors;
}
