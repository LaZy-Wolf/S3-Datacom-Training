from datetime import date

from sqlalchemy import func, select

from app.calculations import describe_bill, describe_goal
from app.database import Base, SessionLocal, engine
from app.demo import DEMO_PASSWORD, DEMO_USERNAME, DemoDataBuilder
from app.models import Transaction


def print_summary(session, builder: DemoDataBuilder):
    transaction_count = session.scalar(select(func.count(Transaction.id)).where(Transaction.user_id == builder.user.id))
    bill_statuses = [describe_bill(bill, builder.today).status for bill in builder.bills]

    print(f"Demo user ready: {DEMO_USERNAME} / {DEMO_PASSWORD}")
    print(f"Accounts ({len(builder.accounts)}):")
    for account in builder.accounts.values():
        print(f"  {account.name:<20} {account.balance:>12,.2f}")
    print(f"Transactions: {transaction_count}")
    print("Goals:")
    for goal in builder.goals.values():
        summary = describe_goal(session, goal, builder.today)
        print(f"  {goal.name:<20} {summary.current_amount:>10,.2f} of {summary.target_amount:>10,.2f}  {summary.status}")
    print("Bills: " + ", ".join(f"{status} {bill_statuses.count(status)}" for status in ("paid", "overdue", "due_soon", "upcoming")))


def main():
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as session:
        builder = DemoDataBuilder(session, date.today())
        builder.build()
        print_summary(session, builder)


if __name__ == "__main__":
    main()
