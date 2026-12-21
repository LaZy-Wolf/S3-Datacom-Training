import { Check, Pencil, Trash2 } from "lucide-react";
import { categoryLabel } from "../../constants/finance.js";
import { formatDate, parseIsoDate } from "../../utils/format.js";
import { CategoryIcon, Money } from "../Feedback.jsx";
import BillStatusBadge from "./BillStatusBadge.jsx";

const shortMonthFormatter = new Intl.DateTimeFormat("en-IN", { month: "short" });

function BillDateBlock({ dueDate, status }) {
  const date = parseIsoDate(dueDate);
  return (
    <time className={`bill-row__date bill-row__date--${status}`} dateTime={dueDate} title={`Due ${formatDate(dueDate)}`}>
      <span className="bill-row__date-month">{shortMonthFormatter.format(date)}</span>
      <span className="bill-row__date-day">{date.getDate()}</span>
    </time>
  );
}

export default function BillRow({ bill, onPay, onEdit, onDelete }) {
  const isPaid = bill.status === "paid";

  return (
    <li className={`bill-row bill-row--${bill.status}`}>
      <BillDateBlock dueDate={bill.due_date} status={bill.status} />

      <div className="bill-row__main">
        <p className="bill-row__name">{bill.name}</p>
        {bill.description && <p className="bill-row__description">{bill.description}</p>}
      </div>

      <div className="bill-row__details">
        <div className="bill-row__category">
          <CategoryIcon category={bill.category} />
          <span>{categoryLabel(bill.category)}</span>
        </div>
        <div className="bill-row__status">
          <BillStatusBadge bill={bill} />
        </div>
      </div>

      <Money amount={bill.amount} className="bill-row__amount" />

      <div className="bill-row__actions">
        {!isPaid && (
          <button type="button" className="button button--secondary bill-row__pay" onClick={() => onPay(bill)}>
            <Check aria-hidden="true" />
            Mark as paid
          </button>
        )}
        {!isPaid && (
          <button
            type="button"
            className="icon-button"
            onClick={() => onEdit(bill)}
            aria-label={`Edit ${bill.name}`}
          >
            <Pencil aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className="icon-button icon-button--danger"
          onClick={() => onDelete(bill)}
          aria-label={`Delete ${bill.name}`}
        >
          <Trash2 aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
