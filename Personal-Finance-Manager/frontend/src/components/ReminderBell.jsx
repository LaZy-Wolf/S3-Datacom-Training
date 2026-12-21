import { Bell } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BILLS_CHANGED_EVENT, fetchBillReminders } from "../api/bills.js";
import { describeDueDate } from "../utils/format.js";
import { Money } from "./Feedback.jsx";

export default function ReminderBell() {
  const [reminders, setReminders] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    let isCancelled = false;

    function loadReminders() {
      fetchBillReminders(7)
        .then((dueBills) => {
          if (!isCancelled) setReminders(dueBills);
        })
        .catch(() => {});
    }

    loadReminders();
    setIsOpen(false);
    window.addEventListener(BILLS_CHANGED_EVENT, loadReminders);
    return () => {
      isCancelled = true;
      window.removeEventListener(BILLS_CHANGED_EVENT, loadReminders);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handlePointerDown(event) {
      if (!containerRef.current.contains(event.target)) setIsOpen(false);
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const overdueCount = reminders.filter((bill) => bill.status === "overdue").length;
  const buttonLabel = reminders.length
    ? `Bill reminders, ${reminders.length} need attention`
    : "Bill reminders, nothing due this week";

  return (
    <div className="reminder-bell" ref={containerRef}>
      <button
        type="button"
        className="icon-button reminder-bell__button"
        aria-label={buttonLabel}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Bell aria-hidden="true" />
        {reminders.length > 0 && (
          <span className={overdueCount ? "reminder-bell__count reminder-bell__count--overdue" : "reminder-bell__count"}>
            {reminders.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="reminder-bell__popover" role="dialog" aria-label="Bill reminders">
          <div className="reminder-bell__header">
            <h2>Bills due soon</h2>
            <span>Next 7 days</span>
          </div>
          {reminders.length === 0 ? (
            <p className="reminder-bell__empty">You are all caught up. Nothing is due this week.</p>
          ) : (
            <ul className="reminder-bell__list">
              {reminders.map((bill) => (
                <li key={bill.id} className="reminder-bell__item">
                  <div>
                    <p className="reminder-bell__name">{bill.name}</p>
                    <p
                      className={
                        bill.status === "overdue" ? "reminder-bell__due reminder-bell__due--overdue" : "reminder-bell__due"
                      }
                    >
                      {describeDueDate(bill.days_until_due)}
                    </p>
                  </div>
                  <Money amount={bill.amount} />
                </li>
              ))}
            </ul>
          )}
          <Link className="reminder-bell__link" to="/bills">
            View all bills
          </Link>
        </div>
      )}
    </div>
  );
}
