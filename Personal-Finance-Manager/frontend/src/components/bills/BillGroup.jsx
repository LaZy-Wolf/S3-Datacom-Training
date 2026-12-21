import { useId, useState } from "react";
import { formatCurrency } from "../../utils/format.js";
import BillRow from "./BillRow.jsx";
import { sumBillAmounts } from "./billGrouping.js";

export default function BillGroup({ status, title, bills, visibleLimit, onPay, onEdit, onDelete }) {
  const headingId = useId();
  const [isExpanded, setIsExpanded] = useState(false);

  const canCollapse = visibleLimit !== undefined && bills.length > visibleLimit;
  const visibleBills = canCollapse && !isExpanded ? bills.slice(0, visibleLimit) : bills;
  const billCountLabel = bills.length === 1 ? "1 bill" : `${bills.length} bills`;

  return (
    <section className={`card bills-group bills-group--${status}`} aria-labelledby={headingId}>
      <header className="bills-group__header">
        <h2 id={headingId} className="bills-group__title">
          <span className="bills-group__dot" aria-hidden="true" />
          {title}
          <span className="bills-group__count">{billCountLabel}</span>
        </h2>
        <p className="bills-group__total">
          <span className="bills-group__total-label">Total</span>
          <span className="money">{formatCurrency(sumBillAmounts(bills))}</span>
        </p>
      </header>

      <ul className="bills-group__list">
        {visibleBills.map((bill) => (
          <BillRow key={bill.id} bill={bill} onPay={onPay} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </ul>

      {canCollapse && (
        <footer className="bills-group__footer">
          <button
            type="button"
            className="button button--ghost"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded((expanded) => !expanded)}
          >
            {isExpanded ? "Show fewer" : `Show all ${bills.length}`}
          </button>
        </footer>
      )}
    </section>
  );
}
