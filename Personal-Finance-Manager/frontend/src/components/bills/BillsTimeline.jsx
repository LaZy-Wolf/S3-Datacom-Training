import { CircleAlert } from "lucide-react";
import { formatCurrency, formatDate, toIsoDate } from "../../utils/format.js";
import { sumBillAmounts } from "./billGrouping.js";

const TIMELINE_DAY_COUNT = 14;
const SMALLEST_MARKER_SIZE = 14;
const LARGEST_MARKER_SIZE = 34;

const weekdayFormatter = new Intl.DateTimeFormat("en-IN", { weekday: "short" });
const monthFormatter = new Intl.DateTimeFormat("en-IN", { month: "short" });

function buildTimelineDays() {
  const today = new Date();
  return Array.from({ length: TIMELINE_DAY_COUNT }, (_, offset) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    return {
      offset,
      isoDate: toIsoDate(date),
      weekday: weekdayFormatter.format(date),
      dayOfMonth: date.getDate(),
      month: monthFormatter.format(date),
      isMonthStart: date.getDate() === 1,
    };
  });
}

function markerSizeFor(amount, largestAmount) {
  const share = largestAmount > 0 ? Math.sqrt(Number(amount) / largestAmount) : 0;
  return Math.round(SMALLEST_MARKER_SIZE + share * (LARGEST_MARKER_SIZE - SMALLEST_MARKER_SIZE));
}

function BillMarker({ bill, largestAmount, onPay }) {
  const size = markerSizeFor(bill.amount, largestAmount);
  const tone = bill.status === "overdue" ? "overdue" : bill.status === "due_soon" ? "soon" : "later";
  const dueText = bill.status === "overdue" ? "overdue since" : "due";

  return (
    <button
      type="button"
      className={`bills-timeline__marker bills-timeline__marker--${tone}`}
      style={{ "--marker-size": `${size}px` }}
      onClick={() => onPay(bill)}
      aria-label={`Pay ${bill.name}, ${formatCurrency(bill.amount)}, ${dueText} ${formatDate(bill.due_date)}`}
      title={`${bill.name}: ${formatCurrency(bill.amount)}`}
    />
  );
}

export default function BillsTimeline({ bills, onPay }) {
  const days = buildTimelineDays();
  const unpaidBills = bills.filter((bill) => bill.status !== "paid");
  const overdueBills = unpaidBills.filter((bill) => bill.days_until_due < 0);
  const windowBills = unpaidBills.filter(
    (bill) => bill.days_until_due >= 0 && bill.days_until_due < TIMELINE_DAY_COUNT,
  );
  const largestAmount = Math.max(0, ...[...overdueBills, ...windowBills].map((bill) => Number(bill.amount)));
  const windowTotal = sumBillAmounts(windowBills);

  const billsByOffset = windowBills.reduce((lookup, bill) => {
    (lookup[bill.days_until_due] ??= []).push(bill);
    return lookup;
  }, {});

  return (
    <section className="lit-glass bills-timeline" aria-labelledby="bills-timeline-title">
      <header className="bills-timeline__header">
        <div>
          <h2 id="bills-timeline-title" className="bills-timeline__title">
            Next 14 days
          </h2>
          <p className="bills-timeline__subtitle">
            {windowBills.length === 0
              ? "Nothing falls due in the next two weeks."
              : `${windowBills.length === 1 ? "1 bill" : `${windowBills.length} bills`} worth ${formatCurrency(
                  windowTotal,
                  { whole: true },
                )}. Bigger dots mean bigger bills.`}
          </p>
        </div>
        {overdueBills.length > 0 && (
          <p className="bills-timeline__overdue-note">
            <CircleAlert aria-hidden="true" />
            {overdueBills.length === 1 ? "1 bill overdue" : `${overdueBills.length} bills overdue`},{" "}
            {formatCurrency(sumBillAmounts(overdueBills), { whole: true })}
          </p>
        )}
      </header>

      <div className="bills-timeline__scroller">
        <ol className="bills-timeline__track">
          {overdueBills.length > 0 && (
            <li className="bills-timeline__day bills-timeline__day--overdue">
              <span className="bills-timeline__weekday">Late</span>
              <span className="bills-timeline__date">
                <CircleAlert aria-hidden="true" />
              </span>
              <span className="bills-timeline__markers">
                {overdueBills.map((bill) => (
                  <BillMarker key={bill.id} bill={bill} largestAmount={largestAmount} onPay={onPay} />
                ))}
              </span>
              <span className="bills-timeline__day-label">Overdue</span>
            </li>
          )}
          {days.map((day) => {
            const dayBills = billsByOffset[day.offset] ?? [];
            const isToday = day.offset === 0;
            return (
              <li
                key={day.isoDate}
                className={`bills-timeline__day${isToday ? " bills-timeline__day--today" : ""}${
                  dayBills.length ? " bills-timeline__day--busy" : ""
                }`}
                aria-current={isToday ? "date" : undefined}
              >
                <span className="bills-timeline__weekday">{isToday ? "Today" : day.weekday}</span>
                <time className="bills-timeline__date" dateTime={day.isoDate}>
                  {day.dayOfMonth}
                </time>
                <span className="bills-timeline__markers">
                  {dayBills.map((bill) => (
                    <BillMarker key={bill.id} bill={bill} largestAmount={largestAmount} onPay={onPay} />
                  ))}
                </span>
                <span className="bills-timeline__day-label">
                  {dayBills.length > 0
                    ? formatCurrency(sumBillAmounts(dayBills), { whole: true })
                    : day.isMonthStart || day.offset === 0
                      ? day.month
                      : ""}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
