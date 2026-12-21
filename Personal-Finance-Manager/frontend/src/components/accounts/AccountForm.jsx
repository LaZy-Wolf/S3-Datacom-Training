import { CircleAlert, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { createAccount, updateAccount } from "../../api/accounts.js";
import { ACCOUNT_TYPES } from "../../constants/finance.js";
import useForm from "../../hooks/useForm.js";
import FormField from "../FormField.jsx";
import AccountCard from "./AccountCard.jsx";
import AccountColorPicker from "./AccountColorPicker.jsx";
import { normalizeAmountInput, parseOpeningBalance, validateAccount } from "./accountValidation.js";

function initialValuesFor(account) {
  if (account) {
    return {
      name: account.name,
      account_type: account.account_type,
      institution: account.institution ?? "",
      last_four: account.last_four ?? "",
      color: account.color,
    };
  }

  return {
    name: "",
    account_type: "savings",
    institution: "",
    last_four: "",
    opening_balance: "",
    color: "graphite",
  };
}

function buildPreviewAccount(values, account) {
  return {
    name: values.name.trim() || "Account name",
    account_type: values.account_type,
    institution: values.institution.trim(),
    last_four: values.last_four.length === 4 ? values.last_four : "",
    balance: account ? account.balance : parseOpeningBalance(values.opening_balance),
    color: values.color,
  };
}

function buildRequestBody(values, isEditing) {
  const sharedFields = {
    name: values.name.trim(),
    institution: values.institution.trim() || null,
    last_four: values.last_four || null,
    color: values.color,
  };

  if (isEditing) return sharedFields;

  return {
    ...sharedFields,
    account_type: values.account_type,
    opening_balance: normalizeAmountInput(values.opening_balance) || "0",
  };
}

export default function AccountForm({ account, onSaved, onCancel }) {
  const isEditing = Boolean(account);
  const form = useForm(initialValuesFor(account), validateAccount);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleLastFourChange(event) {
    const digitsOnly = event.target.value.replace(/\D/g, "").slice(0, 4);
    form.handleChange({ target: { name: "last_four", value: digitsOnly } });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    if (!form.validateAllFields(event.currentTarget)) return;

    setIsSubmitting(true);
    const requestBody = buildRequestBody(form.values, isEditing);
    try {
      const savedAccount = isEditing
        ? await updateAccount(account.id, requestBody)
        : await createAccount(requestBody);
      onSaved(savedAccount);
    } catch (error) {
      form.setServerErrors(error.fieldErrors ?? {});
      if (Object.keys(error.fieldErrors ?? {}).length === 0) setFormError(error.message);
      setIsSubmitting(false);
    }
  }

  const fieldProps = (name) => ({
    name,
    value: form.values[name],
    error: form.errors[name],
    onChange: form.handleChange,
    onBlur: form.handleBlur,
  });

  return (
    <form className="account-form" onSubmit={handleSubmit} noValidate>
      <div className="account-form__preview">
        <AccountCard account={buildPreviewAccount(form.values, account)} isPreview />
      </div>

      {formError && (
        <p className="form-alert" role="alert">
          <CircleAlert aria-hidden="true" />
          {formError}
        </p>
      )}

      <div className="form-grid">
        <FormField
          label="Account name"
          placeholder="HDFC Savings"
          autoComplete="off"
          maxLength={60}
          className="form-grid__full"
          {...fieldProps("name")}
        />
        <FormField
          label="Account type"
          as="select"
          disabled={isEditing}
          hint={isEditing ? "The type is fixed once an account is created." : undefined}
          {...fieldProps("account_type")}
        >
          {ACCOUNT_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </FormField>
        <FormField
          label="Institution"
          placeholder="HDFC Bank"
          autoComplete="off"
          maxLength={60}
          isOptional
          {...fieldProps("institution")}
        />
        <FormField
          label="Last four digits"
          placeholder="1234"
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          isOptional
          {...fieldProps("last_four")}
          onChange={handleLastFourChange}
        />
        {!isEditing && (
          <FormField
            label="Opening balance"
            prefix="₹"
            inputMode="decimal"
            placeholder="0.00"
            autoComplete="off"
            hint="For a credit card, enter what you owe as a negative amount."
            isOptional
            {...fieldProps("opening_balance")}
          />
        )}
        <div className="form-grid__full">
          <AccountColorPicker value={form.values.color} onChange={form.handleChange} error={form.errors.color} />
        </div>
      </div>

      <p className="account-form__privacy">
        <LockKeyhole aria-hidden="true" />
        Kosh only stores the last four digits. Never enter a full card number or CVV.
      </p>

      <div className="form-actions">
        <button type="button" className="button button--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button button--primary" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Add account"}
        </button>
      </div>
    </form>
  );
}
