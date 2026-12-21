import { CalendarClock, Pencil, Trash2, Trophy } from "lucide-react";
import { formatCurrency, formatDate, formatPercent } from "../../utils/format.js";
import { AnimatedNumber, ProgressRing } from "../Visuals.jsx";
import { describeTimeLeft, monthlyAmountNeeded } from "./goalTimeline.js";

const formatWholeCurrency = (value) => formatCurrency(value, { whole: true });

function TimelineFacts({ goal, isCompleted }) {
  if (isCompleted) {
    return (
      <p className="goals-tile__timeline">
        <Trophy aria-hidden="true" />
        <span>Target reached{goal.deadline ? `, planned for ${formatDate(goal.deadline)}` : ""}</span>
      </p>
    );
  }

  if (!goal.deadline) {
    return (
      <p className="goals-tile__timeline goals-tile__timeline--quiet">
        <CalendarClock aria-hidden="true" />
        <span>No deadline set</span>
      </p>
    );
  }

  const monthlyTarget = monthlyAmountNeeded(goal.remaining_amount, goal.deadline);

  return (
    <dl className="goals-tile__facts">
      <div className="goals-tile__fact">
        <dt>Time left</dt>
        <dd>{describeTimeLeft(goal.deadline)}</dd>
        <dd className="goals-tile__fact-note">by {formatDate(goal.deadline)}</dd>
      </div>
      <div className="goals-tile__fact">
        <dt>Needed monthly</dt>
        <dd className="display">{monthlyTarget === null ? "–" : formatWholeCurrency(monthlyTarget)}</dd>
        <dd className="goals-tile__fact-note">to finish on time</dd>
      </div>
    </dl>
  );
}

export default function SavingsGoalTile({ goal, onEdit, onDelete, index = 0 }) {
  const isCompleted = goal.status === "completed";
  const percent = Number(goal.progress_percent) || 0;

  return (
    <article
      className={`card goals-tile hover-lift${isCompleted ? " goals-tile--completed" : ""}`}
      data-spotlight=""
      style={{ "--stagger-index": index }}
    >
      <header className="goals-tile__header">
        <ProgressRing
          percent={percent}
          size={104}
          strokeWidth={9}
          tone={isCompleted ? "var(--color-accent)" : "var(--color-chart-income)"}
          label={`${goal.name}: ${formatPercent(percent)} saved`}
        >
          <span className="goals-tile__ring-value display">{formatPercent(Math.min(percent, 100))}</span>
        </ProgressRing>

        <div className="goals-tile__actions">
          <button
            type="button"
            className="icon-button icon-button--small"
            onClick={() => onEdit(goal)}
            aria-label={`Edit ${goal.name}`}
          >
            <Pencil aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button icon-button--small icon-button--danger"
            onClick={() => onDelete(goal)}
            aria-label={`Delete ${goal.name}`}
          >
            <Trash2 aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="goals-tile__identity">
        <div className="goals-tile__heading">
          <h3 className="goals-tile__name">{goal.name}</h3>
          {isCompleted && <span className="badge badge--accent">Reached</span>}
        </div>
        {goal.description && <p className="goals-tile__description">{goal.description}</p>}
      </div>

      <p className="goals-tile__figures">
        <AnimatedNumber value={goal.current_amount} format={formatWholeCurrency} className="goals-tile__saved" />
        <span className="goals-tile__target">
          of <span className="display">{formatWholeCurrency(goal.target_amount)}</span>
        </span>
      </p>

      {!isCompleted && (
        <p className="goals-tile__remaining">
          {formatWholeCurrency(Math.max(0, goal.remaining_amount))} still to save
        </p>
      )}

      <TimelineFacts goal={goal} isCompleted={isCompleted} />
    </article>
  );
}
