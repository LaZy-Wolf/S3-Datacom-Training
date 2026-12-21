import { ArrowDownLeft, ArrowUpRight, CalendarClock, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Skeleton } from "../Feedback.jsx";
import { AnimatedNumber, Sparkline } from "../Visuals.jsx";
import ChangeIndicator from "../charts/ChangeIndicator.jsx";
import { currentMonthKey, describeDueDate, formatCurrency } from "../../utils/format.js";
import { bentoTileStyle } from "./DashboardPanel.jsx";
import { formatWhole, recentValues } from "./monthlySeries.js";

const TREND_MONTH_COUNT = 6;

function percentChange(currentAmount, previousAmount) {
  const previous = Number(previousAmount) || 0;
  if (previous <= 0) return null;
  return ((Number(currentAmount) - previous) / previous) * 100;
}

function describeUpcomingBills(billCount) {
  if (billCount === 0) return "Nothing due in the next 30 days";
  if (billCount === 1) return "1 unpaid bill in the next 30 days";
  return `${billCount} unpaid bills in the next 30 days`;
}

function StatTile({ to, area, tone, icon: Icon, label, staggerIndex, children }) {
  return (
    <Link
      to={to}
      className={`card hover-lift dashboard-stat dashboard-stat--${tone} dashboard-bento__${area}`}
      style={bentoTileStyle(staggerIndex)}
      data-spotlight
    >
      <span className="dashboard-stat__head">
        <span className="dashboard-stat__icon" aria-hidden="true">
          <Icon />
        </span>
        <span className="dashboard-stat__label">{label}</span>
        <ChevronRight className="dashboard-stat__chevron" aria-hidden="true" />
      </span>
      {children}
    </Link>
  );
}

function StatTrend({ monthlyResource, fieldName, tone, label }) {
  if (!monthlyResource.data) return <span className="dashboard-stat__trend" />;
  const values = recentValues(monthlyResource.data, fieldName, TREND_MONTH_COUNT);

  return (
    <span className="dashboard-stat__trend">
      <Sparkline values={values} tone={tone} height={44} label={label} />
    </span>
  );
}

function StatTileSkeleton({ area, staggerIndex }) {
  return (
    <div
      className={`card dashboard-stat dashboard-bento__${area}`}
      style={bentoTileStyle(staggerIndex)}
      aria-busy="true"
      aria-label="Loading"
    >
      <span className="dashboard-stat__head">
        <Skeleton width={32} height={32} radius="var(--radius-medium)" />
        <Skeleton width={110} height={14} />
      </span>
      <Skeleton width="68%" height={32} />
      <Skeleton width="55%" height={14} />
    </div>
  );
}

function StatTileError({ area, label, staggerIndex, onRetry }) {
  return (
    <div className={`card dashboard-stat dashboard-bento__${area}`} style={bentoTileStyle(staggerIndex)} role="alert">
      <span className="dashboard-stat__label">{label}</span>
      <span className="dashboard-stat__detail">Could not load this figure.</span>
      <button type="button" className="button button--secondary button--small dashboard-stat__retry" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

function NextBill({ billsResource }) {
  const nextBill = billsResource.data?.[0];
  if (!nextBill) return null;

  return (
    <span className={`dashboard-stat__next dashboard-stat__next--${nextBill.status}`}>
      <span className="dashboard-stat__next-label">Next up</span>
      <span className="dashboard-stat__next-name">{nextBill.name}</span>
      <span className="dashboard-stat__next-meta">
        <span className="money">{formatCurrency(nextBill.amount, { whole: true })}</span>
        <span>{describeDueDate(nextBill.days_until_due)}</span>
      </span>
    </span>
  );
}

const TILES = [
  { area: "income", label: "Income this month" },
  { area: "spend", label: "Spent this month" },
  { area: "due", label: "Bills due soon" },
];

export default function StatTiles({ summaryResource, monthlyResource, billsResource, firstStaggerIndex }) {
  const summary = summaryResource.data;

  if (summaryResource.error) {
    return TILES.map((tile, position) => (
      <StatTileError
        key={tile.area}
        area={tile.area}
        label={tile.label}
        staggerIndex={firstStaggerIndex + position}
        onRetry={summaryResource.reload}
      />
    ));
  }

  if (!summary) {
    return TILES.map((tile, position) => (
      <StatTileSkeleton key={tile.area} area={tile.area} staggerIndex={firstStaggerIndex + position} />
    ));
  }

  return (
    <>
      <StatTile
        to={`/transactions?type=income&from=${currentMonthKey()}-01`}
        area="income"
        tone="income"
        icon={ArrowDownLeft}
        label="Income this month"
        staggerIndex={firstStaggerIndex}
      >
        <AnimatedNumber value={summary.month_income} format={formatWhole} className="dashboard-stat__amount" />
        <span className="dashboard-stat__detail">
          <span className="money">{formatWhole(summary.previous_month_income)}</span> last month
        </span>
        <StatTrend
          monthlyResource={monthlyResource}
          fieldName="income"
          tone="var(--color-chart-income)"
          label={`Income over the last ${TREND_MONTH_COUNT} months`}
        />
      </StatTile>

      <StatTile
        to="/expenses"
        area="spend"
        tone="spend"
        icon={ArrowUpRight}
        label="Spent this month"
        staggerIndex={firstStaggerIndex + 1}
      >
        <AnimatedNumber value={summary.month_expense} format={formatWhole} className="dashboard-stat__amount" />
        <span className="dashboard-stat__detail">
          <ChangeIndicator changePercent={percentChange(summary.month_expense, summary.previous_month_expense)} />
        </span>
        <StatTrend
          monthlyResource={monthlyResource}
          fieldName="expense"
          tone="var(--color-chart-expense)"
          label={`Spending over the last ${TREND_MONTH_COUNT} months`}
        />
      </StatTile>

      <StatTile
        to="/bills"
        area="due"
        tone="due"
        icon={CalendarClock}
        label="Bills due soon"
        staggerIndex={firstStaggerIndex + 2}
      >
        <span className="dashboard-stat__split">
          <span className="dashboard-stat__figures">
            <AnimatedNumber value={summary.upcoming_bills_total} format={formatWhole} className="dashboard-stat__amount" />
            <span className="dashboard-stat__detail">{describeUpcomingBills(summary.upcoming_bills_count)}</span>
          </span>
          <NextBill billsResource={billsResource} />
        </span>
      </StatTile>
    </>
  );
}
