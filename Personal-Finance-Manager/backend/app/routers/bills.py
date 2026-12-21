from datetime import date, timedelta
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.calculations import describe_bill
from app.database import get_database_session
from app.dependencies import get_current_user
from app.models import Bill, User
from app.schemas import BillCreate, BillPayment, BillResponse, BillUpdate
from app.services import find_owned_or_404, record_transaction

router = APIRouter(prefix="/api/bills", tags=["Bills"])

REQUIRED_BILL_FIELDS = ("name", "category", "amount", "due_date")
BILL_ALREADY_PAID_MESSAGE = "This bill is already paid"


def find_unpaid_bill_or_409(session: Session, bill_id: int, user_id: int) -> Bill:
    bill = find_owned_or_404(session, Bill, bill_id, user_id)
    if bill.is_paid:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=BILL_ALREADY_PAID_MESSAGE)
    return bill


@router.get("", response_model=list[BillResponse])
def list_bills(
    bill_status: Literal["all", "unpaid", "paid"] = Query(default="all", alias="status"),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    today = date.today()
    owned_bills = select(Bill).where(Bill.user_id == current_user.id)
    unpaid_bills = []
    paid_bills = []
    if bill_status in ("all", "unpaid"):
        unpaid_bills = session.scalars(
            owned_bills.where(Bill.is_paid.is_(False)).order_by(Bill.due_date, Bill.id)
        ).all()
    if bill_status in ("all", "paid"):
        paid_bills = session.scalars(
            owned_bills.where(Bill.is_paid.is_(True)).order_by(Bill.paid_on.desc(), Bill.id.desc())
        ).all()
    return [describe_bill(bill, today) for bill in [*unpaid_bills, *paid_bills]]


@router.get("/reminders", response_model=list[BillResponse])
def list_bill_reminders(
    within_days: int = Query(default=7, ge=0, le=365),
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    today = date.today()
    bills = session.scalars(
        select(Bill)
        .where(
            Bill.user_id == current_user.id,
            Bill.is_paid.is_(False),
            Bill.due_date <= today + timedelta(days=within_days),
        )
        .order_by(Bill.due_date, Bill.id)
    ).all()
    return [describe_bill(bill, today) for bill in bills]


@router.post("", response_model=BillResponse, status_code=status.HTTP_201_CREATED)
def create_bill(
    new_bill: BillCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    bill = Bill(user_id=current_user.id, **new_bill.model_dump())
    session.add(bill)
    session.commit()
    session.refresh(bill)
    return describe_bill(bill, date.today())


@router.patch("/{bill_id}", response_model=BillResponse)
def update_bill(
    bill_id: int,
    changes: BillUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    bill = find_unpaid_bill_or_409(session, bill_id, current_user.id)
    for field_name, value in changes.model_dump(exclude_unset=True).items():
        if field_name in REQUIRED_BILL_FIELDS and value is None:
            continue
        setattr(bill, field_name, value)
    session.commit()
    session.refresh(bill)
    return describe_bill(bill, date.today())


@router.delete("/{bill_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_bill(
    bill_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    bill = find_owned_or_404(session, Bill, bill_id, current_user.id)
    session.delete(bill)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{bill_id}/pay", response_model=BillResponse)
def pay_bill(
    bill_id: int,
    payment: BillPayment,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    bill = find_unpaid_bill_or_409(session, bill_id, current_user.id)
    paid_on = payment.paid_on or date.today()
    record_transaction(
        session,
        current_user.id,
        account_id=payment.account_id,
        transaction_type="expense",
        category=bill.category,
        description=bill.name,
        payment_method="bank_transfer",
        amount=bill.amount,
        occurred_on=paid_on,
        bill_id=bill.id,
    )
    bill.is_paid = True
    bill.paid_on = paid_on
    bill.paid_from_account_id = payment.account_id
    session.commit()
    session.refresh(bill)
    return describe_bill(bill, date.today())
