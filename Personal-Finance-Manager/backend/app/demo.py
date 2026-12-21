import os
import random
from dataclasses import dataclass
from datetime import date, timedelta
from decimal import ROUND_CEILING, ROUND_FLOOR, Decimal

from sqlalchemy import delete, func, select

from app.calculations import first_day_of_month, shift_month, sum_transactions
from app.database import SessionLocal
from app.models import Account, Bill, Goal, Transaction, User
from app.security import hash_password
from app.services import record_transaction

DEMO_USERNAME = "demo"
DEMO_PASSWORD = "Demo2026"
MONTHS_OF_HISTORY = 14
ORDINARY_MONTH_LAST_DAY = 28
RANDOM_SEED = 2026
APPRAISAL_MONTH_OFFSET = -6
BONUS_MONTH_OFFSET = -6
GOA_TRIP_MONTH_OFFSET = -3
LAPTOP_PURCHASE_MONTH_OFFSET = -10
RECENT_MONTHS_OFFSET = -2


@dataclass(frozen=True)
class AccountPlan:
    key: str
    name: str
    account_type: str
    institution: str | None
    last_four: str | None
    opening_balance: Decimal
    color: str


ACCOUNT_PLANS = (
    AccountPlan("salary", "ICICI Salary", "savings", "ICICI Bank", "3307", Decimal("48000"), "graphite"),
    AccountPlan("savings", "HDFC Savings", "savings", "HDFC Bank", "4821", Decimal("125000"), "ocean"),
    AccountPlan("deposit", "SBI Fixed Deposit", "savings", "State Bank of India", "7719", Decimal("250000"), "plum"),
    AccountPlan("credit_card", "Axis Magnus Card", "credit_card", "Axis Bank", "9012", Decimal("0"), "ember"),
    AccountPlan("cash", "Cash", "cash", None, None, Decimal("7000"), "sand"),
    AccountPlan("wallet", "Paytm Wallet", "wallet", "Paytm", "5530", Decimal("4500"), "lime"),
)


@dataclass(frozen=True)
class SpendingPattern:
    category: str
    descriptions: tuple[str, ...]
    visits_per_month: tuple[int, int]
    amount_range: tuple[int, int]
    payment_methods: tuple[str, ...]


SPENDING_PATTERNS = (
    SpendingPattern(
        "groceries",
        ("BigBasket order", "DMart groceries", "Blinkit order", "Zepto quick delivery", "Reliance Fresh", "Nature's Basket"),
        (5, 7),
        (450, 2600),
        ("upi", "card"),
    ),
    SpendingPattern(
        "dining",
        ("Swiggy order", "Zomato order", "Cafe Coffee Day", "Chai Point", "Lunch at Meghana Foods", "Dinner at Truffles"),
        (6, 9),
        (180, 1500),
        ("upi", "card"),
    ),
    SpendingPattern(
        "transport",
        ("Uber ride", "Ola ride", "Namma Metro recharge", "Petrol at Indian Oil", "Rapido bike taxi"),
        (6, 9),
        (90, 1800),
        ("upi", "card"),
    ),
    SpendingPattern("transport", ("Auto rickshaw", "Parking at Phoenix Mall"), (2, 4), (40, 220), ("cash",)),
    SpendingPattern(
        "shopping",
        ("Amazon order", "Myntra order", "Flipkart order", "Decathlon", "Ikea home goods", "Nykaa order"),
        (1, 3),
        (600, 4200),
        ("card", "upi"),
    ),
    SpendingPattern(
        "health",
        ("Apollo Pharmacy", "Practo consultation", "1mg medicines", "Dental cleaning at Clove"),
        (0, 2),
        (250, 2200),
        ("upi", "card"),
    ),
    SpendingPattern(
        "entertainment",
        ("PVR movie night", "BookMyShow concert tickets", "Bowling at Smaaash", "Board game cafe"),
        (1, 2),
        (300, 1600),
        ("upi", "card"),
    ),
)

CURRENT_MONTH_ESSENTIALS = (
    ("groceries", "BigBasket monthly stock-up", 3150, "card"),
    ("dining", "Team dinner at Toit", 2380, "card"),
    ("shopping", "Myntra winter jackets", 3890, "card"),
    ("dining", "Zomato order", 1460, "upi"),
    ("transport", "Uber to airport", 1240, "upi"),
    ("dining", "Birthday brunch at Smoke House Deli", 3650, "card"),
    ("groceries", "DMart groceries", 1870, "upi"),
    ("shopping", "Amazon order", 1640, "card"),
    ("dining", "Swiggy order", 1120, "upi"),
    ("transport", "Namma Metro recharge", 500, "upi"),
)

FREELANCE_PROJECTS = (
    "Freelance: website redesign for a Pune bakery",
    "Freelance: mobile app screens",
    "Freelance: logo and branding",
    "Freelance: analytics dashboard",
)

GOA_TRIP_EXPENSES = (
    ("IndiGo flight to Goa", 11200, "card", 8),
    ("Beach villa in Morjim", 16800, "card", 9),
    ("Scooter rental in Goa", 2100, "upi", 10),
    ("Seafood dinner at Fisherman's Wharf", 3400, "upi", 11),
    ("Goa trip souvenirs", 1850, "upi", 12),
)


@dataclass(frozen=True)
class RecurringBill:
    name: str
    description: str
    category: str
    amount_range: tuple[int, int]
    days_from_today: int
    paid_this_cycle: bool
    payer_key: str


RECURRING_BILLS = (
    RecurringBill("Society maintenance", "Prestige Lakeside apartment", "housing", (2500, 2500), -12, True, "salary"),
    RecurringBill("Cult.fit membership", "Elite pass, all centres", "health", (1499, 1499), -8, True, "salary"),
    RecurringBill("BESCOM electricity", "Monthly electricity bill", "utilities", (1400, 2700), -3, False, "salary"),
    RecurringBill("Airtel broadband", "200 Mbps fibre plan", "utilities", (1179, 1179), 2, False, "salary"),
    RecurringBill("Jio postpaid", "Family plan with two add-ons", "utilities", (599, 749), 5, False, "salary"),
    RecurringBill("BWSSB water", "Water and sanitation charge", "utilities", (420, 680), 12, False, "salary"),
    RecurringBill("Netflix", "Premium plan", "subscriptions", (649, 649), 17, False, "credit_card"),
)

ONE_OFF_BILLS = (
    ("Term insurance premium", "HDFC Life Click 2 Protect", "insurance", 14500, 24),
    ("Car insurance renewal", "Acko comprehensive cover", "insurance", 8900, 33),
)

BUDGET_PLANS = (
    ("Eating out", "dining", "over"),
    ("Shopping", "shopping", "near"),
    ("Groceries", "groceries", "on_track"),
    ("Getting around", "transport", "on_track"),
)

BUDGET_SPENDING_RATIO = {"over": Decimal("1.12"), "near": Decimal("0.9"), "on_track": Decimal("0.55")}

SAVINGS_GOAL_PLANS = (
    ("goa", "Goa trip", "Four days in North Goa with college friends", Decimal("1"), GOA_TRIP_MONTH_OFFSET),
    ("emergency", "Emergency fund", "Six months of living expenses", Decimal("0.6"), 8),
    ("europe", "Europe trip 2027", "Two weeks across Italy and Switzerland", Decimal("0.3"), 11),
)


def round_to_hundred(amount: Decimal, rounding: str) -> Decimal:
    return (amount / 100).quantize(Decimal("1"), rounding=rounding) * 100


def shift_date_by_months(day: date, months: int) -> date:
    return shift_month(first_day_of_month(day), months).replace(day=min(day.day, ORDINARY_MONTH_LAST_DAY))


class DemoDataBuilder:
    def __init__(self, session, today: date):
        self.session = session
        self.today = today
        self.random_generator = random.Random(RANDOM_SEED)
        self.this_month = first_day_of_month(today)
        self.history_starts_on = shift_month(self.this_month, -(MONTHS_OF_HISTORY - 1))
        self.planned_transactions = []
        self.user = None
        self.accounts = {}
        self.goals = {}
        self.bills = []

    def months(self):
        for offset in range(-(MONTHS_OF_HISTORY - 1), 1):
            yield offset, shift_month(self.this_month, offset)

    def last_day_available(self, month_start: date) -> int:
        return self.today.day if month_start == self.this_month else ORDINARY_MONTH_LAST_DAY

    def random_day(self, month_start: date) -> date:
        return month_start.replace(day=self.random_generator.randint(1, self.last_day_available(month_start)))

    def random_amount(self, amount_range: tuple[int, int]) -> Decimal:
        return Decimal(self.random_generator.randint(*amount_range))

    def plan(self, account_key, transaction_type, category, description, payment_method, amount, occurred_on, goal_key=None):
        if occurred_on > self.today or occurred_on < self.history_starts_on:
            return
        self.planned_transactions.append(
            {
                "account_key": account_key,
                "transaction_type": transaction_type,
                "category": category,
                "description": description,
                "payment_method": payment_method,
                "amount": Decimal(amount),
                "occurred_on": occurred_on,
                "goal_key": goal_key,
            }
        )

    def remove_existing_demo_user(self):
        existing_user = self.session.scalar(select(User).where(User.username == DEMO_USERNAME))
        if existing_user is None:
            return
        for model in (Transaction, Bill, Goal, Account):
            self.session.execute(delete(model).where(model.user_id == existing_user.id))
        self.session.delete(existing_user)
        self.session.flush()

    def create_user(self):
        self.user = User(username=DEMO_USERNAME, password_hash=hash_password(DEMO_PASSWORD))
        self.session.add(self.user)
        self.session.flush()

    def create_accounts(self):
        for plan in ACCOUNT_PLANS:
            account = Account(
                user_id=self.user.id,
                name=plan.name,
                account_type=plan.account_type,
                institution=plan.institution,
                last_four=plan.last_four,
                balance=plan.opening_balance,
                color=plan.color,
            )
            self.session.add(account)
            self.accounts[plan.key] = account
        self.session.flush()

    def create_goals(self):
        for key, name, description, _, deadline_offset in SAVINGS_GOAL_PLANS:
            self.goals[key] = Goal(
                user_id=self.user.id,
                name=name,
                description=description,
                goal_type="savings",
                target_amount=Decimal("1"),
                deadline=shift_month(self.this_month, deadline_offset).replace(day=ORDINARY_MONTH_LAST_DAY),
            )
        for name, category, _ in BUDGET_PLANS:
            self.goals[category] = Goal(
                user_id=self.user.id, name=name, goal_type="budget", category=category, target_amount=Decimal("1")
            )
        self.session.add_all(self.goals.values())
        self.session.flush()

    def account_for(self, payment_method: str, amount: Decimal, month_offset: int) -> tuple[str, str]:
        is_recent = month_offset >= RECENT_MONTHS_OFFSET
        if payment_method == "cash":
            return ("cash", "cash") if is_recent else ("salary", "upi")
        if payment_method == "card":
            return ("credit_card", "card") if month_offset >= -1 else ("salary", "card")
        if amount < 300 and is_recent:
            return "wallet", "upi"
        return "salary", "upi"

    def plan_income(self, month_offset: int, month_start: date):
        salary = Decimal("86000") if month_offset >= APPRAISAL_MONTH_OFFSET else Decimal("78000")
        salary_label = f"Salary for {shift_month(month_start, -1).strftime('%B')}"
        self.plan("salary", "income", "salary", salary_label, "bank_transfer", salary, month_start)

        if month_offset == BONUS_MONTH_OFFSET:
            self.plan("savings", "income", "salary", "Annual performance bonus", "bank_transfer", 72000, month_start.replace(day=15))

        if self.random_generator.random() < 0.5:
            project = self.random_generator.choice(FREELANCE_PROJECTS)
            amount = Decimal(self.random_generator.randrange(9000, 28000, 500))
            self.plan("savings", "income", "freelance", project, "bank_transfer", amount, self.random_day(month_start))

        if month_start.month in (3, 6, 9, 12):
            self.plan("deposit", "income", "investments", "Fixed deposit interest", "bank_transfer", self.random_amount((4200, 4600)), month_start)

        if self.random_generator.random() < 0.2:
            self.plan("savings", "income", "investments", "Mutual fund dividend", "bank_transfer", self.random_amount((800, 2400)), self.random_day(month_start))

        if self.random_generator.random() < 0.25:
            self.plan("salary", "income", "refunds", "Amazon refund", "upi", self.random_amount((400, 2200)), self.random_day(month_start))

    def plan_fixed_expenses(self, month_offset: int, month_start: date):
        self.plan("salary", "expense", "housing", "House rent", "bank_transfer", 22000, month_start.replace(day=3))
        self.plan("salary", "expense", "subscriptions", "Spotify Premium", "upi", 119, month_start.replace(day=12))
        if month_offset == -7:
            self.plan("salary", "expense", "subscriptions", "Amazon Prime annual", "card", 1499, month_start.replace(day=18))
        if month_offset in (-11, -4):
            self.plan("salary", "expense", "education", "Udemy course", "card", 499, month_start.replace(day=20))
        if month_offset in (-12, -6, -1):
            self.plan("salary", "expense", "travel", "IRCTC train tickets home", "upi", self.random_amount((1400, 2600)), month_start.replace(day=22))

    def plan_variable_spending(self, month_offset: int, month_start: date):
        for pattern in SPENDING_PATTERNS:
            for _ in range(self.random_generator.randint(*pattern.visits_per_month)):
                requested_method = self.random_generator.choice(pattern.payment_methods)
                amount = self.random_amount(pattern.amount_range)
                account_key, payment_method = self.account_for(requested_method, amount, month_offset)
                description = self.random_generator.choice(pattern.descriptions)
                self.plan(account_key, "expense", pattern.category, description, payment_method, amount, self.random_day(month_start))

    def plan_current_month_essentials(self):
        for position, (category, description, amount, payment_method) in enumerate(CURRENT_MONTH_ESSENTIALS):
            day = 1 + position * (self.today.day - 1) // len(CURRENT_MONTH_ESSENTIALS)
            account_key = "credit_card" if payment_method == "card" else "salary"
            self.plan(account_key, "expense", category, description, payment_method, amount, self.this_month.replace(day=day))

    def plan_seasonal_spikes(self, month_offset: int, month_start: date):
        if month_offset == GOA_TRIP_MONTH_OFFSET:
            for description, amount, payment_method, day in GOA_TRIP_EXPENSES:
                self.plan("savings", "expense", "travel", description, payment_method, amount, month_start.replace(day=day))
        if month_offset == LAPTOP_PURCHASE_MONTH_OFFSET:
            self.plan("savings", "expense", "shopping", "Lenovo ThinkPad at Croma", "card", 68990, month_start.replace(day=14))
        if month_start.month in (10, 11) and month_offset < 0:
            self.plan("savings", "expense", "shopping", "Diwali shopping at Lifestyle", "card", self.random_amount((6500, 9500)), month_start.replace(day=16))
            self.plan("savings", "expense", "shopping", "Diwali lights and diyas on Amazon", "upi", self.random_amount((1800, 3200)), month_start.replace(day=17))
            self.plan("savings", "expense", "other_expense", "Diwali sweets and gifts", "upi", self.random_amount((2800, 4500)), month_start.replace(day=18))
        if month_offset == -5:
            self.plan("savings", "expense", "health", "Annual health check-up", "card", 4500, month_start.replace(day=21))

    def plan_goal_contributions(self, month_offset: int, month_start: date):
        self.plan("salary", "expense", "savings", "Emergency fund deposit", "bank_transfer", 10000, month_start.replace(day=2), "emergency")
        if month_offset < GOA_TRIP_MONTH_OFFSET:
            self.plan("salary", "expense", "savings", "Goa trip savings", "bank_transfer", 5000, month_start.replace(day=4), "goa")
        if month_offset >= -7:
            self.plan("salary", "expense", "savings", "Europe trip fund", "bank_transfer", 6000, month_start.replace(day=6), "europe")

    def record_planned_transactions(self):
        for planned in sorted(self.planned_transactions, key=lambda entry: entry["occurred_on"]):
            goal_key = planned.pop("goal_key")
            account_key = planned.pop("account_key")
            record_transaction(
                self.session,
                self.user.id,
                account_id=self.accounts[account_key].id,
                goal_id=self.goals[goal_key].id if goal_key else None,
                **planned,
            )

    def pay_bill(self, bill: Bill, account: Account, paid_on: date):
        record_transaction(
            self.session,
            self.user.id,
            account_id=account.id,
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
        bill.paid_from_account_id = account.id

    def add_bill(self, name, description, category, amount, due_date) -> Bill:
        bill = Bill(user_id=self.user.id, name=name, description=description, category=category, amount=Decimal(amount), due_date=due_date)
        self.session.add(bill)
        self.session.flush()
        self.bills.append(bill)
        return bill

    def create_bills(self):
        for recurring in RECURRING_BILLS:
            current_due_date = self.today + timedelta(days=recurring.days_from_today)
            for months_back in range(MONTHS_OF_HISTORY, -1, -1):
                due_date = current_due_date if months_back == 0 else shift_date_by_months(current_due_date, -months_back)
                if due_date < self.history_starts_on:
                    continue
                bill = self.add_bill(recurring.name, recurring.description, recurring.category, self.random_amount(recurring.amount_range), due_date)
                should_be_paid = recurring.paid_this_cycle if months_back == 0 else due_date <= self.today
                if should_be_paid:
                    paid_on = max(due_date - timedelta(days=self.random_generator.randint(0, 3)), self.history_starts_on)
                    self.pay_bill(bill, self.accounts[recurring.payer_key], min(paid_on, self.today))

        for name, description, category, amount, days_from_today in ONE_OFF_BILLS:
            self.add_bill(name, description, category, amount, self.today + timedelta(days=days_from_today))

    def set_savings_targets(self):
        for key, _, _, progress_ratio, _ in SAVINGS_GOAL_PLANS:
            goal = self.goals[key]
            saved_amount = Decimal(
                self.session.scalar(select(func.coalesce(func.sum(Transaction.amount), 0)).where(Transaction.goal_id == goal.id))
            )
            rounding = ROUND_FLOOR if progress_ratio == 1 else ROUND_CEILING
            goal.target_amount = max(round_to_hundred(saved_amount / progress_ratio, rounding), Decimal("100"))

    def set_budget_targets(self):
        next_month = shift_month(self.this_month, 1)
        for _, category, budget_state in BUDGET_PLANS:
            spent = sum_transactions(self.session, self.user.id, "expense", self.this_month, next_month, category)
            ratio = BUDGET_SPENDING_RATIO[budget_state]
            rounding = ROUND_FLOOR if budget_state == "over" else ROUND_CEILING
            self.goals[category].target_amount = max(round_to_hundred(spent / ratio, rounding), Decimal("100"))

    def build(self) -> User:
        self.remove_existing_demo_user()
        self.create_user()
        self.create_accounts()
        self.create_goals()

        for month_offset, month_start in self.months():
            self.plan_income(month_offset, month_start)
            self.plan_fixed_expenses(month_offset, month_start)
            self.plan_variable_spending(month_offset, month_start)
            self.plan_seasonal_spikes(month_offset, month_start)
            self.plan_goal_contributions(month_offset, month_start)
        self.plan_current_month_essentials()

        self.record_planned_transactions()
        self.create_bills()
        self.session.flush()
        self.set_savings_targets()
        self.set_budget_targets()
        self.session.commit()
        return self.user


def demo_seeding_enabled() -> bool:
    return os.environ.get("SEED_DEMO_DATA", "true").strip().lower() in ("1", "true", "yes", "on")


def demo_account_is_current(session, today: date) -> bool:
    demo_user_id = session.scalar(select(User.id).where(User.username == DEMO_USERNAME))
    if demo_user_id is None:
        return False
    newest_transaction_day = session.scalar(
        select(func.max(Transaction.occurred_on)).where(Transaction.user_id == demo_user_id)
    )
    return newest_transaction_day is not None and newest_transaction_day >= first_day_of_month(today)


def seed_demo_account_if_missing(session_factory=SessionLocal, today: date | None = None) -> bool:
    if not demo_seeding_enabled():
        return False
    seeding_day = today or date.today()
    with session_factory() as session:
        if demo_account_is_current(session, seeding_day):
            return False
        DemoDataBuilder(session, seeding_day).build()
    return True
