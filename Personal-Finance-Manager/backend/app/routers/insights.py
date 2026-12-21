from collections import defaultdict
from datetime import date, timedelta
from decimal import Decimal

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.calculations import (
    ZERO,
    first_day_of_month,
    month_key,
    month_label,
    parse_month_key,
    percent_change,
    shift_month,
    sum_transactions,
)
from app.constants import SAVINGS_CATEGORY
from app.database import get_database_session
from app.dependencies import get_current_user
from app.models import Account, Bill, Transaction, User
from app.schemas import CategoryBreakdown, CategorySpend, MonthlyFlow, SummaryResponse

router = APIRouter(prefix="/api/insights", tags=["Insights"])

UPCOMING_BILLS_WINDOW_DAYS = 30
MONTH_KEY_PATTERN = r"^\d{4}-(0[1-9]|1[0-2])$"


def expense_by_category(session: Session, user_id: int, month_start: date) -> dict[str, Decimal]:
    rows = session.execute(
        select(Transaction.category, func.sum(Transaction.amount))
        .where(
            Transaction.user_id == user_id,
            Transaction.transaction_type == "expense",
            Transaction.category != SAVINGS_CATEGORY,
            Transaction.occurred_on >= month_start,
            Transaction.occurred_on < shift_month(month_start, 1),
        )
        .group_by(Transaction.category)
    ).all()
    return {category: Decimal(amount) for category, amount in rows}


@router.get("/summary", response_model=SummaryResponse)
def read_summary(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    today = date.today()
    this_month = first_day_of_month(today)
    last_month = shift_month(this_month, -1)
    next_month = shift_month(this_month, 1)

    balances = session.scalars(select(Account.balance).where(Account.user_id == current_user.id)).all()
    upcoming_amounts = session.scalars(
        select(Bill.amount).where(
            Bill.user_id == current_user.id,
            Bill.is_paid.is_(False),
            Bill.due_date <= today + timedelta(days=UPCOMING_BILLS_WINDOW_DAYS),
        )
    ).all()

    def month_total(transaction_type: str, starts_on: date, ends_before: date) -> Decimal:
        return sum_transactions(session, current_user.id, transaction_type, starts_on, ends_before)

    month_income = month_total("income", this_month, next_month)
    month_expense = month_total("expense", this_month, next_month)

    return SummaryResponse(
        total_balance=sum(balances, ZERO),
        account_count=len(balances),
        month_income=month_income,
        month_expense=month_expense,
        previous_month_income=month_total("income", last_month, this_month),
        previous_month_expense=month_total("expense", last_month, this_month),
        net_this_month=month_income - month_expense,
        upcoming_bills_total=sum(upcoming_amounts, ZERO),
        upcoming_bills_count=len(upcoming_amounts),
    )


@router.get("/monthly", response_model=list[MonthlyFlow])
def read_monthly_flow(
    months: int = Query(default=12, ge=1, le=36),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    this_month = first_day_of_month(date.today())
    month_starts = [shift_month(this_month, offset) for offset in range(-(months - 1), 1)]

    rows = session.execute(
        select(Transaction.occurred_on, Transaction.transaction_type, Transaction.amount).where(
            Transaction.user_id == current_user.id,
            Transaction.category != SAVINGS_CATEGORY,
            Transaction.occurred_on >= month_starts[0],
            Transaction.occurred_on < shift_month(this_month, 1),
        )
    ).all()

    totals = defaultdict(lambda: {"income": ZERO, "expense": ZERO})
    for occurred_on, transaction_type, amount in rows:
        totals[first_day_of_month(occurred_on)][transaction_type] += Decimal(amount)

    return [
        MonthlyFlow(
            month=month_key(month_start),
            label=month_label(month_start),
            income=totals[month_start]["income"],
            expense=totals[month_start]["expense"],
        )
        for month_start in month_starts
    ]


@router.get("/categories", response_model=CategoryBreakdown)
def read_category_breakdown(
    month: str | None = Query(default=None, pattern=MONTH_KEY_PATTERN),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    month_start = parse_month_key(month) if month else first_day_of_month(date.today())
    current_spend = expense_by_category(session, current_user.id, month_start)
    previous_spend = expense_by_category(session, current_user.id, shift_month(month_start, -1))
    total = sum(current_spend.values(), ZERO)
    previous_total = sum(previous_spend.values(), ZERO)
    spent_categories = set(current_spend) | set(previous_spend)

    def share_of_total(amount: Decimal) -> float:
        return round(float(amount / total * 100), 1) if total else 0.0

    categories = [
        CategorySpend(
            category=category,
            amount=current_spend.get(category, ZERO),
            previous_amount=previous_spend.get(category, ZERO),
            change_percent=percent_change(current_spend.get(category, ZERO), previous_spend.get(category, ZERO)),
            share_percent=share_of_total(current_spend.get(category, ZERO)),
        )
        for category in sorted(
            spent_categories,
            key=lambda category: (-current_spend.get(category, ZERO), -previous_spend.get(category, ZERO), category),
        )
    ]
    return CategoryBreakdown(
        month=month_key(month_start), total=total, previous_total=previous_total, categories=categories
    )
