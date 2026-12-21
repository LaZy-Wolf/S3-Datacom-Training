import { CircleAlert } from "lucide-react";
import { useState } from "react";
import { createTransaction } from "../../api/transactions.js";
import { useToast } from "../../context/ToastContext.jsx";
import { CATEGORIES_BY_TYPE, PAYMENT_METHODS } from "../../constants/finance.js";
import useForm from "../../hooks/useForm.js";
import { formatCurrency, todayIsoDate } from "../../utils/format.js";
import FormField from "../FormField.jsx";
import Modal from "../Modal.jsx";
import { normalizeAmount, validateTransaction } from "./transactionValidation.js";
import "../../styles/pages/transactions.css";

const TRANSACTION_TYPE_OPTIONS = [
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
];

function buildInitialValues(accounts) {
  return {
    transaction_type: "expense",
    amount: "",
    description: "",
    category: "",
    account_id: accounts.length === 1 ? String(accounts[0].id) : "",
    payment_method: "upi",
    occurred_on: todayIsoDate(),
    goal_id: "",
  };
}

function toTransactionPayload(values) {
  return {
    transaction_type: values.transaction_type,
    amount: Number(normalizeAmount(values.amount)),
    description: values.description.trim(),
    category: values.category,
    account_id: Number(values.account_id),
    payment_method: values.payment_method,
    occurred_on: values.occurred_on,
    goal_id: values.goal_id ? Number(values.goal_id) : null,
  };
}

function TransactionTypeSwitch({ value, onChange }) {
  return (
    <div className="segmented transaction-form__type" role="group" aria-label="Transaction type">
      {TRANSACTION_TYPE_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className="segmented__option"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function TransactionForm({ accounts, goals, onCancel, onCreated }) {
  const showToast = useToast();
  const form = useForm(buildInitialValues(accounts), validateTransaction);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { values, errors, handleChange, handleBlur } = form;
  const categories = CATEGORIES_BY_TYPE[values.transaction_type];
  const savingsGoals = goals.filter((goal) => goal.goal_type === "savings");

  function setFieldValue(name, value) {
    handleChange({ target: { name, value } });
  }

  function handleTypeChange(transactionType) {
    setFieldValue("transaction_type", transactionType);
    const categoryStillFits = CATEGORIES_BY_TYPE[transactionType].some((category) => category.value === values.category);
    if (!categoryStillFits) setFieldValue("category", "");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    if (!form.validateAllFields(event.currentTarget)) return;

    setIsSubmitting(true);
    try {
      const createdTransaction = await createTransaction(toTransactionPayload(values));
      showToast({ message: "Transaction added" });
      onCreated?.(createdTransaction);
      onCancel();
    } catch (error) {
      form.setServerErrors(error.fieldErrors ?? {});
      setFormError(error.message);
      setIsSubmitting(false);
    }
  }

  return (
    <form className={`form-stack transaction-form transaction-form--${values.transaction_type}`} onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="form-alert" role="alert">
          <CircleAlert aria-hidden="true" />
          {formError}
        </p>
      )}

      <TransactionTypeSwitch value={values.transaction_type} onChange={handleTypeChange} />

      <FormField
        label="Amount"
        name="amount"
        prefix="₹"
        inputMode="decimal"
        placeholder="0.00"
        autoComplete="off"
        className="transaction-form__amount"
        value={values.amount}
        error={errors.amount}
        onChange={handleChange}
        onBlur={handleBlur}
        autoFocus
      />

      <FormField
        label="Description"
        name="description"
        placeholder={values.transaction_type === "income" ? "December salary" : "Weekly groceries"}
        maxLength={120}
        value={values.description}
        error={errors.description}
        onChange={handleChange}
        onBlur={handleBlur}
      />

      <div className="form-grid">
        <FormField
          as="select"
          label="Category"
          name="category"
          value={values.category}
          error={errors.category}
          onChange={handleChange}
          onBlur={handleBlur}
        >
          <option value="">Choose a category</option>
          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </FormField>

        <FormField
          as="select"
          label="Account"
          name="account_id"
          value={values.account_id}
          error={errors.account_id}
          onChange={handleChange}
          onBlur={handleBlur}
        >
          <option value="">Choose an account</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name} ({formatCurrency(account.balance)})
            </option>
          ))}
        </FormField>

        <FormField
          as="select"
          label="Payment method"
          name="payment_method"
          value={values.payment_method}
          error={errors.payment_method}
          onChange={handleChange}
          onBlur={handleBlur}
        >
          {PAYMENT_METHODS.map((method) => (
            <option key={method.value} value={method.value}>
              {method.label}
            </option>
          ))}
        </FormField>

        <FormField
          type="date"
          label="Date"
          name="occurred_on"
          value={values.occurred_on}
          error={errors.occurred_on}
          onChange={handleChange}
          onBlur={handleBlur}
        />

        {savingsGoals.length > 0 && (
          <FormField
            as="select"
            label="Savings goal"
            name="goal_id"
            isOptional
            hint="Linked amounts count toward the goal's progress."
            className="form-grid__full"
            value={values.goal_id}
            error={errors.goal_id}
            onChange={handleChange}
            onBlur={handleBlur}
          >
            <option value="">Not linked to a goal</option>
            {savingsGoals.map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.name}
              </option>
            ))}
          </FormField>
        )}
      </div>

      <div className="form-actions">
        <button type="button" className="button button--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button button--primary" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? "Saving…" : "Add transaction"}
        </button>
      </div>
    </form>
  );
}

export default function TransactionFormModal({ isOpen, onClose, onCreated, accounts = [], goals = [] }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add transaction"
      description="Record money that came in or went out of an account."
    >
      <TransactionForm accounts={accounts} goals={goals} onCancel={onClose} onCreated={onCreated} />
    </Modal>
  );
}
