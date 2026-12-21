import { CircleAlert, CircleCheck, Gauge, PiggyBank } from "lucide-react";
import { useState } from "react";
import { createGoal, updateGoal } from "../../api/goals.js";
import { BUDGET_CATEGORIES, GOAL_TYPES, categoryLabel } from "../../constants/finance.js";
import useForm from "../../hooks/useForm.js";
import FormField from "../FormField.jsx";
import Modal from "../Modal.jsx";

const GOAL_TYPE_ICONS = { savings: PiggyBank, budget: Gauge };
const MONEY_PATTERN = /^\d+(\.\d{1,2})?$/;
const NAME_LIMIT = 60;
const DESCRIPTION_LIMIT = 160;

function validateGoal(values) {
  const errors = {};
  const name = values.name.trim();
  const targetAmount = values.target_amount.trim();

  if (!name) errors.name = "Give this goal a name";
  else if (name.length > NAME_LIMIT) errors.name = `Keep the name under ${NAME_LIMIT} characters`;

  if (!targetAmount) errors.target_amount = "Enter a target amount";
  else if (!MONEY_PATTERN.test(targetAmount)) errors.target_amount = "Use numbers only, with up to 2 decimals";
  else if (Number(targetAmount) <= 0) errors.target_amount = "Target must be more than zero";

  if (values.goal_type === "budget" && !values.category) errors.category = "Choose a spending category";
  if (values.description.trim().length > DESCRIPTION_LIMIT) {
    errors.description = `Keep the description under ${DESCRIPTION_LIMIT} characters`;
  }

  return errors;
}

function initialValuesFor(goal, initialGoalType) {
  return {
    goal_type: goal?.goal_type ?? initialGoalType,
    name: goal?.name ?? "",
    target_amount: goal ? String(goal.target_amount) : "",
    category: goal?.category ?? "",
    deadline: goal?.deadline ?? "",
    description: goal?.description ?? "",
  };
}

function buildPayload(values, isEditing) {
  const isSavings = values.goal_type === "savings";
  const payload = {
    name: values.name.trim(),
    description: values.description.trim() || null,
    target_amount: Number(values.target_amount),
  };
  if (isSavings) payload.deadline = values.deadline || null;
  if (isEditing) return payload;

  payload.goal_type = values.goal_type;
  if (!isSavings) payload.category = values.category;
  return payload;
}

function GoalTypePicker({ selectedType, onChange }) {
  return (
    <fieldset className="goals-type-picker">
      <legend className="form-field__label">What are you setting up?</legend>
      <div className="goals-type-picker__options">
        {GOAL_TYPES.map((goalType) => {
          const Icon = GOAL_TYPE_ICONS[goalType.value];
          return (
            <label key={goalType.value} className="goals-type-picker__option">
              <input
                type="radio"
                name="goal_type"
                value={goalType.value}
                checked={selectedType === goalType.value}
                onChange={onChange}
                className="goals-type-picker__input"
              />
              <span className="goals-type-picker__icon" aria-hidden="true">
                <Icon />
              </span>
              <CircleCheck className="goals-type-picker__check" aria-hidden="true" />
              <span className="goals-type-picker__label">{goalType.label}</span>
              <span className="goals-type-picker__description">{goalType.description}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function GoalForm({ goal, initialGoalType, budgetCategoriesInUse, onSaved, onCancel }) {
  const isEditing = Boolean(goal);
  const form = useForm(initialValuesFor(goal, initialGoalType), validateGoal);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSavings = form.values.goal_type === "savings";

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    if (!form.validateAllFields(event.currentTarget)) return;

    setIsSubmitting(true);
    const payload = buildPayload(form.values, isEditing);
    try {
      const savedGoal = isEditing ? await updateGoal(goal.id, payload) : await createGoal(payload);
      onSaved(savedGoal, isEditing);
    } catch (error) {
      if (error.status === 409) {
        form.setServerErrors({ category: error.message });
      } else {
        form.setServerErrors(error.fieldErrors ?? {});
        setFormError(error.message);
      }
      setIsSubmitting(false);
    }
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="form-alert" role="alert">
          <CircleAlert aria-hidden="true" />
          {formError}
        </p>
      )}

      {!isEditing && <GoalTypePicker selectedType={form.values.goal_type} onChange={form.handleChange} />}

      <div className="form-grid">
        <FormField
          label="Name"
          name="name"
          className="form-grid__full"
          value={form.values.name}
          error={form.errors.name}
          placeholder={isSavings ? "Emergency fund" : "Eating out"}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          maxLength={NAME_LIMIT}
          autoComplete="off"
        />
        <FormField
          label={isSavings ? "Target amount" : "Monthly limit"}
          name="target_amount"
          prefix="₹"
          inputMode="decimal"
          value={form.values.target_amount}
          error={form.errors.target_amount}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          autoComplete="off"
        />

        {isSavings && (
          <FormField
            label="Deadline"
            name="deadline"
            type="date"
            isOptional
            value={form.values.deadline}
            error={form.errors.deadline}
            hint="We will work out how much to set aside each month."
            onChange={form.handleChange}
            onBlur={form.handleBlur}
          />
        )}

        {!isSavings && !isEditing && (
          <FormField
            as="select"
            label="Category"
            name="category"
            value={form.values.category}
            error={form.errors.category}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
          >
            <option value="">Choose a category</option>
            {BUDGET_CATEGORIES.map((category) => {
              const hasBudget = budgetCategoriesInUse.includes(category.value);
              return (
                <option key={category.value} value={category.value} disabled={hasBudget}>
                  {hasBudget ? `${category.label} (already budgeted)` : category.label}
                </option>
              );
            })}
          </FormField>
        )}

        {!isSavings && isEditing && (
          <FormField label="Category" name="category" value={categoryLabel(goal.category)} disabled readOnly />
        )}

        <FormField
          as="textarea"
          label="Description"
          name="description"
          className="form-grid__full"
          isOptional
          value={form.values.description}
          error={form.errors.description}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
          maxLength={DESCRIPTION_LIMIT}
          rows={2}
        />
      </div>

      <div className="form-actions">
        <button type="button" className="button button--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button button--primary" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Create goal"}
        </button>
      </div>
    </form>
  );
}

export default function GoalFormModal({ isOpen, goal, initialGoalType = "savings", budgetCategoriesInUse, onSaved, onClose }) {
  const isEditing = Boolean(goal);
  const title = isEditing ? `Edit ${goal.goal_type === "budget" ? "budget" : "goal"}` : "New goal";
  const description = isEditing
    ? goal.name
    : "Save toward something specific, or cap what you spend in a category each month.";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} description={description}>
      <GoalForm
        goal={goal}
        initialGoalType={initialGoalType}
        budgetCategoriesInUse={budgetCategoriesInUse}
        onSaved={onSaved}
        onCancel={onClose}
      />
    </Modal>
  );
}
