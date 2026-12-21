import { useId } from "react";
import { ChartColumnBig } from "lucide-react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState, Skeleton } from "../Feedback.jsx";
import { formatCompactCurrency, formatCurrency, parseIsoDate } from "../../utils/format.js";
import "../../styles/charts.css";

const shortMonthFormatter = new Intl.DateTimeFormat("en-IN", { month: "short" });

const AXIS_TICK_STYLE = { fill: "var(--color-chart-axis)", fontSize: 12, fontFamily: "var(--font-mono)" };
const GROW_IN_DURATION = 700;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function shortMonthLabel(monthKey) {
  return shortMonthFormatter.format(parseIsoDate(`${monthKey}-01`));
}

function formatSignedCurrency(amount) {
  const formatted = formatCurrency(amount, { whole: true });
  return amount > 0 ? `+${formatted}` : formatted;
}

function sumOf(entries, fieldName) {
  return entries.reduce((total, entry) => total + entry[fieldName], 0);
}

function toChartEntries(data) {
  return (data ?? []).map((entry) => {
    const income = Number(entry.income) || 0;
    const expense = Number(entry.expense) || 0;
    return { ...entry, income, expense, net: income - expense };
  });
}

function describeMonthlyFlow(entries) {
  const totalIncome = sumOf(entries, "income");
  const totalExpense = sumOf(entries, "expense");
  const highestSpendingMonth = entries.reduce((highest, entry) => (entry.expense > highest.expense ? entry : highest));

  return (
    `Over the last ${entries.length} months, income totalled ${formatCurrency(totalIncome, { whole: true })} ` +
    `and spending totalled ${formatCurrency(totalExpense, { whole: true })}, ` +
    `a net of ${formatSignedCurrency(totalIncome - totalExpense)}. ` +
    `Spending was highest in ${highestSpendingMonth.label} at ${formatCurrency(highestSpendingMonth.expense, { whole: true })}.`
  );
}

function FlowTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const entry = payload[0].payload;
  const netTone = entry.net >= 0 ? "flow-tooltip__net--positive" : "flow-tooltip__net--negative";

  return (
    <div className="flow-tooltip">
      <p className="flow-tooltip__title">{entry.label}</p>
      <dl className="flow-tooltip__rows">
        <div className="flow-tooltip__row">
          <dt>
            <span className="chart-swatch chart-swatch--income" aria-hidden="true" />
            Income
          </dt>
          <dd className="money">{formatCurrency(entry.income, { whole: true })}</dd>
        </div>
        <div className="flow-tooltip__row">
          <dt>
            <span className="chart-swatch chart-swatch--expense" aria-hidden="true" />
            Spending
          </dt>
          <dd className="money">{formatCurrency(entry.expense, { whole: true })}</dd>
        </div>
        <div className="flow-tooltip__row flow-tooltip__row--net">
          <dt>
            <span className="chart-swatch chart-swatch--net" aria-hidden="true" />
            Net
          </dt>
          <dd className={`money ${netTone}`}>{formatSignedCurrency(entry.net)}</dd>
        </div>
      </dl>
    </div>
  );
}

function FlowLegend() {
  return (
    <ul className="chart-legend" aria-hidden="true">
      <li className="chart-legend__item">
        <span className="chart-swatch chart-swatch--income" />
        Income
      </li>
      <li className="chart-legend__item">
        <span className="chart-swatch chart-swatch--expense" />
        Spending
      </li>
      <li className="chart-legend__item">
        <span className="chart-swatch chart-swatch--net" />
        Net
      </li>
    </ul>
  );
}

function FlowDataTable({ entries }) {
  return (
    <table className="visually-hidden">
      <caption>Income, spending and net by month</caption>
      <thead>
        <tr>
          <th scope="col">Month</th>
          <th scope="col">Income</th>
          <th scope="col">Spending</th>
          <th scope="col">Net</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.month}>
            <th scope="row">{entry.label}</th>
            <td>{formatCurrency(entry.income, { whole: true })}</td>
            <td>{formatCurrency(entry.expense, { whole: true })}</td>
            <td>{formatSignedCurrency(entry.net)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function BarGradient({ id, colorToken }) {
  return (
    <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" style={{ stopColor: colorToken, stopOpacity: 1 }} />
      <stop offset="100%" style={{ stopColor: colorToken, stopOpacity: 0.28 }} />
    </linearGradient>
  );
}

export default function MonthlyFlowChart({ data, height = 280 }) {
  const gradientPrefix = `flow-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const entries = toChartEntries(data);
  const hasActivity = entries.some((entry) => entry.income > 0 || entry.expense > 0);

  if (!hasActivity) {
    return (
      <EmptyState
        icon={ChartColumnBig}
        title="No money in or out yet"
        message="Once you record income or spending, each month will show up here side by side."
      />
    );
  }

  const shouldAnimate = !prefersReducedMotion();
  const hasNegativeMonth = entries.some((entry) => entry.net < 0);
  const incomeGradientId = `${gradientPrefix}-income`;
  const expenseGradientId = `${gradientPrefix}-expense`;

  return (
    <div className="monthly-flow-chart">
      <FlowLegend />
      <p className="visually-hidden">{describeMonthlyFlow(entries)}</p>
      <FlowDataTable entries={entries} />
      <div className="monthly-flow-chart__plot" aria-hidden="true">
        <ResponsiveContainer width="100%" height={height}>
          <ComposedChart
            data={entries}
            margin={{ top: 12, right: 8, bottom: 0, left: 0 }}
            barGap={3}
            barCategoryGap="22%"
            accessibilityLayer={false}
          >
            <defs>
              <BarGradient id={incomeGradientId} colorToken="var(--color-chart-income)" />
              <BarGradient id={expenseGradientId} colorToken="var(--color-chart-expense)" />
            </defs>
            <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" strokeDasharray="2 6" />
            <XAxis
              dataKey="month"
              tickFormatter={shortMonthLabel}
              tick={AXIS_TICK_STYLE}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              minTickGap={4}
            />
            <YAxis
              tickFormatter={formatCompactCurrency}
              tick={AXIS_TICK_STYLE}
              tickLine={false}
              axisLine={false}
              tickCount={5}
              width={64}
            />
            {hasNegativeMonth && <ReferenceLine y={0} stroke="var(--color-border-strong)" />}
            <Tooltip
              content={<FlowTooltip />}
              cursor={{ fill: "var(--color-surface-hover)", radius: 8 }}
              wrapperStyle={{ outline: "none" }}
              isAnimationActive={false}
            />
            <Bar
              dataKey="income"
              name="Income"
              fill={`url(#${incomeGradientId})`}
              radius={[6, 6, 2, 2]}
              maxBarSize={22}
              className="monthly-flow-chart__bar monthly-flow-chart__bar--income"
              isAnimationActive={shouldAnimate}
              animationDuration={GROW_IN_DURATION}
              animationEasing="ease-out"
            />
            <Bar
              dataKey="expense"
              name="Spending"
              fill={`url(#${expenseGradientId})`}
              radius={[6, 6, 2, 2]}
              maxBarSize={22}
              className="monthly-flow-chart__bar monthly-flow-chart__bar--expense"
              isAnimationActive={shouldAnimate}
              animationDuration={GROW_IN_DURATION}
              animationBegin={80}
              animationEasing="ease-out"
            />
            <Line
              dataKey="net"
              name="Net"
              type="monotone"
              stroke="var(--color-text-muted)"
              strokeWidth={2}
              strokeDasharray="4 5"
              dot={{ r: 3, strokeWidth: 2, stroke: "var(--color-text-muted)", fill: "var(--color-surface-solid)" }}
              activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--color-text)", fill: "var(--color-surface-solid)" }}
              isAnimationActive={shouldAnimate}
              animationDuration={900}
              animationBegin={GROW_IN_DURATION / 2}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const SKELETON_BAR_HEIGHTS = [
  [62, 48], [58, 52], [70, 44], [66, 60], [74, 50], [60, 56],
  [78, 62], [72, 48], [68, 70], [80, 58], [76, 54], [84, 60],
];

export function MonthlyFlowChartSkeleton({ height = 280 }) {
  return (
    <div className="monthly-flow-chart" aria-busy="true" aria-label="Loading monthly chart">
      <div className="chart-skeleton__legend">
        <Skeleton width={72} height={12} />
        <Skeleton width={80} height={12} />
        <Skeleton width={48} height={12} />
      </div>
      <div className="chart-skeleton__plot" style={{ height }}>
        {SKELETON_BAR_HEIGHTS.map(([incomeHeight, expenseHeight], monthIndex) => (
          <div className="chart-skeleton__group" key={monthIndex}>
            <Skeleton width="100%" height={`${incomeHeight}%`} radius="6px 6px 2px 2px" />
            <Skeleton width="100%" height={`${expenseHeight}%`} radius="6px 6px 2px 2px" />
          </div>
        ))}
      </div>
    </div>
  );
}
