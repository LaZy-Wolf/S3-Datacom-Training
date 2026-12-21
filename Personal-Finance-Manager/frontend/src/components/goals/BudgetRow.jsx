import { ArrowDownRight, ArrowUpRight, Minus, Pencil, Trash2 } from "lucide-react";
import { CategoryIcon } from "../Feedback.jsx";
import { AnimatedNumber } from "../Visuals.jsx";
import { categoryLabel } from "../../constants/finance.js";
import { formatCurrency, formatPercent } from "../../utils/format.js";

const METER_SEGMENT_COUNT = 20;

const BUDGET_STATUS = {
  on_track: { label: "On track", badgeClassName: "badge badge--income", tone: "safe" },
  near_limit: { label: "Near limit", badgeClassName: "badge badge--warning", tone: "warning" },
  over_budget: { label: "Over budget", badgeClassName: "badge badge--expense", tone: "over" },
};

const formatWholeCurrency = (value) => formatCurrency(value, { whole: true });

function MonthOverMonthChange({ changePercent, previousAmount }) {
  if (changePercent === null || changePercent === undefined || Number(previousAmount) === 0) {
    return <span className="goals-budget-row__change">No spending last month</span>;
  }

  const change = Number(changePercent);
  if (change === 0) {
    return (
      <span className="goals-budget-row__change">
        <Minus aria-hidden="true" />
        Same as last month
      </span>
    );
  }

  const ArrowIcon = change > 0 ? ArrowUpRight : ArrowDownRight;
  const direction = change > 0 ? "more" : "less";
  return (
    <span className={`goals-budget-row__change goals-budget-row__change--${change > 0 ? "up" : "down"}`}>
      <ArrowIcon aria-hidden="true" />
      <span className="money">{formatPercent(change, { signed: true })}</span>
      <span>
        <span className="visually-hidden">{direction} </span>vs last month
      </span>
    </span>
  );
}

function SegmentedMeter({ percent, tone, label }) {
  const clampedPercent = Math.max(0, Math.min(100, Number(percent) || 0));
  const filledSegments = Math.round((clampedPercent / 100) * METER_SEGMENT_COUNT);

  return (
    <div
      className={`budget-meter budget-meter--${tone}`}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clampedPercent)}
      aria-label={label}
    >
      {Array.from({ length: METER_SEGMENT_COUNT }, (_, position) => (
        <span
          key={position}
          className={`budget-meter__segment${position < filledSegments ? " budget-meter__segment--filled" : ""}`}
          style={{ "--segment-index": position }}
        />
      ))}
    </div>
  );
}

export default function BudgetRow({ goal, onEdit, onDelete }) {
  const status = BUDGET_STATUS[goal.status] ?? BUDGET_STATUS.on_track;
  const amountOver = Number(goal.current_amount) - Number(goal.target_amount);
  const category = categoryLabel(goal.category);
  const percentUsed = Number(goal.progress_percent) || 0;

  return (
    <li className={`goals-budget-row goals-budget-row--${status.tone}`}>
      <div className="goals-budget-row__identity">
        <CategoryIcon category={goal.category} />
        <div className="goals-budget-row__names">
          <h3 className="goals-budget-row__name">{goal.name}</h3>
          <p className="goals-budget-row__category">{category}</p>
        </div>
      </div>

      <div className="goals-budget-row__usage">
        <p className="goals-budget-row__figures">
          <span>
            <AnimatedNumber value={goal.current_amount} format={formatWholeCurrency} className="goals-budget-row__spent" />
            <span className="goals-budget-row__limit"> of {formatWholeCurrency(goal.target_amount)}</span>
          </span>
          <span className="goals-budget-row__remaining">
            {amountOver > 0
              ? `${formatWholeCurrency(amountOver)} over · ${formatPercent(percentUsed)} used`
              : `${formatWholeCurrency(-amountOver)} left · ${formatPercent(percentUsed)} used`}
          </span>
        </p>
        <SegmentedMeter
          percent={percentUsed}
          tone={status.tone}
          label={`${category} budget used: ${formatPercent(percentUsed)}`}
        />
      </div>

      <div className="goals-budget-row__signals">
        <span className={status.badgeClassName}>{status.label}</span>
        <MonthOverMonthChange changePercent={goal.change_percent} previousAmount={goal.previous_amount} />
      </div>

      <div className="goals-budget-row__actions">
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
    </li>
  );
}
