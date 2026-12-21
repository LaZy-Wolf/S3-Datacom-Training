import { Trash2 } from "lucide-react";
import { categoryLabel, paymentMethodLabel } from "../../constants/finance.js";
import { formatDate } from "../../utils/format.js";
import { categoryColor } from "../charts/categoryColors.js";
import { CategoryIcon, Money } from "../Feedback.jsx";
import Modal from "../Modal.jsx";

const recordedAtFormatter = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

function formatRecordedAt(timestamp) {
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? "–" : recordedAtFormatter.format(date);
}

function DetailRow({ label, children }) {
  return (
    <div className="transaction-detail__row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function TransactionDetails({ transaction }) {
  const isIncome = transaction.transaction_type === "income";

  return (
    <>
      <div
        className={`transaction-detail__summary transaction-detail__summary--${transaction.transaction_type}`}
        style={{ "--category-color": categoryColor(transaction.category) }}
      >
        <CategoryIcon category={transaction.category} />
        <Money
          amount={transaction.amount}
          transactionType={transaction.transaction_type}
          className="display transaction-detail__amount"
        />
        <p className="transaction-detail__direction">
          <span className={`badge ${isIncome ? "badge--income" : "badge--expense"}`}>
            {isIncome ? "Money in" : "Money out"}
          </span>
          <span className="transaction-detail__category">
            <span className="category-dot" aria-hidden="true" />
            {categoryLabel(transaction.category)}
          </span>
        </p>
      </div>

      <dl className="transaction-detail__list">
        <DetailRow label="Date">{formatDate(transaction.occurred_on)}</DetailRow>
        <DetailRow label="Account">{transaction.account_name}</DetailRow>
        <DetailRow label="Payment method">{paymentMethodLabel(transaction.payment_method)}</DetailRow>
        <DetailRow label="Savings goal">{transaction.goal_name ?? "Not linked"}</DetailRow>
        <DetailRow label="Recorded">{formatRecordedAt(transaction.created_at)}</DetailRow>
      </dl>
    </>
  );
}

export default function TransactionDetailModal({ transaction, onClose, onDelete }) {
  return (
    <Modal isOpen={Boolean(transaction)} onClose={onClose} title={transaction?.description ?? "Transaction"} size="small">
      {transaction && (
        <>
          <TransactionDetails transaction={transaction} />
          <div className="form-actions">
            <button type="button" className="button button--secondary" onClick={onClose}>
              Close
            </button>
            <button type="button" className="button button--danger" onClick={() => onDelete(transaction)}>
              <Trash2 aria-hidden="true" />
              Delete
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
