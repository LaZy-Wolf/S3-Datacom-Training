import { Target } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState, Skeleton } from "../Feedback.jsx";
import { ProgressRing } from "../Visuals.jsx";
import { formatCurrency, formatPercent } from "../../utils/format.js";
import DashboardPanel, { ResourceContent } from "./DashboardPanel.jsx";

const VISIBLE_GOAL_COUNT = 4;
const RING_SIZE = 64;

const GOAL_STATUS = {
  in_progress: { label: "Saving", badgeClassName: "badge", tone: "var(--color-chart-2)" },
  completed: { label: "Reached", badgeClassName: "badge badge--accent", tone: "var(--color-accent)" },
  on_track: { label: "On track", badgeClassName: "badge badge--income", tone: "var(--color-income)" },
  near_limit: { label: "Near limit", badgeClassName: "badge badge--warning", tone: "var(--color-warning)" },
  over_budget: { label: "Over budget", badgeClassName: "badge badge--expense", tone: "var(--color-expense)" },
};

function describeProgress(goal) {
  const current = formatCurrency(goal.current_amount, { whole: true });
  const target = formatCurrency(goal.target_amount, { whole: true });
  return goal.goal_type === "budget" ? `${current} of ${target} spent` : `${current} of ${target} saved`;
}

function GoalTile({ goal }) {
  const status = GOAL_STATUS[goal.status] ?? GOAL_STATUS.in_progress;

  return (
    <li className={`dashboard-goal dashboard-goal--${goal.status}`}>
      <ProgressRing
        percent={goal.progress_percent}
        size={RING_SIZE}
        strokeWidth={6}
        tone={status.tone}
        label={`${goal.name}: ${formatPercent(goal.progress_percent)}`}
      >
        <span className="dashboard-goal__percent" aria-hidden="true">
          {formatPercent(goal.progress_percent)}
        </span>
      </ProgressRing>
      <span className="dashboard-goal__text">
        <span className="dashboard-goal__name">{goal.name}</span>
        <span className="money dashboard-goal__amounts">{describeProgress(goal)}</span>
        <span className={status.badgeClassName}>{status.label}</span>
      </span>
    </li>
  );
}

function GoalsSkeleton() {
  return (
    <ul className="dashboard-goals" aria-busy="true" aria-label="Loading goals">
      {[0, 1, 2, 3].map((placeholder) => (
        <li key={placeholder} className="dashboard-goal">
          <Skeleton width={RING_SIZE} height={RING_SIZE} radius="var(--radius-pill)" />
          <span className="dashboard-goal__text">
            <Skeleton width="70%" height={14} />
            <Skeleton width="90%" height={12} />
            <Skeleton width={64} height={20} radius="var(--radius-pill)" />
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function GoalsProgress({ goalsResource, staggerIndex }) {
  return (
    <DashboardPanel
      area="goals"
      title="Goals and budgets"
      subtitle="How close you are this month"
      linkTo="/goals"
      linkLabel="All goals"
      staggerIndex={staggerIndex}
    >
      <ResourceContent resource={goalsResource} skeleton={<GoalsSkeleton />}>
        {(goals) =>
          goals.length === 0 ? (
            <EmptyState
              icon={Target}
              title="No goals yet"
              message="Save toward something or cap a spending category each month."
              action={
                <Link to="/goals" className="button button--secondary">
                  Set a goal
                </Link>
              }
            />
          ) : (
            <ul className="dashboard-goals">
              {goals.slice(0, VISIBLE_GOAL_COUNT).map((goal) => (
                <GoalTile key={goal.id} goal={goal} />
              ))}
            </ul>
          )
        }
      </ResourceContent>
    </DashboardPanel>
  );
}
