from datetime import date, timedelta

import pytest

from helpers import create_account, create_bill, create_transaction

TODAY = date.today()
THIS_MONTH_START = TODAY.replace(day=1)
LAST_MONTH_DAY = THIS_MONTH_START - timedelta(days=1)


def month_key_from(day: date) -> str:
    return day.strftime("%Y-%m")


def record(client, headers, account_id, transaction_type, category, amount, occurred_on):
    create_transaction(
        client,
        headers,
        account_id,
        transaction_type=transaction_type,
        category=category,
        description=f"{category} entry",
        amount=amount,
        occurred_on=occurred_on.isoformat(),
    )


@pytest.fixture
def account(client, auth_headers):
    return create_account(client, auth_headers, opening_balance=100000)


def test_summary_for_new_user_is_all_zero(client, auth_headers):
    summary = client.get("/api/insights/summary", headers=auth_headers).json()

    assert summary == {
        "total_balance": 0,
        "account_count": 0,
        "month_income": 0,
        "month_expense": 0,
        "previous_month_income": 0,
        "previous_month_expense": 0,
        "net_this_month": 0,
        "upcoming_bills_total": 0,
        "upcoming_bills_count": 0,
    }


def test_summary_totals_this_and_last_month(client, auth_headers, other_user_headers, account):
    create_account(client, auth_headers, name="Axis Credit Card", account_type="credit_card", opening_balance=-5000)
    record(client, auth_headers, account["id"], "income", "salary", 85000, TODAY)
    record(client, auth_headers, account["id"], "expense", "housing", 22000, TODAY)
    record(client, auth_headers, account["id"], "income", "salary", 80000, LAST_MONTH_DAY)
    record(client, auth_headers, account["id"], "expense", "dining", 3000, LAST_MONTH_DAY)
    create_bill(client, auth_headers, amount=1000, due_date=(TODAY - timedelta(days=3)).isoformat())
    create_bill(client, auth_headers, amount=2000, due_date=(TODAY + timedelta(days=30)).isoformat())
    create_bill(client, auth_headers, amount=4000, due_date=(TODAY + timedelta(days=31)).isoformat())
    paid_bill = create_bill(client, auth_headers, amount=8000)
    client.post(f"/api/bills/{paid_bill['id']}/pay", json={"account_id": account["id"]}, headers=auth_headers)
    other_account = create_account(client, other_user_headers, opening_balance=1)
    record(client, other_user_headers, other_account["id"], "income", "salary", 99999, TODAY)

    summary = client.get("/api/insights/summary", headers=auth_headers).json()

    assert summary["total_balance"] == 100000 - 5000 + 85000 - 22000 + 80000 - 3000 - 8000
    assert summary["account_count"] == 2
    assert summary["month_income"] == 85000
    assert summary["month_expense"] == 30000
    assert summary["previous_month_income"] == 80000
    assert summary["previous_month_expense"] == 3000
    assert summary["net_this_month"] == 55000
    assert summary["upcoming_bills_total"] == 3000
    assert summary["upcoming_bills_count"] == 2


def test_monthly_includes_every_month_oldest_first(client, auth_headers, account):
    record(client, auth_headers, account["id"], "income", "salary", 85000, TODAY)
    record(client, auth_headers, account["id"], "expense", "groceries", 1200.5, TODAY)
    record(client, auth_headers, account["id"], "expense", "groceries", 800, THIS_MONTH_START)
    record(client, auth_headers, account["id"], "expense", "travel", 15000, LAST_MONTH_DAY)
    record(client, auth_headers, account["id"], "expense", "travel", 99999, THIS_MONTH_START - timedelta(days=400))

    months = client.get("/api/insights/monthly", headers=auth_headers).json()

    assert len(months) == 12
    assert months[-1] == {
        "month": month_key_from(TODAY),
        "label": TODAY.strftime("%b %Y"),
        "income": 85000,
        "expense": 2000.5,
    }
    assert months[-2]["month"] == month_key_from(LAST_MONTH_DAY)
    assert months[-2]["expense"] == 15000
    assert months[-2]["income"] == 0
    assert all(month["income"] == 0 and month["expense"] == 0 for month in months[:-2])
    assert [month["month"] for month in months] == sorted(month["month"] for month in months)


def test_monthly_respects_window_size(client, auth_headers):
    months = client.get("/api/insights/monthly?months=3", headers=auth_headers).json()

    assert [month["month"] for month in months][-1] == month_key_from(TODAY)
    assert len(months) == 3
    assert months[1]["month"] == month_key_from(LAST_MONTH_DAY)


@pytest.mark.parametrize("query", ["months=0", "months=37", "months=many"])
def test_monthly_rejects_invalid_window(client, auth_headers, query):
    assert client.get(f"/api/insights/monthly?{query}", headers=auth_headers).status_code == 422


def test_categories_breakdown_math(client, auth_headers, account):
    record(client, auth_headers, account["id"], "expense", "housing", 22000, TODAY)
    record(client, auth_headers, account["id"], "expense", "dining", 2000, TODAY)
    record(client, auth_headers, account["id"], "expense", "dining", 1000, TODAY)
    record(client, auth_headers, account["id"], "expense", "shopping", 5000, TODAY)
    record(client, auth_headers, account["id"], "expense", "dining", 2000, LAST_MONTH_DAY)
    record(client, auth_headers, account["id"], "expense", "housing", 22000, LAST_MONTH_DAY)
    record(client, auth_headers, account["id"], "income", "salary", 85000, TODAY)

    breakdown = client.get("/api/insights/categories", headers=auth_headers).json()

    assert breakdown["month"] == month_key_from(TODAY)
    assert breakdown["total"] == 30000
    assert breakdown["categories"] == [
        {"category": "housing", "amount": 22000, "previous_amount": 22000, "change_percent": 0, "share_percent": 73.3},
        {"category": "shopping", "amount": 5000, "previous_amount": 0, "change_percent": None, "share_percent": 16.7},
        {"category": "dining", "amount": 3000, "previous_amount": 2000, "change_percent": 50, "share_percent": 10},
    ]


def test_categories_for_a_specific_past_month(client, auth_headers, account):
    record(client, auth_headers, account["id"], "expense", "travel", 18000, LAST_MONTH_DAY)

    breakdown = client.get(f"/api/insights/categories?month={month_key_from(LAST_MONTH_DAY)}", headers=auth_headers).json()
    empty_month = client.get("/api/insights/categories?month=2001-01", headers=auth_headers).json()

    assert breakdown["categories"][0]["category"] == "travel"
    assert breakdown["categories"][0]["share_percent"] == 100
    assert empty_month == {"month": "2001-01", "total": 0, "previous_total": 0, "categories": []}


@pytest.mark.parametrize("month", ["2026-13", "2026-1", "january", "2026-00"])
def test_categories_rejects_invalid_month(client, auth_headers, month):
    assert client.get(f"/api/insights/categories?month={month}", headers=auth_headers).status_code == 422


def test_insights_are_scoped_to_current_user(client, auth_headers, other_user_headers, account):
    record(client, auth_headers, account["id"], "expense", "dining", 500, TODAY)

    assert client.get("/api/insights/categories", headers=other_user_headers).json()["total"] == 0
    assert client.get("/api/insights/monthly", headers=other_user_headers).json()[-1]["expense"] == 0
    assert client.get("/api/insights/summary", headers=other_user_headers).json()["month_expense"] == 0
