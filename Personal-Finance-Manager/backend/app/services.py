from datetime import date
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Account, Bill, Goal, Transaction


def find_owned_or_404(session: Session, model, record_id: int, user_id: int):
    record = session.scalar(select(model).where(model.id == record_id, model.user_id == user_id))
    if record is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"{model.__name__} not found")
    return record


def signed_amount(transaction_type: str, amount: Decimal) -> Decimal:
    return amount if transaction_type == "income" else -amount


def record_transaction(
    session: Session,
    user_id: int,
    *,
    account_id: int,
    transaction_type: str,
    category: str,
    description: str,
    payment_method: str,
    amount: Decimal,
    occurred_on: date,
    goal_id: int | None = None,
    bill_id: int | None = None,
) -> Transaction:
    account = find_owned_or_404(session, Account, account_id, user_id)
    if goal_id is not None:
        find_owned_or_404(session, Goal, goal_id, user_id)

    transaction = Transaction(
        user_id=user_id,
        account_id=account.id,
        goal_id=goal_id,
        bill_id=bill_id,
        transaction_type=transaction_type,
        category=category,
        description=description,
        payment_method=payment_method,
        amount=amount,
        occurred_on=occurred_on,
    )
    account.balance = Decimal(account.balance) + signed_amount(transaction_type, Decimal(amount))
    session.add(transaction)
    return transaction


def remove_transaction(session: Session, transaction: Transaction) -> None:
    account = transaction.account
    account.balance = Decimal(account.balance) - signed_amount(transaction.transaction_type, Decimal(transaction.amount))
    if transaction.bill_id is not None:
        paid_bill = session.get(Bill, transaction.bill_id)
        paid_bill.is_paid = False
        paid_bill.paid_on = None
        paid_bill.paid_from_account_id = None
    session.delete(transaction)
