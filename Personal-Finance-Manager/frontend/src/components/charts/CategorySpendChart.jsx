import { Ellipsis, PieChart } from "lucide-react";
import { CategoryIcon, EmptyState, Money, Skeleton } from "../Feedback.jsx";
import { categoryLabel } from "../../constants/finance.js";
import { formatPercent } from "../../utils/format.js";
import ChangeIndicator from "./ChangeIndicator.jsx";
import { NEUTRAL_CATEGORY_COLOR, categoryColor } from "./categoryColors.js";
import "../../styles/charts.css";

const GROUPED_ROW_KEY = "everything_else";

function changeBetween(currentAmount, previousAmount) {
  if (previousAmount <= 0) return null;
  return ((currentAmount - previousAmount) / previousAmount) * 100;
}

function groupRemainingCategories(remainingCategories, total) {
  const amount = remainingCategories.reduce((sum, category) => sum + Number(category.amount), 0);
  const previousAmount = remainingCategories.reduce((sum, category) => sum + Number(category.previous_amount), 0);

  return {
    category: GROUPED_ROW_KEY,
    label: `Everything else (${remainingCategories.length} categories)`,
    amount,
    previous_amount: previousAmount,
    change_percent: changeBetween(amount, previousAmount),
    share_percent: total > 0 ? (amount / total) * 100 : 0,
  };
}

function buildRows(categories, total, limit) {
  const spendingCategories = categories.filter((category) => Number(category.amount) > 0);
  if (!limit || spendingCategories.length <= limit + 1) return spendingCategories;

  const topCategories = spendingCategories.slice(0, limit);
  return [...topCategories, groupRemainingCategories(spendingCategories.slice(limit), total)];
}

function RowIcon({ category }) {
  if (category !== GROUPED_ROW_KEY) return <CategoryIcon category={category} />;

  return (
    <span className="category-icon">
      <Ellipsis aria-hidden="true" />
    </span>
  );
}

function CategoryRow({ row, largestShare, position }) {
  const shareOfLargest = largestShare > 0 ? Number(row.share_percent) / largestShare : 0;
  const rowColor = row.category === GROUPED_ROW_KEY ? NEUTRAL_CATEGORY_COLOR : categoryColor(row.category);

  return (
    <li className="category-spend__row" style={{ "--category-color": rowColor, "--row-index": position }}>
      <RowIcon category={row.category} />
      <div className="category-spend__details">
        <div className="category-spend__headline">
          <span className="category-spend__name">
            <span className="category-dot" aria-hidden="true" />
            {row.label ?? categoryLabel(row.category)}
          </span>
          <Money amount={row.amount} whole className="category-spend__amount" />
        </div>
        <span className="category-spend__track" aria-hidden="true">
          <span className="category-spend__bar" style={{ "--category-share": shareOfLargest }} />
        </span>
        <div className="category-spend__meta">
          <span>{formatPercent(row.share_percent)} of spending</span>
          <ChangeIndicator changePercent={row.change_percent} isCompact />
        </div>
      </div>
    </li>
  );
}

export default function CategorySpendChart({ categories, total, limit, emptyTitle = "No spending this month" }) {
  const spentCategories = (categories ?? []).filter((category) => Number(category.amount) > 0);
  const rows = buildRows(spentCategories, Number(total) || 0, limit);

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={PieChart}
        title={emptyTitle}
        message="Expenses you record will be grouped by category here, largest first."
      />
    );
  }

  const largestShare = Math.max(...rows.map((row) => Number(row.share_percent)));

  return (
    <ol className="category-spend" aria-label="Spending by category, largest first">
      {rows.map((row, position) => (
        <CategoryRow key={row.category} row={row} largestShare={largestShare} position={position} />
      ))}
    </ol>
  );
}

export function CategorySpendSkeleton({ rowCount = 5 }) {
  return (
    <div className="category-spend category-spend--loading" aria-busy="true" aria-label="Loading spending by category">
      {Array.from({ length: rowCount }, (_, rowIndex) => (
        <div className="category-spend__row" key={rowIndex}>
          <Skeleton width={36} height={36} radius="var(--radius-medium)" />
          <div className="category-spend__details">
            <div className="category-spend__headline">
              <Skeleton width={`${46 - rowIndex * 4}%`} height={14} />
              <Skeleton width={72} height={16} />
            </div>
            <Skeleton width={`${92 - rowIndex * 14}%`} height={8} radius="var(--radius-pill)" />
          </div>
        </div>
      ))}
    </div>
  );
}
