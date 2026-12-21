import { Gauge, PiggyBank, Plus } from "lucide-react";
import { useState } from "react";
import { deleteGoal, fetchGoals } from "../api/goals.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { EmptyState, LoadError, PageHeader, Skeleton } from "../components/Feedback.jsx";
import BudgetRow from "../components/goals/BudgetRow.jsx";
import GoalFormModal from "../components/goals/GoalFormModal.jsx";
import SavingsGoalTile from "../components/goals/SavingsGoalTile.jsx";
import { useToast } from "../context/ToastContext.jsx";
import useResource from "../hooks/useResource.js";
import { currentMonthKey, formatCurrency, formatMonthKey } from "../utils/format.js";
import "../styles/pages/goals.css";

const PLACEHOLDER_COUNT = 3;

function sumOf(goals, fieldName) {
  return goals.reduce((total, goal) => total + Number(goal[fieldName] || 0), 0);
}

function SectionHeader({ id, title, description, summary }) {
  return (
    <header className="goals-section__header">
      <div>
        <h2 id={id} className="goals-section__title">
          {title}
        </h2>
        <p className="goals-section__description">{description}</p>
      </div>
      {summary && <p className="goals-section__summary">{summary}</p>}
    </header>
  );
}

function SavingsTilesPlaceholder() {
  return (
    <div className="goals-savings-grid" aria-hidden="true">
      {Array.from({ length: PLACEHOLDER_COUNT }, (_, position) => (
        <div key={position} className="card goals-tile">
          <div className="goals-tile__header">
            <Skeleton width={104} height={104} radius="50%" />
            <Skeleton width={64} height={28} />
          </div>
          <Skeleton width="55%" height={18} />
          <Skeleton width="70%" height={32} />
          <div className="goals-tile__facts">
            <Skeleton height={44} />
            <Skeleton height={44} />
          </div>
        </div>
      ))}
    </div>
  );
}

function BudgetRowsPlaceholder() {
  return (
    <ul className="card goals-budget-list" aria-hidden="true">
      {Array.from({ length: PLACEHOLDER_COUNT }, (_, position) => (
        <li key={position} className="goals-budget-row">
          <div className="goals-budget-row__identity">
            <Skeleton width={32} height={32} radius={10} />
            <Skeleton width={120} height={16} />
          </div>
          <div className="goals-budget-row__usage">
            <Skeleton width="60%" height={16} />
            <Skeleton height={10} radius={4} />
          </div>
          <div className="goals-budget-row__signals">
            <Skeleton width={80} height={22} radius={999} />
            <Skeleton width={110} height={14} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function SavingsSection({ goals, isLoading, onCreate, onEdit, onDelete }) {
  const summary =
    goals.length > 0
      ? `${formatCurrency(sumOf(goals, "current_amount"), { whole: true })} saved of ${formatCurrency(
          sumOf(goals, "target_amount"),
          { whole: true },
        )}`
      : null;

  return (
    <section className="goals-section" aria-labelledby="savings-goals-title">
      <SectionHeader
        id="savings-goals-title"
        title="Savings goals"
        description="Progress comes from transactions you link to a goal when adding them."
        summary={summary}
      />
      {isLoading && <SavingsTilesPlaceholder />}
      {!isLoading && goals.length === 0 && (
        <div className="card">
          <EmptyState
            icon={PiggyBank}
            title="No savings goals yet"
            message="Pick something to save for, like a trip or an emergency fund, and watch it fill up."
            action={
              <button type="button" className="button button--secondary" onClick={onCreate}>
                <Plus aria-hidden="true" />
                New savings goal
              </button>
            }
          />
        </div>
      )}
      {!isLoading && goals.length > 0 && (
        <div className="goals-savings-grid stagger">
          {goals.map((goal, index) => (
            <SavingsGoalTile key={goal.id} goal={goal} index={index} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      )}
    </section>
  );
}

function BudgetSection({ budgets, isLoading, onCreate, onEdit, onDelete }) {
  const summary =
    budgets.length > 0
      ? `${formatCurrency(sumOf(budgets, "current_amount"), { whole: true })} spent of ${formatCurrency(
          sumOf(budgets, "target_amount"),
          { whole: true },
        )}`
      : null;

  return (
    <section className="goals-section" aria-labelledby="monthly-budgets-title">
      <SectionHeader
        id="monthly-budgets-title"
        title="Monthly budgets"
        description={`Spending in ${formatMonthKey(currentMonthKey())}, compared with last month.`}
        summary={summary}
      />
      {isLoading && <BudgetRowsPlaceholder />}
      {!isLoading && budgets.length === 0 && (
        <div className="card">
          <EmptyState
            icon={Gauge}
            title="No budgets yet"
            message="Set a monthly limit for a category and we will tell you when you get close."
            action={
              <button type="button" className="button button--secondary" onClick={onCreate}>
                <Plus aria-hidden="true" />
                New budget
              </button>
            }
          />
        </div>
      )}
      {!isLoading && budgets.length > 0 && (
        <ul className="card goals-budget-list">
          {budgets.map((goal) => (
            <BudgetRow key={goal.id} goal={goal} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </section>
  );
}

export default function GoalsPage() {
  const showToast = useToast();
  const { data: goals, error, isLoading, reload, setData: setGoals } = useResource(fetchGoals);
  const [formState, setFormState] = useState({ isOpen: false, goal: null, goalType: "savings" });
  const [goalPendingDelete, setGoalPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const allGoals = goals ?? [];
  const savingsGoals = allGoals
    .filter((goal) => goal.goal_type === "savings")
    .sort((first, second) => Number(first.status === "completed") - Number(second.status === "completed"));
  const budgets = allGoals.filter((goal) => goal.goal_type === "budget");
  const budgetCategoriesInUse = budgets.map((goal) => goal.category);

  function openCreateForm(goalType) {
    setFormState({ isOpen: true, goal: null, goalType });
  }

  function openEditForm(goal) {
    setFormState({ isOpen: true, goal, goalType: goal.goal_type });
  }

  function closeForm() {
    setFormState((currentState) => ({ ...currentState, isOpen: false }));
  }

  function handleGoalSaved(savedGoal, wasEditing) {
    setGoals((currentGoals) =>
      wasEditing
        ? currentGoals.map((goal) => (goal.id === savedGoal.id ? savedGoal : goal))
        : [...currentGoals, savedGoal],
    );
    closeForm();
    showToast({ message: wasEditing ? `Saved changes to ${savedGoal.name}` : `${savedGoal.name} created` });
  }

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      await deleteGoal(goalPendingDelete.id);
      setGoals((currentGoals) => currentGoals.filter((goal) => goal.id !== goalPendingDelete.id));
      showToast({ message: `${goalPendingDelete.name} deleted` });
      setGoalPendingDelete(null);
    } catch (deleteError) {
      showToast({ message: deleteError.message, tone: "error" });
    } finally {
      setIsDeleting(false);
    }
  }

  const deleteMessage =
    goalPendingDelete?.goal_type === "savings"
      ? "Transactions linked to this goal stay in your history, they just will not count toward it."
      : "Your transactions stay as they are. Only the monthly limit is removed.";

  const sectionProps = { isLoading, onEdit: openEditForm, onDelete: setGoalPendingDelete };

  return (
    <div className="page">
      <PageHeader
        title="Goals"
        description="Save toward what matters and keep monthly spending in check."
        actions={
          <button type="button" className="button button--primary" onClick={() => openCreateForm("savings")}>
            <Plus aria-hidden="true" />
            New goal
          </button>
        }
      />

      {error ? (
        <LoadError error={error} onRetry={reload} />
      ) : (
        <>
          <SavingsSection goals={savingsGoals} onCreate={() => openCreateForm("savings")} {...sectionProps} />
          <BudgetSection budgets={budgets} onCreate={() => openCreateForm("budget")} {...sectionProps} />
        </>
      )}

      <GoalFormModal
        isOpen={formState.isOpen}
        goal={formState.goal}
        initialGoalType={formState.goalType}
        budgetCategoriesInUse={budgetCategoriesInUse}
        onSaved={handleGoalSaved}
        onClose={closeForm}
      />

      <ConfirmDialog
        isOpen={Boolean(goalPendingDelete)}
        title={`Delete ${goalPendingDelete?.name ?? "goal"}?`}
        message={deleteMessage}
        confirmLabel="Delete goal"
        isConfirming={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setGoalPendingDelete(null)}
      />
    </div>
  );
}
