import { CalendarCheck, CircleAlert } from "lucide-react";
import { categoryLabel } from "../../constants/finance.js";
import { EmptyState, Money, Skeleton } from "../Feedback.jsx";
import { describeDueDate, parseIsoDate } from "../../utils/format.js";
import DashboardPanel, { ResourceContent } from "./DashboardPanel.jsx";

const VISIBLE_BILL_COUNT = 5;
const shortMonthFormatter = new Intl.DateTimeFormat("en-IN", { month: "short" });

function DateBubble({ isoDate }) {
  const date = parseIsoDate(isoDate);

  return (
    <time className="dashboard-timeline__bubble" dateTime={isoDate}>
      <span className="dashboard-timeline__day">{date.getDate()}</span>
      <span className="dashboard-timeline__month">{shortMonthFormatter.format(date)}</span>
    </time>
  );
}

function BillTimelineItem({ bill }) {
  const isOverdue = bill.status === "overdue";

  return (
    <li className={`dashboard-timeline__item dashboard-timeline__item--${bill.status}`}>
      <DateBubble isoDate={bill.due_date} />
      <span className="dashboard-timeline__body">
        <span className="dashboard-timeline__headline">
          <span className="dashboard-timeline__name">{bill.name}</span>
          <Money amount={bill.amount} whole className="dashboard-timeline__amount" />
        </span>
        <span className="dashboard-timeline__status">
          {isOverdue && <CircleAlert aria-hidden="true" />}
          {describeDueDate(bill.days_until_due)}
          <span className="dashboard-timeline__category"> · {categoryLabel(bill.category)}</span>
        </span>
      </span>
    </li>
  );
}

function TimelineSkeleton() {
  return (
    <ol className="dashboard-timeline" aria-busy="true" aria-label="Loading bills">
      {[0, 1, 2, 3].map((placeholder) => (
        <li key={placeholder} className="dashboard-timeline__item">
          <Skeleton width={44} height={44} radius="var(--radius-pill)" />
          <span className="dashboard-timeline__body">
            <Skeleton width="70%" height={14} />
            <Skeleton width="45%" height={12} />
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function UpcomingBills({ billsResource, staggerIndex }) {
  return (
    <DashboardPanel
      area="bills"
      title="Upcoming bills"
      subtitle="Unpaid, soonest first"
      linkTo="/bills"
      linkLabel="All bills"
      staggerIndex={staggerIndex}
    >
      <ResourceContent resource={billsResource} skeleton={<TimelineSkeleton />}>
        {(bills) =>
          bills.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="You are all caught up"
              message="Bills you add will be listed here until they are paid."
            />
          ) : (
            <ol className="dashboard-timeline">
              {bills.slice(0, VISIBLE_BILL_COUNT).map((bill) => (
                <BillTimelineItem key={bill.id} bill={bill} />
              ))}
            </ol>
          )
        }
      </ResourceContent>
    </DashboardPanel>
  );
}
