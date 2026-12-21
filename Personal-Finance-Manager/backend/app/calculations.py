from datetime import date
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.constants import BUDGET_NEAR_LIMIT_RATIO, DUE_SOON_DAYS, SAVINGS_CATEGORY
from app.models import Bill, Goal, Transaction
from app.schemas import BillResponse, GoalResponse

ZERO = Decimal("0")


def first_day_of_month(day: date) -> date:
    return day.replace(day=1)


def shift_month(month_start: date, months: int) -> date:
    month_index = month_start.year * 12 + month_start.month - 1 + months
    return date(month_index // 12, month_index % 12 + 1, 1)


def month_key(month_start: date) -> str:
    return month_start.strftime("%Y-%m")


def month_label(month_start: date) -> str:
    return month_start.strftime("%b %Y")


def parse_month_key(key: str) -> date:
    year_text, month_text = key.split("-")
    return date(int(year_text), int(month_text), 1)


def percent_change(current: Decimal, previous: Decimal) -> float | None:
    if previous == 0:
        return None
    return round(float((current - previous) / previous * 100), 1)


def sum_transactions(
    session: Session,
    user_id: int,
    transaction_type: str,
    starts_on: date,
    ends_before: date,
    category: str | None = None,
) -> Decimal:
    query = select(func.coalesce(func.sum(Transaction.amount), 0)).where(
        Transaction.user_id == user_id,
        Transaction.transaction_type == transaction_type,
        Transaction.occurred_on >= starts_on,
        Transaction.occurred_on < ends_before,
    )
    if category is not None:
        query = query.where(Transaction.category == category)
    elif transaction_type == "expense":
        query = query.where(Transaction.category != SAVINGS_CATEGORY)
    return Decimal(session.scalar(query))


def describe_bill(bill: Bill, today: date) -> BillResponse:
    if bill.is_paid:
        status, days_until_due = "paid", None
    else:
        days_until_due = (bill.due_date - today).days
        if days_until_due < 0:
            status = "overdue"
        elif days_until_due <= DUE_SOON_DAYS:
            status = "due_soon"
        else:
            status = "upcoming"

    return BillResponse(
        id=bill.id,
        name=bill.name,
        description=bill.description,
        category=bill.category,
        amount=bill.amount,
        due_date=bill.due_date,
        is_paid=bill.is_paid,
        paid_on=bill.paid_on,
        paid_from_account_id=bill.paid_from_account_id,
        status=status,
        days_until_due=days_until_due,
    )


def savings_goal_status(current_amount: Decimal, target_amount: Decimal) -> str:
    return "completed" if current_amount >= target_amount else "in_progress"


def budget_goal_status(current_amount: Decimal, target_amount: Decimal) -> str:
    if current_amount > target_amount:
        return "over_budget"
    if current_amount >= target_amount * Decimal(str(BUDGET_NEAR_LIMIT_RATIO)):
        return "near_limit"
    return "on_track"


def describe_goal(session: Session, goal: Goal, today: date) -> GoalResponse:
    target_amount = Decimal(goal.target_amount)
    previous_amount = None
    change = None

    if goal.goal_type == "budget":
        this_month = first_day_of_month(today)
        last_month = shift_month(this_month, -1)
        next_month = shift_month(this_month, 1)
        current_amount = sum_transactions(session, goal.user_id, "expense", this_month, next_month, goal.category)
        previous_amount = sum_transactions(session, goal.user_id, "expense", last_month, this_month, goal.category)
        change = percent_change(current_amount, previous_amount)
        status = budget_goal_status(current_amount, target_amount)
    else:
        current_amount = Decimal(
            session.scalar(select(func.coalesce(func.sum(Transaction.amount), 0)).where(Transaction.goal_id == goal.id))
        )
        status = savings_goal_status(current_amount, target_amount)

    return GoalResponse(
        id=goal.id,
        name=goal.name,
        description=goal.description,
        goal_type=goal.goal_type,
        category=goal.category,
        target_amount=target_amount,
        deadline=goal.deadline,
        current_amount=current_amount,
        remaining_amount=max(target_amount - current_amount, ZERO),
        progress_percent=round(float(current_amount / target_amount * 100), 1),
        previous_amount=previous_amount,
        change_percent=change,
        status=status,
        created_at=goal.created_at,
    )
