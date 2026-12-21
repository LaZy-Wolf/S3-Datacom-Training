import { CircleAlert } from "lucide-react";
import { useState } from "react";
import { createBill, updateBill } from "../../api/bills.js";
import { EXPENSE_CATEGORIES } from "../../constants/finance.js";
import useForm from "../../hooks/useForm.js";
import FormField from "../FormField.jsx";
import Modal from "../Modal.jsx";
import { validateBill } from "./billValidation.js";

function initialValuesFor(bill) {
  return {
    name: bill?.name ?? "",
    description: bill?.description ?? "",
    category: bill?.category ?? "",
    amount: bill ? String(bill.amount) : "",
    due_date: bill?.due_date ?? "",
  };
}

function toRequestBody(values) {
  return {
    name: values.name.trim(),
    description: values.description.trim() || null,
    category: values.category,
    amount: Number(values.amount),
    due_date: values.due_date,
  };
}

function BillForm({ bill, onCancel, onSaved }) {
  const isEditing = Boolean(bill);
  const form = useForm(initialValuesFor(bill), validateBill);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    if (!form.validateAllFields(event.currentTarget)) return;

    setIsSubmitting(true);
    try {
      const requestBody = toRequestBody(form.values);
      const savedBill = isEditing ? await updateBill(bill.id, requestBody) : await createBill(requestBody);
      onSaved(savedBill, isEditing);
    } catch (error) {
      form.setServerErrors(error.fieldErrors ?? {});
      setFormError(error.message);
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
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="form-alert" role="alert">
          <CircleAlert aria-hidden="true" />
          {formError}
        </p>
      )}

      <div className="form-grid">
        <FormField
          label="Bill name"
          className="form-grid__full"
          placeholder="Electricity"
          maxLength={60}
          autoComplete="off"
          {...fieldProps("name")}
        />
        <FormField
          label="Description"
          as="textarea"
          className="form-grid__full"
          placeholder="Consumer number, plan or anything you want to remember"
          maxLength={160}
          rows={2}
          isOptional
          {...fieldProps("description")}
        />
        <FormField label="Category" as="select" {...fieldProps("category")}>
          <option value="" disabled>
            Choose a category
          </option>
          {EXPENSE_CATEGORIES.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </FormField>
        <FormField label="Amount" prefix="₹" inputMode="decimal" placeholder="0.00" {...fieldProps("amount")} />
        <FormField label="Due date" type="date" {...fieldProps("due_date")} />
      </div>

      <div className="form-actions">
        <button type="button" className="button button--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button button--primary" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Add bill"}
        </button>
      </div>
    </form>
  );
}

export default function BillFormModal({ isOpen, bill, onClose, onSaved }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={bill ? "Edit bill" : "Add a bill"}
      description={bill ? undefined : "Track a payment that is coming up so it never slips."}
    >
      <BillForm key={bill?.id ?? "new"} bill={bill} onCancel={onClose} onSaved={onSaved} />
    </Modal>
  );
}
