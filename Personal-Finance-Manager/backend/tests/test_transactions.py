import csv
import io
from datetime import date, timedelta

import pytest

from helpers import account_balance, create_account, create_goal, create_transaction


def days_ago(days: int) -> str:
    return (date.today() - timedelta(days=days)).isoformat()


@pytest.fixture
def savings_account(client, auth_headers):
    return create_account(client, auth_headers, opening_balance=10000)


def test_expense_reduces_balance_and_income_increases_it(client, auth_headers, savings_account):
    create_transaction(client, auth_headers, savings_account["id"], amount=1500.25)
    create_transaction(
        client,
        auth_headers,
        savings_account["id"],
        transaction_type="income",
        category="salary",
        description="Salary",
        amount=50000,
    )

    assert account_balance(client, auth_headers, savings_account["id"]) == 58499.75


def test_create_transaction_returns_account_and_goal_names(client, auth_headers, savings_account):
    goal = create_goal(client, auth_headers, name="Goa trip")

    transaction = create_transaction(
        client,
        auth_headers,
        savings_account["id"],
        goal_id=goal["id"],
        category="travel",
        description="  Flight to Goa  ",
    )

    assert transaction["account_name"] == "HDFC Savings"
    assert transaction["goal_id"] == goal["id"]
    assert transaction["goal_name"] == "Goa trip"
    assert transaction["description"] == "Flight to Goa"
    assert transaction["amount"] == 1500


def test_delete_transaction_reverses_balance(client, auth_headers, savings_account):
    expense = create_transaction(client, auth_headers, savings_account["id"], amount=4000)
    income = create_transaction(
        client,
        auth_headers,
        savings_account["id"],
        transaction_type="income",
        category="freelance",
        description="Logo design",
        amount=7000,
    )

    assert client.delete(f"/api/transactions/{expense['id']}", headers=auth_headers).status_code == 204
    assert account_balance(client, auth_headers, savings_account["id"]) == 17000
    assert client.delete(f"/api/transactions/{income['id']}", headers=auth_headers).status_code == 204
    assert account_balance(client, auth_headers, savings_account["id"]) == 10000


@pytest.mark.parametrize(
    "overrides",
    [
        {"amount": 0},
        {"amount": -50},
        {"amount": 12.345},
        {"category": "salary"},
        {"category": "unknown"},
        {"transaction_type": "transfer"},
        {"payment_method": "cheque"},
        {"description": "   "},
        {"description": "x" * 121},
        {"occurred_on": "not-a-date"},
    ],
)
def test_create_transaction_rejects_invalid_input(client, auth_headers, savings_account, overrides):
    transaction = {
        "account_id": savings_account["id"],
        "transaction_type": "expense",
        "category": "groceries",
        "description": "BigBasket order",
        "payment_method": "upi",
        "amount": 100,
        "occurred_on": date.today().isoformat(),
        **overrides,
    }

    response = client.post("/api/transactions", json=transaction, headers=auth_headers)

    assert response.status_code == 422


def test_income_category_is_rejected_for_expense_type(client, auth_headers, savings_account):
    response = client.post(
        "/api/transactions",
        json={
            "account_id": savings_account["id"],
            "transaction_type": "income",
            "category": "groceries",
            "description": "Odd entry",
            "payment_method": "upi",
            "amount": 100,
            "occurred_on": date.today().isoformat(),
        },
        headers=auth_headers,
    )

    assert response.status_code == 422


def test_cannot_use_another_users_account_or_goal(client, auth_headers, other_user_headers, savings_account):
    other_account = create_account(client, other_user_headers)
    other_goal = create_goal(client, other_user_headers)
    base = {
        "transaction_type": "expense",
        "category": "groceries",
        "description": "Sneaky",
        "payment_method": "upi",
        "amount": 100,
        "occurred_on": date.today().isoformat(),
    }

    foreign_account = client.post("/api/transactions", json={**base, "account_id": other_account["id"]}, headers=auth_headers)
    foreign_goal = client.post(
        "/api/transactions",
        json={**base, "account_id": savings_account["id"], "goal_id": other_goal["id"]},
        headers=auth_headers,
    )

    assert foreign_account.status_code == 404
    assert foreign_goal.status_code == 404
    assert account_balance(client, other_user_headers, other_account["id"]) == other_account["balance"]
    assert account_balance(client, auth_headers, savings_account["id"]) == savings_account["balance"]


def test_other_users_transaction_cannot_be_seen_or_deleted(client, auth_headers, other_user_headers, savings_account):
    transaction = create_transaction(client, auth_headers, savings_account["id"])

    assert client.get("/api/transactions", headers=other_user_headers).json() == {"items": [], "total_count": 0}
    assert client.delete(f"/api/transactions/{transaction['id']}", headers=other_user_headers).status_code == 404


def test_list_is_newest_first_and_paginated(client, auth_headers, savings_account):
    for days in (3, 0, 10, 0):
        create_transaction(client, auth_headers, savings_account["id"], description=f"Order {days}", occurred_on=days_ago(days))

    body = client.get("/api/transactions?limit=3&offset=0", headers=auth_headers).json()
    second_page = client.get("/api/transactions?limit=3&offset=3", headers=auth_headers).json()

    assert body["total_count"] == 4
    assert [item["occurred_on"] for item in body["items"]] == [days_ago(0), days_ago(0), days_ago(3)]
    assert body["items"][0]["id"] > body["items"][1]["id"]
    assert [item["occurred_on"] for item in second_page["items"]] == [days_ago(10)]


@pytest.mark.parametrize("query", ["limit=0", "limit=201", "offset=-1", "transaction_type=transfer", "date_from=yesterday"])
def test_list_rejects_invalid_query(client, auth_headers, query):
    assert client.get(f"/api/transactions?{query}", headers=auth_headers).status_code == 422


def test_list_filters_combine(client, auth_headers, savings_account):
    wallet = create_account(client, auth_headers, name="Paytm Wallet", account_type="wallet")
    create_transaction(client, auth_headers, savings_account["id"], description="Swiggy dinner", category="dining", occurred_on=days_ago(2))
    create_transaction(client, auth_headers, wallet["id"], description="SWIGGY lunch", category="dining", occurred_on=days_ago(20))
    create_transaction(client, auth_headers, wallet["id"], description="Uber ride", category="transport", occurred_on=days_ago(2))
    create_transaction(
        client,
        auth_headers,
        savings_account["id"],
        transaction_type="income",
        category="refunds",
        description="Swiggy refund",
        occurred_on=days_ago(2),
    )

    def descriptions(query):
        response = client.get(f"/api/transactions?{query}", headers=auth_headers).json()
        assert response["total_count"] == len(response["items"])
        return sorted(item["description"] for item in response["items"])

    assert descriptions("search=swiggy") == ["SWIGGY lunch", "Swiggy dinner", "Swiggy refund"]
    assert descriptions("search=swiggy&transaction_type=expense") == ["SWIGGY lunch", "Swiggy dinner"]
    assert descriptions(f"account_id={wallet['id']}") == ["SWIGGY lunch", "Uber ride"]
    assert descriptions("category=dining") == ["SWIGGY lunch", "Swiggy dinner"]
    assert descriptions(f"date_from={days_ago(5)}&date_to={days_ago(1)}") == ["Swiggy dinner", "Swiggy refund", "Uber ride"]
    assert descriptions("search=100%") == []


def test_export_returns_csv_with_filters_applied(client, auth_headers, savings_account):
    goal = create_goal(client, auth_headers, name="New laptop")
    create_transaction(client, auth_headers, savings_account["id"], description="Netflix", category="subscriptions", amount=649)
    create_transaction(
        client,
        auth_headers,
        savings_account["id"],
        transaction_type="income",
        category="salary",
        description="Salary",
        payment_method="bank_transfer",
        amount=85000,
        goal_id=goal["id"],
    )
    create_transaction(client, auth_headers, savings_account["id"], description="=HYPERLINK(1)", category="other_expense")

    response = client.get("/api/transactions/export?transaction_type=income", headers=auth_headers)
    unfiltered = client.get("/api/transactions/export", headers=auth_headers)

    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/csv")
    assert 'filename="transactions.csv"' in response.headers["content-disposition"]
    rows = list(csv.reader(io.StringIO(response.text)))
    assert rows[0] == ["Date", "Description", "Category", "Type", "Account", "Payment method", "Goal", "Amount"]
    assert rows[1:] == [[date.today().isoformat(), "Salary", "Salary", "Income", "HDFC Savings", "Bank transfer", "New laptop", "85000.00"]]
    all_rows = list(csv.reader(io.StringIO(unfiltered.text)))
    assert len(all_rows) == 4
    assert "'=HYPERLINK(1)" in [row[1] for row in all_rows]


def test_export_is_scoped_to_current_user(client, auth_headers, other_user_headers, savings_account):
    create_transaction(client, auth_headers, savings_account["id"])

    rows = list(csv.reader(io.StringIO(client.get("/api/transactions/export", headers=other_user_headers).text)))

    assert len(rows) == 1
