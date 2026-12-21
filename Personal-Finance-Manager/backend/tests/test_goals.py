from datetime import date, timedelta

import pytest

from helpers import create_account, create_goal, create_transaction

TODAY = date.today()
LAST_MONTH_DAY = TODAY.replace(day=1) - timedelta(days=1)
TWO_MONTHS_AGO_DAY = LAST_MONTH_DAY.replace(day=1) - timedelta(days=1)


@pytest.fixture
def account(client, auth_headers):
    return create_account(client, auth_headers, opening_balance=500000)


def spend(client, headers, account_id, amount, category="dining", occurred_on=TODAY):
    create_transaction(
        client,
        headers,
        account_id,
        category=category,
        description="Swiggy order",
        amount=amount,
        occurred_on=occurred_on.isoformat(),
    )


def test_new_savings_goal_starts_empty(client, auth_headers):
    goal = create_goal(client, auth_headers, deadline=(TODAY + timedelta(days=200)).isoformat(), category="dining")

    assert goal["goal_type"] == "savings"
    assert goal["category"] is None
    assert goal["current_amount"] == 0
    assert goal["remaining_amount"] == 100000
    assert goal["progress_percent"] == 0
    assert goal["previous_amount"] is None
    assert goal["change_percent"] is None
    assert goal["status"] == "in_progress"


def test_savings_progress_sums_linked_transactions(client, auth_headers, account):
    goal = create_goal(client, auth_headers, target_amount=30000)
    for amount in (10000, 2500.5):
        create_transaction(
            client,
            auth_headers,
            account["id"],
            goal_id=goal["id"],
            category="other_expense",
            description="Emergency fund transfer",
            amount=amount,
        )
    create_transaction(client, auth_headers, account["id"], amount=999)

    refreshed = client.get("/api/goals", headers=auth_headers).json()[0]

    assert refreshed["current_amount"] == 12500.5
    assert refreshed["remaining_amount"] == 17499.5
    assert refreshed["progress_percent"] == 41.7
    assert refreshed["status"] == "in_progress"


def test_completed_savings_goal_never_has_negative_remaining(client, auth_headers, account):
    goal = create_goal(client, auth_headers, target_amount=1000)
    create_transaction(
        client,
        auth_headers,
        account["id"],
        goal_id=goal["id"],
        transaction_type="income",
        category="gifts",
        description="Birthday gift",
        amount=1500,
    )

    refreshed = client.get("/api/goals", headers=auth_headers).json()[0]

    assert refreshed["status"] == "completed"
    assert refreshed["remaining_amount"] == 0
    assert refreshed["progress_percent"] == 150


@pytest.mark.parametrize(
    "this_month_spend, expected_status, expected_percent",
    [(3000, "on_track", 50), (4800, "near_limit", 80), (6000, "near_limit", 100), (6600, "over_budget", 110)],
)
def test_budget_status_thresholds(client, auth_headers, account, this_month_spend, expected_status, expected_percent):
    spend(client, auth_headers, account["id"], this_month_spend)
    goal = create_goal(client, auth_headers, name="Dining budget", goal_type="budget", category="dining", target_amount=6000)

    assert goal["status"] == expected_status
    assert goal["progress_percent"] == expected_percent
    assert goal["remaining_amount"] == max(6000 - this_month_spend, 0)


def test_budget_compares_this_month_with_last_month_in_its_category(client, auth_headers, account):
    spend(client, auth_headers, account["id"], 3000)
    spend(client, auth_headers, account["id"], 1500)
    spend(client, auth_headers, account["id"], 4000, occurred_on=LAST_MONTH_DAY)
    spend(client, auth_headers, account["id"], 9999, occurred_on=TWO_MONTHS_AGO_DAY)
    spend(client, auth_headers, account["id"], 7777, category="groceries")
    create_transaction(
        client,
        auth_headers,
        account["id"],
        transaction_type="income",
        category="refunds",
        description="Zomato refund",
        amount=500,
    )

    goal = create_goal(client, auth_headers, name="Dining budget", goal_type="budget", category="dining", target_amount=6000)

    assert goal["current_amount"] == 4500
    assert goal["previous_amount"] == 4000
    assert goal["change_percent"] == 12.5
    assert goal["deadline"] is None


def test_budget_change_is_null_when_last_month_was_zero(client, auth_headers, account):
    spend(client, auth_headers, account["id"], 1200, category="shopping")

    goal = create_goal(client, auth_headers, name="Shopping", goal_type="budget", category="shopping", target_amount=8000)

    assert goal["previous_amount"] == 0
    assert goal["change_percent"] is None


def test_duplicate_budget_category_conflicts(client, auth_headers, other_user_headers):
    create_goal(client, auth_headers, name="Groceries", goal_type="budget", category="groceries", target_amount=12000)
    create_goal(client, other_user_headers, name="Groceries", goal_type="budget", category="groceries", target_amount=9000)
    create_goal(client, auth_headers, name="Goa trip")
    create_goal(client, auth_headers, name="New laptop")

    response = client.post(
        "/api/goals",
        json={"name": "Food", "goal_type": "budget", "category": "groceries", "target_amount": 5000},
        headers=auth_headers,
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "You already have a budget for this category"


@pytest.mark.parametrize(
    "goal",
    [
        {"name": "Budget", "goal_type": "budget", "target_amount": 5000},
        {"name": "Budget", "goal_type": "budget", "category": "salary", "target_amount": 5000},
        {"name": "Trip", "goal_type": "savings", "target_amount": 0},
        {"name": "", "goal_type": "savings", "target_amount": 100},
        {"name": "Trip", "goal_type": "wishlist", "target_amount": 100},
    ],
)
def test_create_goal_rejects_invalid_input(client, auth_headers, goal):
    assert client.post("/api/goals", json=goal, headers=auth_headers).status_code == 422


def test_update_goal_changes_sent_fields(client, auth_headers):
    goal = create_goal(client, auth_headers, description="Six months of expenses")
    deadline = (TODAY + timedelta(days=90)).isoformat()

    response = client.patch(
        f"/api/goals/{goal['id']}",
        json={"name": "Rainy day fund", "target_amount": 50000, "deadline": deadline},
        headers=auth_headers,
    )

    assert response.status_code == 200
    updated = response.json()
    assert updated["name"] == "Rainy day fund"
    assert updated["target_amount"] == 50000
    assert updated["remaining_amount"] == 50000
    assert updated["deadline"] == deadline
    assert updated["description"] == "Six months of expenses"


def test_update_goal_rejects_invalid_target(client, auth_headers):
    goal = create_goal(client, auth_headers)

    assert client.patch(f"/api/goals/{goal['id']}", json={"target_amount": -1}, headers=auth_headers).status_code == 422


def test_delete_goal_keeps_linked_transactions(client, auth_headers, account):
    goal = create_goal(client, auth_headers)
    create_transaction(client, auth_headers, account["id"], goal_id=goal["id"], category="other_expense")

    assert client.delete(f"/api/goals/{goal['id']}", headers=auth_headers).status_code == 204

    transactions = client.get("/api/transactions", headers=auth_headers).json()
    assert transactions["total_count"] == 1
    assert transactions["items"][0]["goal_id"] is None
    assert transactions["items"][0]["goal_name"] is None
    assert client.get("/api/goals", headers=auth_headers).json() == []


def test_other_users_goal_responds_not_found(client, auth_headers, other_user_headers):
    goal = create_goal(client, auth_headers)

    assert client.get("/api/goals", headers=other_user_headers).json() == []
    assert client.patch(f"/api/goals/{goal['id']}", json={"name": "Mine"}, headers=other_user_headers).status_code == 404
    assert client.delete(f"/api/goals/{goal['id']}", headers=other_user_headers).status_code == 404
