import csv
import io
from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session, selectinload

from app.database import get_database_session
from app.dependencies import get_current_user
from app.models import Transaction, User
from app.schemas import TransactionCreate, TransactionPage, TransactionResponse
from app.services import find_owned_or_404, record_transaction, remove_transaction

router = APIRouter(prefix="/api/transactions", tags=["Transactions"])

SPREADSHEET_FORMULA_PREFIXES = ("=", "+", "-", "@")
CSV_COLUMNS = ("Date", "Description", "Category", "Type", "Account", "Payment method", "Goal", "Amount")


class TransactionFilters:
    def __init__(
        self,
        transaction_type: Literal["income", "expense"] | None = None,
        account_id: int | None = None,
        category: str | None = None,
        search: str | None = Query(default=None, max_length=120),
        date_from: date | None = None,
        date_to: date | None = None,
    ):
        self.transaction_type = transaction_type
        self.account_id = account_id
        self.category = category
        self.search = search.strip() if search else None
        self.date_from = date_from
        self.date_to = date_to

    def apply(self, query: Select, user_id: int) -> Select:
        query = query.where(Transaction.user_id == user_id)
        if self.transaction_type:
            query = query.where(Transaction.transaction_type == self.transaction_type)
        if self.account_id is not None:
            query = query.where(Transaction.account_id == self.account_id)
        if self.category:
            query = query.where(Transaction.category == self.category)
        if self.search:
            query = query.where(func.lower(Transaction.description).contains(self.search.lower(), autoescape=True))
        if self.date_from:
            query = query.where(Transaction.occurred_on >= self.date_from)
        if self.date_to:
            query = query.where(Transaction.occurred_on <= self.date_to)
        return query


def describe_transaction(transaction: Transaction) -> TransactionResponse:
    return TransactionResponse(
        id=transaction.id,
        account_id=transaction.account_id,
        account_name=transaction.account.name,
        goal_id=transaction.goal_id,
        goal_name=transaction.goal.name if transaction.goal else None,
        bill_id=transaction.bill_id,
        transaction_type=transaction.transaction_type,
        category=transaction.category,
        description=transaction.description,
        payment_method=transaction.payment_method,
        amount=transaction.amount,
        occurred_on=transaction.occurred_on,
        created_at=transaction.created_at,
    )


def filtered_transactions_query(filters: TransactionFilters, user_id: int) -> Select:
    query = select(Transaction).options(selectinload(Transaction.account), selectinload(Transaction.goal))
    return filters.apply(query, user_id).order_by(Transaction.occurred_on.desc(), Transaction.id.desc())


LABEL_OVERRIDES = {"upi": "UPI"}


def readable_label(value: str) -> str:
    return LABEL_OVERRIDES.get(value, value.replace("_", " ").capitalize())


def safe_spreadsheet_text(value: str) -> str:
    return f"'{value}" if value.startswith(SPREADSHEET_FORMULA_PREFIXES) else value


@router.get("", response_model=TransactionPage)
def list_transactions(
    filters: TransactionFilters = Depends(),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    total_count = session.scalar(filters.apply(select(func.count(Transaction.id)), current_user.id))
    transactions = session.scalars(
        filtered_transactions_query(filters, current_user.id).limit(limit).offset(offset)
    ).all()
    return TransactionPage(items=[describe_transaction(transaction) for transaction in transactions], total_count=total_count)


@router.get("/export")
def export_transactions(
    filters: TransactionFilters = Depends(),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    transactions = session.scalars(filtered_transactions_query(filters, current_user.id)).all()

    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(CSV_COLUMNS)
    for transaction in transactions:
        writer.writerow(
            (
                transaction.occurred_on.isoformat(),
                safe_spreadsheet_text(transaction.description),
                readable_label(transaction.category),
                readable_label(transaction.transaction_type),
                safe_spreadsheet_text(transaction.account.name),
                readable_label(transaction.payment_method),
                safe_spreadsheet_text(transaction.goal.name) if transaction.goal else "",
                f"{transaction.amount:.2f}",
            )
        )

    return Response(
        content=buffer.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="transactions.csv"'},
    )


@router.post("", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
def create_transaction(
    new_transaction: TransactionCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    transaction = record_transaction(session, current_user.id, **new_transaction.model_dump())
    session.commit()
    session.refresh(transaction)
    return describe_transaction(transaction)


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    transaction_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    transaction = find_owned_or_404(session, Transaction, transaction_id, current_user.id)
    remove_transaction(session, transaction)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
