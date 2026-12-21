import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Target } from "lucide-react";
import { fetchGoals } from "../api/goals.js";
import { fetchCategoryBreakdown, fetchMonthlyFlow, fetchSummary } from "../api/insights.js";
import CategorySpendChart, { CategorySpendSkeleton } from "../components/charts/CategorySpendChart.jsx";
import ChangeIndicator from "../components/charts/ChangeIndicator.jsx";
import MonthlyFlowChart, { MonthlyFlowChartSkeleton } from "../components/charts/MonthlyFlowChart.jsx";
import { categoryColor } from "../components/charts/categoryColors.js";
import { CategoryIcon, EmptyState, LoadError, Money, PageHeader, ProgressBar, Skeleton } from "../components/Feedback.jsx";
import { AnimatedNumber, Sparkline } from "../components/Visuals.jsx";
import useResource from "../hooks/useResource.js";
import { categoryLabel } from "../constants/finance.js";
import {
  currentMonthKey,
  formatCurrency,
  formatMonthKey,
  formatPercent,
  parseIsoDate,
  shiftMonthKey,
} from "../utils/format.js";
import "../styles/pages/expenses.css";

const MONTHS_OF_HISTORY = 12;
const FLOW_CHART_HEIGHT = 320;

const BUDGET_STATUS = {
  on_track: { label: "On track", badgeClassName: "badge badge--income", progressTone: "default" },
  near_limit: { label: "Near limit", badgeClassName: "badge badge--warning", progressTone: "warning" },
  over_budget: { label: "Over budget", badgeClassName: "badge badge--expense", progressTone: "danger" },
};

const shortMonthFormatter = new Intl.DateTimeFormat("en-IN", { month: "long" });

function formatWholeCurrency(amount) {
  return formatCurrency(amount, { whole: true });
}

function changeBetween(currentAmount, previousAmount) {
  if (previousAmount <= 0) return null;
  return ((currentAmount - previousAmount) / previousAmount) * 100;
}

function incomeForMonth(monthKey, summary, monthlyFlow) {
  if (monthKey === currentMonthKey() && summary) return Number(summary.month_income);
  const monthEntry = monthlyFlow?.find((entry) => entry.month === monthKey);
  return monthEntry ? Number(monthEntry.income) : null;
}

function daysCountedIn(monthKey) {
  const firstDay = parseIsoDate(`${monthKey}-01`);
  const daysInMonth = new Date(firstDay.getFullYear(), firstDay.getMonth() + 1, 0).getDate();
  return monthKey === currentMonthKey() ? new Date().getDate() : daysInMonth;
}

function monthName(monthKey) {
  return shortMonthFormatter.format(parseIsoDate(`${monthKey}-01`));
}

function MonthSwitcher({ selectedMonth, earliestMonth, latestMonth, onChange }) {
  return (
    <div className="glass expenses-month-switcher">
      <button
        type="button"
        className="icon-button"
        aria-label="Previous month"
        disabled={selectedMonth <= earliestMonth}
        onClick={() => onChange(shiftMonthKey(selectedMonth, -1))}
      >
        <ChevronLeft aria-hidden="true" />
      </button>
      <span className="expenses-month-switcher__label" aria-live="polite">
        {formatMonthKey(selectedMonth)}
      </span>
      <button
        type="button"
        className="icon-button"
        aria-label="Next month"
        disabled={selectedMonth >= latestMonth}
        onClick={() => onChange(shiftMonthKey(selectedMonth, 1))}
      >
        <ChevronRight aria-hidden="true" />
      </button>
    </div>
  );
}

function FigureTile({ label, note, position, children }) {
  return (
    <div className="card expenses-figure" data-spotlight style={{ "--stagger-index": position }}>
      <p className="expenses-figure__label">{label}</p>
      <div className="expenses-figure__value">{children}</div>
      {note && <p className="expenses-figure__note">{note}</p>}
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <section className="expenses-bento" aria-busy="true" aria-label="Loading monthly figures">
      <div className="lit-glass expenses-lead">
        <Skeleton width="45%" height={14} />
        <Skeleton width="72%" height={56} radius="var(--radius-medium)" />
        <Skeleton width={150} height={26} radius="var(--radius-pill)" />
        <div className="expenses-lead__trend">
          <Skeleton width="100%" height={56} radius="var(--radius-medium)" />
        </div>
      </div>
      {[0, 1, 2, 3].map((placeholder) => (
        <div className="card expenses-figure" key={placeholder}>
          <Skeleton width="55%" height={13} />
          <Skeleton width="75%" height={28} />
          <Skeleton width="45%" height={12} />
        </div>
      ))}
    </section>
  );
}

function SpendingTrend({ monthlyFlow }) {
  if (!monthlyFlow?.length) return null;
  const spendingByMonth = monthlyFlow.map((entry) => Number(entry.expense));

  return (
    <div className="expenses-lead__trend">
      <Sparkline
        values={spendingByMonth}
        tone="var(--color-chart-expense)"
        height={56}
        label={`Spending over the last ${spendingByMonth.length} months`}
      />
      <div className="expenses-lead__trend-axis" aria-hidden="true">
        <span>{monthName(monthlyFlow[0].month)}</span>
        <span>{monthName(monthlyFlow[monthlyFlow.length - 1].month)}</span>
      </div>
    </div>
  );
}

function BiggestCategory({ categories }) {
  const biggest = categories.find((category) => Number(category.amount) > 0);
  if (!biggest) return <span className="expenses-figure__empty">Nothing spent</span>;

  return (
    <span className="expenses-figure__category" style={{ "--category-color": categoryColor(biggest.category) }}>
      <CategoryIcon category={biggest.category} />
      <span className="expenses-figure__category-text">
        <span className="expenses-figure__category-name">{categoryLabel(biggest.category)}</span>
        <Money amount={biggest.amount} whole className="display" />
      </span>
    </span>
  );
}

function MonthOverview({ selectedMonth, breakdown, income, monthlyFlow }) {
  const spent = Number(breakdown.total);
  const previousSpent = Number(breakdown.previous_total);
  const changePercent = changeBetween(spent, previousSpent);
  const previousMonth = shiftMonthKey(selectedMonth, -1);
  const netAmount = income === null ? null : income - spent;
  const dailyAverage = spent / daysCountedIn(selectedMonth);
  const biggest = breakdown.categories.find((category) => Number(category.amount) > 0);

  return (
    <section className="expenses-bento stagger" aria-label={`Figures for ${formatMonthKey(selectedMonth)}`}>
      <div className="lit-glass expenses-lead" data-spotlight style={{ "--stagger-index": 0 }}>
        <p className="expenses-lead__label">Spent in {formatMonthKey(selectedMonth)}</p>
        <AnimatedNumber value={spent} format={formatWholeCurrency} className="expenses-lead__figure" />
        <div className="expenses-lead__context">
          <ChangeIndicator changePercent={changePercent} comparisonLabel={`vs ${monthName(previousMonth)}`} />
          <span className="expenses-lead__average">
            About <strong className="money">{formatWholeCurrency(dailyAverage)}</strong> a day
          </span>
        </div>
        <SpendingTrend monthlyFlow={monthlyFlow} />
      </div>

      <FigureTile label="Income" position={1} note={income === null ? null : `Received in ${monthName(selectedMonth)}`}>
        {income === null ? "–" : <AnimatedNumber value={income} format={formatWholeCurrency} />}
      </FigureTile>

      <FigureTile
        label="Net"
        position={2}
        note={netAmount === null ? null : netAmount >= 0 ? "Kept after spending" : "Spent more than earned"}
      >
        {netAmount === null ? (
          "–"
        ) : (
          <AnimatedNumber
            value={netAmount}
            format={formatWholeCurrency}
            className={netAmount >= 0 ? "expenses-figure__net--positive" : "expenses-figure__net--negative"}
          />
        )}
      </FigureTile>

      <FigureTile label={`Spent in ${monthName(previousMonth)}`} position={3} note="The month before">
        <AnimatedNumber value={previousSpent} format={formatWholeCurrency} />
      </FigureTile>

      <FigureTile
        label="Biggest category"
        position={4}
        note={biggest ? `${formatPercent(biggest.share_percent)} of the month's spending` : null}
      >
        <BiggestCategory categories={breakdown.categories} />
      </FigureTile>
    </section>
  );
}

function ChartCard({ title, subtitle, aside, className = "", children }) {
  return (
    <section className={`card ${className}`.trim()}>
      <header className="card__header">
        <div>
          <h2 className="card__title">{title}</h2>
          {subtitle && <p className="card__subtitle">{subtitle}</p>}
        </div>
        {aside}
      </header>
      <div className="card__body">{children}</div>
    </section>
  );
}

function YearTotals({ monthlyFlow }) {
  if (!monthlyFlow?.length) return null;
  const totalIncome = monthlyFlow.reduce((total, entry) => total + Number(entry.income), 0);
  const totalSpending = monthlyFlow.reduce((total, entry) => total + Number(entry.expense), 0);

  return (
    <dl className="expenses-year-totals">
      <div>
        <dt>Money in</dt>
        <dd className="money">{formatWholeCurrency(totalIncome)}</dd>
      </div>
      <div>
        <dt>Money out</dt>
        <dd className="money">{formatWholeCurrency(totalSpending)}</dd>
      </div>
      <div>
        <dt>Net</dt>
        <dd className={`money ${totalIncome >= totalSpending ? "money--income" : "money--negative"}`}>
          {formatWholeCurrency(totalIncome - totalSpending)}
        </dd>
      </div>
    </dl>
  );
}

function BudgetSkeleton() {
  return (
    <div className="expenses-budgets" aria-busy="true" aria-label="Loading budgets">
      {[0, 1, 2].map((placeholder) => (
        <div className="expenses-budget" key={placeholder}>
          <Skeleton width={36} height={36} radius="var(--radius-medium)" />
          <div className="expenses-budget__details">
            <div className="expenses-budget__headline">
              <Skeleton width="50%" height={14} />
              <Skeleton width={64} height={20} radius="var(--radius-pill)" />
            </div>
            <Skeleton width="40%" height={12} />
            <Skeleton width="100%" height={8} radius="var(--radius-pill)" />
          </div>
        </div>
      ))}
    </div>
  );
}

function BudgetRow({ goal }) {
  const status = BUDGET_STATUS[goal.status] ?? BUDGET_STATUS.on_track;
  const remaining = Number(goal.remaining_amount);
  const categoryName = categoryLabel(goal.category);

  return (
    <li className="expenses-budget" style={{ "--category-color": categoryColor(goal.category) }}>
      <CategoryIcon category={goal.category} />
      <div className="expenses-budget__details">
        <div className="expenses-budget__headline">
          <span className="expenses-budget__name">{goal.name}</span>
          <span className={status.badgeClassName}>{status.label}</span>
        </div>
        <p className="expenses-budget__amounts">
          <Money amount={goal.current_amount} whole /> of <Money amount={goal.target_amount} whole />
        </p>
        <ProgressBar percent={goal.progress_percent} tone={status.progressTone} label={`${categoryName} budget used`} />
        <div className="expenses-budget__meta">
          <span>
            {remaining >= 0
              ? `${formatWholeCurrency(remaining)} left`
              : `${formatWholeCurrency(Math.abs(remaining))} over`}
          </span>
          <ChangeIndicator changePercent={goal.change_percent} isCompact />
        </div>
      </div>
    </li>
  );
}

function BudgetList({ goalsResource }) {
  const { data: goals, error, isLoading, reload } = goalsResource;

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (isLoading || !goals) return <BudgetSkeleton />;

  const budgets = goals.filter((goal) => goal.goal_type === "budget");

  if (budgets.length === 0) {
    return (
      <EmptyState
        icon={Target}
        title="No budgets yet"
        message="Set a monthly limit for a category and track it against what you spend."
        action={
          <Link to="/goals" className="button button--secondary">
            Set a budget
          </Link>
        }
      />
    );
  }

  return (
    <ul className="expenses-budgets">
      {budgets.map((goal) => (
        <BudgetRow key={goal.id} goal={goal} />
      ))}
    </ul>
  );
}

function budgetHeadline(goals) {
  const budgets = (goals ?? []).filter((goal) => goal.goal_type === "budget");
  if (budgets.length === 0) return "Spending against each monthly limit";
  const onTrackCount = budgets.filter((goal) => goal.status === "on_track").length;
  return `${onTrackCount} of ${budgets.length} on track this month`;
}

export default function ExpensesPage() {
  const latestMonth = currentMonthKey();
  const earliestMonth = shiftMonthKey(latestMonth, 1 - MONTHS_OF_HISTORY);
  const [selectedMonth, setSelectedMonth] = useState(latestMonth);

  const summaryResource = useResource(fetchSummary, []);
  const monthlyFlowResource = useResource(() => fetchMonthlyFlow(MONTHS_OF_HISTORY), []);
  const breakdownResource = useResource(() => fetchCategoryBreakdown(selectedMonth), [selectedMonth]);
  const goalsResource = useResource(fetchGoals, []);

  const breakdown = breakdownResource.data;
  const isBreakdownReady = !breakdownResource.isLoading && breakdown;
  const monthlyFlow = monthlyFlowResource.data;
  const income = incomeForMonth(selectedMonth, summaryResource.data, monthlyFlow);

  return (
    <div className="page expenses-page">
      <PageHeader
        title="Expenses"
        description="Where your money went, month by month."
        actions={
          <MonthSwitcher
            selectedMonth={selectedMonth}
            earliestMonth={earliestMonth}
            latestMonth={latestMonth}
            onChange={setSelectedMonth}
          />
        }
      />

      {breakdownResource.error ? (
        <LoadError error={breakdownResource.error} onRetry={breakdownResource.reload} />
      ) : isBreakdownReady ? (
        <MonthOverview selectedMonth={selectedMonth} breakdown={breakdown} income={income} monthlyFlow={monthlyFlow} />
      ) : (
        <OverviewSkeleton />
      )}

      <ChartCard
        title="Credit vs debit, last 12 months"
        subtitle="Money in and money out each month, with the net as a dashed line"
        aside={<YearTotals monthlyFlow={monthlyFlow} />}
        className="expenses-flow"
      >
        {monthlyFlowResource.error ? (
          <LoadError error={monthlyFlowResource.error} onRetry={monthlyFlowResource.reload} />
        ) : monthlyFlowResource.isLoading || !monthlyFlow ? (
          <MonthlyFlowChartSkeleton height={FLOW_CHART_HEIGHT} />
        ) : (
          <MonthlyFlowChart data={monthlyFlow} height={FLOW_CHART_HEIGHT} />
        )}
      </ChartCard>

      <div className="expenses-columns">
        <ChartCard title="Where the money went" subtitle={`Spending by category in ${formatMonthKey(selectedMonth)}`}>
          {breakdownResource.error ? (
            <LoadError error={breakdownResource.error} onRetry={breakdownResource.reload} />
          ) : isBreakdownReady ? (
            <CategorySpendChart
              categories={breakdown.categories}
              total={breakdown.total}
              emptyTitle={`No spending in ${formatMonthKey(selectedMonth)}`}
            />
          ) : (
            <CategorySpendSkeleton />
          )}
        </ChartCard>

        <ChartCard title="Budgets this month" subtitle={budgetHeadline(goalsResource.data)}>
          <BudgetList goalsResource={goalsResource} />
        </ChartCard>
      </div>
    </div>
  );
}
