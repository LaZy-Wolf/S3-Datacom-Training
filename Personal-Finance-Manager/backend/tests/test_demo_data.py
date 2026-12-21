from datetime import date
from decimal import Decimal

import pytest
from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.calculations import describe_bill, describe_goal, shift_month, sum_transactions
from app.database import Base
from app.demo import ACCOUNT_PLANS, DEMO_USERNAME, DemoDataBuilder, seed_demo_account_if_missing
from app.models import Transaction, User
from app.services import signed_amount

DEMO_TODAY = date(2026, 12, 21)


@pytest.fixture
def session_factory():
    test_engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(bind=test_engine)
    yield sessionmaker(bind=test_engine, autoflush=False, autocommit=False)
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture
def demo(session_factory):
    session = session_factory()
    builder = DemoDataBuilder(session, DEMO_TODAY)
    builder.build()
    yield session, builder
    session.close()


def test_account_balances_equal_opening_balance_plus_transactions(demo):
    session, builder = demo
    assert len(builder.accounts) == 6
    for plan in ACCOUNT_PLANS:
        account = builder.accounts[plan.key]
        movements = session.scalars(select(Transaction).where(Transaction.account_id == account.id)).all()
        expected_balance = plan.opening_balance + sum(
            (signed_amount(movement.transaction_type, Decimal(movement.amount)) for movement in movements), Decimal("0")
        )
        assert Decimal(account.balance) == expected_balance
    assert builder.accounts["credit_card"].balance < 0


def test_history_is_large_and_current_month_has_spending(demo):
    session, builder = demo
    transaction_count = session.scalar(select(func.count(Transaction.id)).where(Transaction.user_id == builder.user.id))
    assert 550 <= transaction_count <= 750
    this_month = DEMO_TODAY.replace(day=1)
    assert sum_transactions(session, builder.user.id, "expense", this_month, shift_month(this_month, 1)) > 20000


def test_goals_cover_completed_savings_and_every_budget_state(demo):
    session, builder = demo
    statuses = [describe_goal(session, goal, DEMO_TODAY) for goal in builder.goals.values()]
    savings_statuses = [goal.status for goal in statuses if goal.goal_type == "savings"]
    budget_statuses = [goal.status for goal in statuses if goal.goal_type == "budget"]
    assert len(savings_statuses) == 3
    assert savings_statuses.count("completed") == 1
    assert sorted(budget_statuses) == ["near_limit", "on_track", "on_track", "over_budget"]


def test_bills_include_overdue_and_due_this_week(demo):
    _, builder = demo
    statuses = [describe_bill(bill, DEMO_TODAY).status for bill in builder.bills]
    assert statuses.count("overdue") >= 1
    assert statuses.count("due_soon") >= 2
    assert statuses.count("paid") > 0


def test_startup_seeding_runs_only_once_and_respects_the_setting(session_factory, monkeypatch):
    monkeypatch.setenv("SEED_DEMO_DATA", "false")
    assert seed_demo_account_if_missing(session_factory, DEMO_TODAY) is False

    monkeypatch.setenv("SEED_DEMO_DATA", "true")
    assert seed_demo_account_if_missing(session_factory, DEMO_TODAY) is True
    assert seed_demo_account_if_missing(session_factory, DEMO_TODAY) is False

    with session_factory() as session:
        assert session.scalar(select(func.count(User.id)).where(User.username == DEMO_USERNAME)) == 1
