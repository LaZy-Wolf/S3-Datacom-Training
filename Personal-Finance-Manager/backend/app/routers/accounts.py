from decimal import Decimal

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.database import get_database_session
from app.dependencies import get_current_user
from app.models import Account, Bill, User
from app.schemas import AccountCreate, AccountListResponse, AccountResponse, AccountUpdate
from app.services import find_owned_or_404

router = APIRouter(prefix="/api/accounts", tags=["Accounts"])


@router.get("", response_model=AccountListResponse)
def list_accounts(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    accounts = session.scalars(
        select(Account).where(Account.user_id == current_user.id).order_by(Account.created_at, Account.id)
    ).all()
    total_balance = sum((Decimal(account.balance) for account in accounts), Decimal("0"))
    return AccountListResponse(accounts=accounts, total_balance=total_balance)


@router.post("", response_model=AccountResponse, status_code=status.HTTP_201_CREATED)
def create_account(
    new_account: AccountCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    account = Account(
        user_id=current_user.id,
        name=new_account.name,
        account_type=new_account.account_type,
        institution=new_account.institution,
        last_four=new_account.last_four,
        balance=new_account.opening_balance,
        color=new_account.color,
    )
    session.add(account)
    session.commit()
    session.refresh(account)
    return account


@router.patch("/{account_id}", response_model=AccountResponse)
def update_account(
    account_id: int,
    changes: AccountUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    account = find_owned_or_404(session, Account, account_id, current_user.id)
    for field_name, value in changes.model_dump(exclude_unset=True).items():
        if field_name in ("name", "color") and value is None:
            continue
        setattr(account, field_name, value)
    session.commit()
    session.refresh(account)
    return account


@router.delete("/{account_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_account(
    account_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_database_session),
):
    account = find_owned_or_404(session, Account, account_id, current_user.id)
    session.execute(update(Bill).where(Bill.paid_from_account_id == account.id).values(paid_from_account_id=None))
    session.delete(account)
    session.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
