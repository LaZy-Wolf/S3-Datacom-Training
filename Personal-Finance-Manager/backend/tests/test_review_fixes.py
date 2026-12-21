from datetime import date

from tests.helpers import create_account, create_bill, create_goal, create_transaction


def test_deleting_bill_payment_marks_bill_unpaid_again(client, auth_headers):
    account = create_account(client, auth_headers, opening_balance=20000)
    bill = create_bill(client, auth_headers, amount=2400)
    client.post(f"/api/bills/{bill['id']}/pay", json={"account_id": account["id"]}, headers=auth_headers)
    payment = client.get("/api/transactions", headers=auth_headers).json()["items"][0]

    response = client.delete(f"/api/transactions/{payment['id']}", headers=auth_headers)

    assert response.status_code == 204
    restored_bill = next(item for item in client.get("/api/bills", headers=auth_headers).json() if item["id"] == bill["id"])
    assert restored_bill["is_paid"] is False
    assert restored_bill["paid_on"] is None
    assert restored_bill["paid_from_account_id"] is None


def test_savings_transfers_are_not_counted_as_spending(client, auth_headers):
    account = create_account(client, auth_headers, opening_balance=50000)
    create_transaction(client, auth_headers, account["id"], category="groceries", amount=1000)
    create_transaction(client, auth_headers, account["id"], category="savings", amount=9000)

    summary = client.get("/api/insights/summary", headers=auth_headers).json()
    breakdown = client.get("/api/insights/categories", headers=auth_headers).json()
    this_month = client.get("/api/insights/monthly?months=1", headers=auth_headers).json()[0]

    assert summary["month_expense"] == 1000
    assert summary["total_balance"] == 40000
    assert breakdown["total"] == 1000
    assert [category["category"] for category in breakdown["categories"]] == ["groceries"]
    assert this_month["expense"] == 1000


def test_budget_cannot_target_savings_category(client, auth_headers):
    response = client.post(
        "/api/goals",
        json={"name": "Saving cap", "goal_type": "budget", "category": "savings", "target_amount": 5000},
        headers=auth_headers,
    )
    assert response.status_code == 422


def test_category_breakdown_includes_previous_month_only_categories(client, auth_headers):
    account = create_account(client, auth_headers, opening_balance=100000)
    first_of_this_month = date.today().replace(day=1)
    last_month_day = date.fromordinal(first_of_this_month.toordinal() - 1).isoformat()
    create_transaction(client, auth_headers, account["id"], category="travel", amount=26000, occurred_on=last_month_day)
    create_transaction(client, auth_headers, account["id"], category="groceries", amount=4000)

    breakdown = client.get("/api/insights/categories", headers=auth_headers).json()

    assert breakdown["total"] == 4000
    assert breakdown["previous_total"] == 26000
    travel = next(category for category in breakdown["categories"] if category["category"] == "travel")
    assert travel["amount"] == 0
    assert travel["change_percent"] == -100
    assert travel["share_percent"] == 0


def test_timestamps_are_returned_with_utc_offset(client, auth_headers):
    goal = create_goal(client, auth_headers)
    assert goal["created_at"].endswith(("Z", "+00:00"))


def test_login_with_overlong_multibyte_password_is_rejected_not_crashing(client, registered_user):
    response = client.post("/api/auth/login", json={"username": "jacob_jones", "password": "\u00e9" * 40})
    assert response.status_code == 422
