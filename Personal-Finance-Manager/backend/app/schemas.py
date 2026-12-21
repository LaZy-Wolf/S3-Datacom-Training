import re
from datetime import date, datetime, timezone
from decimal import Decimal
from typing import Annotated, Literal


from pydantic import AfterValidator, BaseModel, ConfigDict, Field, StringConstraints, field_validator, model_validator

from app.constants import BUDGET_CATEGORIES, CATEGORIES_BY_TRANSACTION_TYPE, EXPENSE_CATEGORIES

USERNAME_PATTERN = re.compile(r"^[a-z0-9._]+$")
BCRYPT_BYTE_LIMIT = 72

AccountType = Literal["savings", "current", "credit_card", "cash", "wallet"]
AccountColor = Literal["graphite", "lime", "ocean", "ember", "plum", "sand"]
PaymentMethod = Literal["upi", "card", "cash", "bank_transfer", "other"]
TransactionType = Literal["income", "expense"]
GoalType = Literal["savings", "budget"]
BillStatus = Literal["overdue", "due_soon", "upcoming", "paid"]
GoalStatus = Literal["in_progress", "completed", "on_track", "near_limit", "over_budget"]

PositiveAmount = Annotated[Decimal, Field(gt=0, max_digits=12, decimal_places=2)]
SignedAmount = Annotated[Decimal, Field(max_digits=12, decimal_places=2)]
ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=60)]
OptionalShortText = Annotated[str, StringConstraints(strip_whitespace=True, max_length=60)] | None
OptionalLongText = Annotated[str, StringConstraints(strip_whitespace=True, max_length=160)] | None
LastFourDigits = Annotated[str, StringConstraints(pattern=r"^\d{4}$")] | None


def assume_utc(moment: datetime) -> datetime:
    return moment.replace(tzinfo=timezone.utc) if moment.tzinfo is None else moment


UtcDateTime = Annotated[datetime, AfterValidator(assume_utc)]


def blank_to_none(value):
    if isinstance(value, str) and not value.strip():
        return None
    return value


def check_expense_category(category: str | None) -> str | None:
    if category is not None and category not in EXPENSE_CATEGORIES:
        raise ValueError("Choose a valid expense category")
    return category


class LoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=30)
    password: str = Field(min_length=1, max_length=BCRYPT_BYTE_LIMIT)

    @field_validator("password")
    @classmethod
    def check_password_byte_length(cls, password: str) -> str:
        if len(password.encode("utf-8")) > BCRYPT_BYTE_LIMIT:
            raise ValueError("Password is too long")
        return password

    @field_validator("username", mode="before")
    @classmethod
    def normalize_username(cls, value):
        return value.strip().lower() if isinstance(value, str) else value


class RegisterRequest(LoginRequest):
    username: str = Field(min_length=3, max_length=30)
    password: str = Field(min_length=8, max_length=BCRYPT_BYTE_LIMIT)

    @field_validator("username")
    @classmethod
    def check_username_characters(cls, username: str) -> str:
        if not USERNAME_PATTERN.match(username):
            raise ValueError("Username may only contain letters, numbers, dots and underscores")
        return username

    @field_validator("password")
    @classmethod
    def check_password_strength(cls, password: str) -> str:
        has_letter = any(character.isalpha() for character in password)
        has_digit = any(character.isdigit() for character in password)
        if not (has_letter and has_digit):
            raise ValueError("Password must contain at least one letter and one number")
        return password


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    created_at: UtcDateTime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class AccountCreate(BaseModel):
    name: ShortText
    account_type: AccountType
    institution: OptionalShortText = None
    last_four: LastFourDigits = None
    opening_balance: SignedAmount = Decimal("0")
    color: AccountColor = "graphite"

    _clean_optional_text = field_validator("institution", "last_four", mode="before")(blank_to_none)


class AccountUpdate(BaseModel):
    name: ShortText | None = None
    institution: OptionalShortText = None
    last_four: LastFourDigits = None
    color: AccountColor | None = None

    _clean_optional_text = field_validator("institution", "last_four", mode="before")(blank_to_none)


class AccountResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    account_type: AccountType
    institution: str | None
    last_four: str | None
    balance: float
    color: AccountColor
    created_at: UtcDateTime


class AccountListResponse(BaseModel):
    accounts: list[AccountResponse]
    total_balance: float


class TransactionCreate(BaseModel):
    account_id: int
    goal_id: int | None = None
    transaction_type: TransactionType
    category: str
    description: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]
    payment_method: PaymentMethod
    amount: PositiveAmount
    occurred_on: date

    @model_validator(mode="after")
    def check_category_matches_type(self):
        if self.category not in CATEGORIES_BY_TRANSACTION_TYPE[self.transaction_type]:
            raise ValueError(f"Choose a valid {self.transaction_type} category")
        return self


class TransactionResponse(BaseModel):
    id: int
    account_id: int
    account_name: str
    goal_id: int | None
    goal_name: str | None
    bill_id: int | None = None
    transaction_type: TransactionType
    category: str
    description: str
    payment_method: PaymentMethod
    amount: float
    occurred_on: date
    created_at: UtcDateTime


class TransactionPage(BaseModel):
    items: list[TransactionResponse]
    total_count: int


class BillCreate(BaseModel):
    name: ShortText
    description: OptionalLongText = None
    category: str
    amount: PositiveAmount
    due_date: date

    _clean_description = field_validator("description", mode="before")(blank_to_none)
    _check_category = field_validator("category")(check_expense_category)


class BillUpdate(BaseModel):
    name: ShortText | None = None
    description: OptionalLongText = None
    category: str | None = None
    amount: PositiveAmount | None = None
    due_date: date | None = None

    _clean_description = field_validator("description", mode="before")(blank_to_none)
    _check_category = field_validator("category")(check_expense_category)


class BillPayment(BaseModel):
    account_id: int
    paid_on: date | None = None


class BillResponse(BaseModel):
    id: int
    name: str
    description: str | None
    category: str
    amount: float
    due_date: date
    is_paid: bool
    paid_on: date | None
    paid_from_account_id: int | None
    status: BillStatus
    days_until_due: int | None


class GoalCreate(BaseModel):
    name: ShortText
    description: OptionalLongText = None
    goal_type: GoalType
    category: str | None = None
    target_amount: PositiveAmount
    deadline: date | None = None

    _clean_description = field_validator("description", mode="before")(blank_to_none)
    _check_category = field_validator("category")(check_expense_category)

    @model_validator(mode="after")
    def check_fields_for_goal_type(self):
        if self.goal_type == "budget":
            if self.category is None:
                raise ValueError("A budget needs a spending category")
            if self.category not in BUDGET_CATEGORIES:
                raise ValueError("Savings transfers cannot have a budget")
            self.deadline = None
        else:
            self.category = None
        return self


class GoalUpdate(BaseModel):
    name: ShortText | None = None
    description: OptionalLongText = None
    target_amount: PositiveAmount | None = None
    deadline: date | None = None

    _clean_description = field_validator("description", mode="before")(blank_to_none)


class GoalResponse(BaseModel):
    id: int
    name: str
    description: str | None
    goal_type: GoalType
    category: str | None
    target_amount: float
    deadline: date | None
    current_amount: float
    remaining_amount: float
    progress_percent: float
    previous_amount: float | None
    change_percent: float | None
    status: GoalStatus
    created_at: UtcDateTime


class SummaryResponse(BaseModel):
    total_balance: float
    account_count: int
    month_income: float
    month_expense: float
    previous_month_income: float
    previous_month_expense: float
    net_this_month: float
    upcoming_bills_total: float
    upcoming_bills_count: int


class MonthlyFlow(BaseModel):
    month: str
    label: str
    income: float
    expense: float


class CategorySpend(BaseModel):
    category: str
    amount: float
    previous_amount: float
    change_percent: float | None
    share_percent: float


class CategoryBreakdown(BaseModel):
    month: str
    total: float
    previous_total: float
    categories: list[CategorySpend]
