import { CalendarClock, CircleAlert, CircleCheck, Clock } from "lucide-react";
import { describeDueDate, formatDayMonth } from "../../utils/format.js";

const STATUS_APPEARANCE = {
  overdue: { className: "badge badge--expense", icon: CircleAlert },
  due_soon: { className: "badge badge--warning", icon: Clock },
  upcoming: { className: "badge", icon: CalendarClock },
  paid: { className: "badge badge--income", icon: CircleCheck },
};

export default function BillStatusBadge({ bill }) {
  const appearance = STATUS_APPEARANCE[bill.status] ?? STATUS_APPEARANCE.upcoming;
  const StatusIcon = appearance.icon;
  const label = bill.status === "paid" ? `Paid ${formatDayMonth(bill.paid_on)}` : describeDueDate(bill.days_until_due);

  return (
    <span className={appearance.className}>
      <StatusIcon aria-hidden="true" />
      {label}
    </span>
  );
}
