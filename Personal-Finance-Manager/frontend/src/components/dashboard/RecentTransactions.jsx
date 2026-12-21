import { Receipt } from "lucide-react";
import { CategoryIcon, EmptyState, Money, Skeleton } from "../Feedback.jsx";
import { formatDayMonth, parseIsoDate, todayIsoDate } from "../../utils/format.js";
import DashboardPanel, { ResourceContent } from "./DashboardPanel.jsx";

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

function describeRelativeDay(isoDate) {
  const daysAgo = Math.round((parseIsoDate(todayIsoDate()) - parseIsoDate(isoDate)) / DAY_IN_MILLISECONDS);
  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  if (daysAgo > 1 && daysAgo < 7) return `${daysAgo} days ago`;
  return formatDayMonth(isoDate);
}

function TransactionRow({ transaction }) {
  return (
    <li className="dashboard-list__row">
      <CategoryIcon category={transaction.category} />
      <span className="dashboard-list__primary">
        <span className="dashboard-list__title">{transaction.description}</span>
        <span className="dashboard-list__meta">
          {transaction.account_name}
          <span aria-hidden="true"> · </span>
          <time dateTime={transaction.occurred_on}>{describeRelativeDay(transaction.occurred_on)}</time>
        </span>
      </span>
      <Money
        amount={transaction.amount}
        transactionType={transaction.transaction_type}
        className="dashboard-list__amount"
      />
    </li>
  );
}

export function ListSkeleton({ rowCount }) {
  return (
    <ul className="dashboard-list" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rowCount }, (_, position) => (
        <li key={position} className="dashboard-list__row">
          <Skeleton width={32} height={32} radius="var(--radius-medium)" />
          <span className="dashboard-list__primary">
            <Skeleton width="60%" height={14} />
            <Skeleton width="40%" height={12} />
          </span>
          <Skeleton width={72} height={14} />
        </li>
      ))}
    </ul>
  );
}

export default function RecentTransactions({ transactionsResource, onAddTransaction, staggerIndex }) {
  return (
    <DashboardPanel
      area="recent"
      title="Recent transactions"
      subtitle="Your latest money in and out"
      linkTo="/transactions"
      linkLabel="All transactions"
      staggerIndex={staggerIndex}
    >
      <ResourceContent resource={transactionsResource} skeleton={<ListSkeleton rowCount={6} />}>
        {({ items }) =>
          items.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No transactions yet"
              message="Record your first income or expense and it will show up here."
              action={
                onAddTransaction && (
                  <button type="button" className="button button--secondary" onClick={onAddTransaction}>
                    Add transaction
                  </button>
                )
              }
            />
          ) : (
            <ul className="dashboard-list">
              {items.map((transaction) => (
                <TransactionRow key={transaction.id} transaction={transaction} />
              ))}
            </ul>
          )
        }
      </ResourceContent>
    </DashboardPanel>
  );
}
