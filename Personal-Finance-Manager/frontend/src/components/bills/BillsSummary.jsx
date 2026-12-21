import { CircleAlert, CircleCheck } from "lucide-react";
import { currentMonthKey, formatMonthKey } from "../../utils/format.js";
import { AnimatedNumber } from "../Visuals.jsx";
import { sumBillAmounts } from "./billGrouping.js";

function pluralizeBills(count) {
  return count === 1 ? "1 bill" : `${count} bills`;
}

function summarizeBills(bills) {
  const monthKey = currentMonthKey();
  const dueThisWeek = bills.filter((bill) => bill.status === "due_soon");
  const overdue = bills.filter((bill) => bill.status === "overdue");
  const paidThisMonth = bills.filter((bill) => bill.status === "paid" && bill.paid_on?.startsWith(monthKey));

  return {
    dueThisWeekTotal: sumBillAmounts(dueThisWeek),
    dueThisWeekCount: dueThisWeek.length,
    overdueTotal: sumBillAmounts(overdue),
    overdueCount: overdue.length,
    paidThisMonthTotal: sumBillAmounts(paidThisMonth),
    paidThisMonthCount: paidThisMonth.length,
    monthKey,
  };
}

function OverdueFigure({ count, total }) {
  if (count === 0) {
    return (
      <>
        <p className="bills-summary__figure bills-summary__figure--calm">
          <CircleCheck aria-hidden="true" />
          None overdue
        </p>
        <p className="bills-summary__caption">Every bill is on time</p>
      </>
    );
  }

  return (
    <>
      <p className="bills-summary__figure bills-summary__figure--overdue">
        <AnimatedNumber value={total} />
      </p>
      <p className="bills-summary__caption bills-summary__caption--overdue">
        <CircleAlert aria-hidden="true" />
        {pluralizeBills(count)} past due
      </p>
    </>
  );
}

export default function BillsSummary({ bills }) {
  const summary = summarizeBills(bills);

  return (
    <section className="card bills-summary" aria-label="Bills summary">
      <div className="bills-summary__cell bills-summary__cell--due">
        <h2 className="bills-summary__label">Due in the next 7 days</h2>
        <p className="bills-summary__figure">
          <AnimatedNumber value={summary.dueThisWeekTotal} />
        </p>
        <p className="bills-summary__caption">
          {summary.dueThisWeekCount ? pluralizeBills(summary.dueThisWeekCount) : "Nothing due this week"}
        </p>
      </div>

      <div className={`bills-summary__cell${summary.overdueCount ? " bills-summary__cell--overdue" : ""}`}>
        <h2 className="bills-summary__label">Overdue</h2>
        <OverdueFigure count={summary.overdueCount} total={summary.overdueTotal} />
      </div>

      <div className="bills-summary__cell">
        <h2 className="bills-summary__label">Paid in {formatMonthKey(summary.monthKey)}</h2>
        <p className="bills-summary__figure">
          <AnimatedNumber value={summary.paidThisMonthTotal} />
        </p>
        <p className="bills-summary__caption">
          {summary.paidThisMonthCount ? pluralizeBills(summary.paidThisMonthCount) : "No bills paid yet"}
        </p>
      </div>
    </section>
  );
}
