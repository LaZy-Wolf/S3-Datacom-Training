import { Target } from "lucide-react";
import { categoryLabel, paymentMethodLabel } from "../../constants/finance.js";
import { formatCurrency, parseIsoDate, toIsoDate, todayIsoDate } from "../../utils/format.js";
import { categoryColor } from "../charts/categoryColors.js";
import { CategoryIcon, Money, Skeleton } from "../Feedback.jsx";
import "../../styles/charts.css";

const SKELETON_GROUPS = [3, 4];

const weekdayFormatter = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" });
const weekdayWithYearFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function yesterdayIsoDate() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return toIsoDate(yesterday);
}

function describeDay(isoDate) {
  const date = parseIsoDate(isoDate);
  if (isoDate === todayIsoDate()) return { label: "Today", detail: weekdayFormatter.format(date) };
  if (isoDate === yesterdayIsoDate()) return { label: "Yesterday", detail: weekdayFormatter.format(date) };
  const isThisYear = date.getFullYear() === new Date().getFullYear();
  return { label: isThisYear ? weekdayFormatter.format(date) : weekdayWithYearFormatter.format(date), detail: null };
}

function groupByDay(transactions) {
  const groups = [];
  for (const transaction of transactions) {
    const currentGroup = groups[groups.length - 1];
    if (currentGroup?.day === transaction.occurred_on) currentGroup.transactions.push(transaction);
    else groups.push({ day: transaction.occurred_on, transactions: [transaction] });
  }
  return groups;
}

function netForDay(transactions) {
  return transactions.reduce((total, transaction) => {
    const amount = Number(transaction.amount);
    return transaction.transaction_type === "income" ? total + amount : total - amount;
  }, 0);
}

function formatDayNet(amount) {
  const formatted = formatCurrency(amount);
  return amount > 0 ? `+${formatted}` : formatted;
}

function TableHead() {
  return (
    <thead>
      <tr>
        <th scope="col">Description</th>
        <th scope="col">Account</th>
        <th scope="col">Method</th>
        <th scope="col" className="align-end">
          Amount
        </th>
      </tr>
    </thead>
  );
}

function DayHeader({ day, transactions }) {
  const { label, detail } = describeDay(day);
  const dayNet = netForDay(transactions);
  const netTone = dayNet > 0 ? "transactions-day__net--positive" : dayNet < 0 ? "transactions-day__net--negative" : "";

  return (
    <tr className="transactions-day">
      <th scope="rowgroup" colSpan={4}>
        <div className="transactions-day__content">
          <span className="transactions-day__label">
            {label}
            {detail && <span className="transactions-day__detail">{detail}</span>}
          </span>
          <span className="transactions-day__summary">
            <span className="transactions-day__count">
              {transactions.length} {transactions.length === 1 ? "entry" : "entries"}
            </span>
            <span className={`money transactions-day__net ${netTone}`.trim()}>
              <span className="visually-hidden">Net for the day </span>
              {formatDayNet(dayNet)}
            </span>
          </span>
        </div>
      </th>
    </tr>
  );
}

function TransactionRow({ transaction, onOpen }) {
  function openDetails(event) {
    event.stopPropagation();
    onOpen(transaction);
  }

  return (
    <tr
      className="transactions-table__row"
      style={{ "--category-color": categoryColor(transaction.category) }}
      onClick={() => onOpen(transaction)}
    >
      <td className="transactions-table__description">
        <div className="transactions-table__item">
          <CategoryIcon category={transaction.category} />
          <div className="transactions-table__text">
            <button type="button" className="transactions-table__open" onClick={openDetails}>
              {transaction.description}
            </button>
            <span className="transactions-table__meta">
              <span className="category-dot" aria-hidden="true" />
              {categoryLabel(transaction.category)}
              <span className="transactions-table__mobile-meta"> · {transaction.account_name}</span>
            </span>
            {transaction.goal_name && (
              <span className="badge badge--accent transactions-table__goal">
                <Target aria-hidden="true" />
                {transaction.goal_name}
              </span>
            )}
          </div>
        </div>
      </td>
      <td className="transactions-table__account">{transaction.account_name}</td>
      <td className="transactions-table__method">
        <span className="transactions-table__method-chip">{paymentMethodLabel(transaction.payment_method)}</span>
      </td>
      <td className="align-end transactions-table__amount">
        <Money amount={transaction.amount} transactionType={transaction.transaction_type} />
      </td>
    </tr>
  );
}

function SkeletonRow({ rowIndex }) {
  return (
    <tr className="transactions-table__row transactions-table__row--placeholder">
      <td className="transactions-table__description">
        <div className="transactions-table__item">
          <Skeleton width={36} height={36} radius="var(--radius-medium)" />
          <div className="transactions-table__text">
            <Skeleton width={`${62 - (rowIndex % 3) * 12}%`} height={14} />
            <Skeleton width="30%" height={12} />
          </div>
        </div>
      </td>
      <td className="transactions-table__account">
        <Skeleton width={110} height={12} />
      </td>
      <td className="transactions-table__method">
        <Skeleton width={56} height={22} radius="var(--radius-pill)" />
      </td>
      <td className="align-end transactions-table__amount">
        <Skeleton width={84} height={16} />
      </td>
    </tr>
  );
}

function SkeletonDayHeader() {
  return (
    <tr className="transactions-day transactions-day--placeholder">
      <td colSpan={4}>
        <div className="transactions-day__content">
          <Skeleton width={140} height={14} />
          <Skeleton width={90} height={14} />
        </div>
      </td>
    </tr>
  );
}

function TableFrame({ isBusy, children }) {
  return (
    <div className="data-table-wrapper transactions-table-wrapper">
      <table className="data-table transactions-table" aria-busy={isBusy}>
        <caption className="visually-hidden">Transactions grouped by day, newest first</caption>
        <TableHead />
        {children}
      </table>
    </div>
  );
}

export function TransactionTableSkeleton() {
  return (
    <TableFrame isBusy>
      {SKELETON_GROUPS.map((rowCount, groupIndex) => (
        <tbody key={groupIndex}>
          <SkeletonDayHeader />
          {Array.from({ length: rowCount }, (_, rowIndex) => (
            <SkeletonRow key={rowIndex} rowIndex={rowIndex + groupIndex} />
          ))}
        </tbody>
      ))}
    </TableFrame>
  );
}

export default function TransactionTable({ transactions, isRefreshing, onOpen }) {
  return (
    <TableFrame isBusy={isRefreshing}>
      {groupByDay(transactions).map((group, groupIndex) => (
        <tbody key={`${group.day}-${groupIndex}`}>
          <DayHeader day={group.day} transactions={group.transactions} />
          {group.transactions.map((transaction) => (
            <TransactionRow key={transaction.id} transaction={transaction} onOpen={onOpen} />
          ))}
        </tbody>
      ))}
    </TableFrame>
  );
}
