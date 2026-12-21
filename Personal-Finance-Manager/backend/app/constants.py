ACCOUNT_TYPES = ("savings", "current", "credit_card", "cash", "wallet")

ACCOUNT_COLORS = ("graphite", "lime", "ocean", "ember", "plum", "sand")

PAYMENT_METHODS = ("upi", "card", "cash", "bank_transfer", "other")

TRANSACTION_TYPES = ("income", "expense")

INCOME_CATEGORIES = ("salary", "freelance", "investments", "refunds", "gifts", "other_income")

EXPENSE_CATEGORIES = (
    "housing",
    "groceries",
    "dining",
    "transport",
    "shopping",
    "utilities",
    "health",
    "entertainment",
    "education",
    "travel",
    "subscriptions",
    "insurance",
    "savings",
    "other_expense",
)

SAVINGS_CATEGORY = "savings"

BUDGET_CATEGORIES = tuple(category for category in EXPENSE_CATEGORIES if category != SAVINGS_CATEGORY)

CATEGORIES_BY_TRANSACTION_TYPE = {
    "income": INCOME_CATEGORIES,
    "expense": EXPENSE_CATEGORIES,
}

GOAL_TYPES = ("savings", "budget")

DUE_SOON_DAYS = 7

BUDGET_NEAR_LIMIT_RATIO = 0.8
