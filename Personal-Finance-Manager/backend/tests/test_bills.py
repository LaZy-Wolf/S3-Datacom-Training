from datetime import date, timedelta

import pytest

from helpers import account_balance, create_account, create_bill


def days_from_today(days: int) -> str:
    return (date.today() + timedelta(days=days)).isoformat()


@pytest.mark.parametrize(
    "days, expected_status",
    [(-3, "overdue"), (0, "due_soon"), (7, "due_soon"), (8, "upcoming")],
)
def test_bill_status_and_days_until_due(client, auth_headers, days, expected_status):
    bill = create_bill(client, auth_headers, due_date=days_from_today(days))

    assert bill["status"] == expected_status
    assert bill["days_until_due"] == days
    assert bill["is_paid"] is False


@pytest.mark.parametrize(
    "overrides",
    [
        {"name": ""},
        {"category": "salary"},
        {"amount": 0},
        {"due_date": "someday"},
        {"description": "x" * 161},
    ],
)
def test_create_bill_rejects_invalid_input(client, auth_headers, overrides):
    bill = {"name": "Rent", "category": "housing", "amount": 22000, "due_date": days_from_today(5), **overrides}

    assert client.post("/api/bills", json=bill, headers=auth_headers).status_code == 422


def test_pay_bill_records_expense_and_lowers_balance(client, auth_headers):
    account = create_account(client, auth_headers, opening_balance=50000)
    bill = create_bill(client, auth_headers, name="Airtel broadband", category="utilities", amount=1179)
    paid_on = days_from_today(-1)

    response = client.post(
        f"/api/bills/{bill['id']}/pay",
        json={"account_id": account["id"], "paid_on": paid_on},
        headers=auth_headers,
    )

    assert response.status_code == 200
    paid_bill = response.json()
    assert paid_bill["is_paid"] is True
    assert paid_bill["status"] == "paid"
    assert paid_bill["days_until_due"] is None
    assert paid_bill["paid_on"] == paid_on
    assert paid_bill["paid_from_account_id"] == account["id"]
    assert account_balance(client, auth_headers, account["id"]) == 48821

    transaction = client.get("/api/transactions", headers=auth_headers).json()["items"][0]
    assert transaction["transaction_type"] == "expense"
    assert transaction["category"] == "utilities"
    assert transaction["description"] == "Airtel broadband"
    assert transaction["payment_method"] == "bank_transfer"
    assert transaction["amount"] == 1179
    assert transaction["occurred_on"] == paid_on


def test_pay_bill_defaults_paid_on_to_today(client, auth_headers):
    account = create_account(client, auth_headers)
    bill = create_bill(client, auth_headers)

    paid_bill = client.post(f"/api/bills/{bill['id']}/pay", json={"account_id": account["id"]}, headers=auth_headers).json()

    assert paid_bill["paid_on"] == date.today().isoformat()


def test_paying_twice_or_editing_paid_bill_conflicts(client, auth_headers):
    account = create_account(client, auth_headers)
    bill = create_bill(client, auth_headers, amount=1000)
    client.post(f"/api/bills/{bill['id']}/pay", json={"account_id": account["id"]}, headers=auth_headers)

    second_payment = client.post(f"/api/bills/{bill['id']}/pay", json={"account_id": account["id"]}, headers=auth_headers)
    edit = client.patch(f"/api/bills/{bill['id']}", json={"amount": 5}, headers=auth_headers)

    assert second_payment.status_code == 409
    assert edit.status_code == 409
    assert account_balance(client, auth_headers, account["id"]) == 9000


def test_pay_bill_with_another_users_account_fails_without_side_effects(client, auth_headers, other_user_headers):
    other_account = create_account(client, other_user_headers)
    bill = create_bill(client, auth_headers)

    response = client.post(f"/api/bills/{bill['id']}/pay", json={"account_id": other_account["id"]}, headers=auth_headers)

    assert response.status_code == 404
    assert client.get("/api/bills", headers=auth_headers).json()[0]["is_paid"] is False
    assert account_balance(client, other_user_headers, other_account["id"]) == other_account["balance"]


def test_list_orders_unpaid_by_due_date_then_paid_by_paid_date(client, auth_headers):
    account = create_account(client, auth_headers)
    later = create_bill(client, auth_headers, name="Later", due_date=days_from_today(20))
    overdue = create_bill(client, auth_headers, name="Overdue", due_date=days_from_today(-2))
    paid_earlier = create_bill(client, auth_headers, name="Paid earlier")
    paid_recently = create_bill(client, auth_headers, name="Paid recently")
    client.post(
        f"/api/bills/{paid_earlier['id']}/pay",
        json={"account_id": account["id"], "paid_on": days_from_today(-10)},
        headers=auth_headers,
    )
    client.post(
        f"/api/bills/{paid_recently['id']}/pay",
        json={"account_id": account["id"], "paid_on": days_from_today(-1)},
        headers=auth_headers,
    )

    def names(status):
        return [bill["name"] for bill in client.get(f"/api/bills?status={status}", headers=auth_headers).json()]

    assert names("all") == ["Overdue", "Later", "Paid recently", "Paid earlier"]
    assert names("unpaid") == ["Overdue", "Later"]
    assert names("paid") == ["Paid recently", "Paid earlier"]
    assert client.get("/api/bills?status=late", headers=auth_headers).status_code == 422
    assert later["status"] == "upcoming" and overdue["status"] == "overdue"


def test_reminders_include_overdue_and_due_within_window(client, auth_headers):
    account = create_account(client, auth_headers)
    create_bill(client, auth_headers, name="Overdue", due_date=days_from_today(-4))
    create_bill(client, auth_headers, name="Soon", due_date=days_from_today(3))
    create_bill(client, auth_headers, name="Far", due_date=days_from_today(15))
    paid = create_bill(client, auth_headers, name="Paid", due_date=days_from_today(1))
    client.post(f"/api/bills/{paid['id']}/pay", json={"account_id": account["id"]}, headers=auth_headers)

    default_window = client.get("/api/bills/reminders", headers=auth_headers).json()
    wide_window = client.get("/api/bills/reminders?within_days=30", headers=auth_headers).json()

    assert [bill["name"] for bill in default_window] == ["Overdue", "Soon"]
    assert [bill["name"] for bill in wide_window] == ["Overdue", "Soon", "Far"]
    assert client.get("/api/bills/reminders?within_days=-1", headers=auth_headers).status_code == 422


def test_update_bill_changes_fields_and_recomputes_status(client, auth_headers):
    bill = create_bill(client, auth_headers, due_date=days_from_today(2))

    response = client.patch(
        f"/api/bills/{bill['id']}",
        json={"name": "Electricity (Dec)", "due_date": days_from_today(12), "description": ""},
        headers=auth_headers,
    )

    assert response.status_code == 200
    updated = response.json()
    assert updated["name"] == "Electricity (Dec)"
    assert updated["status"] == "upcoming"
    assert updated["description"] is None
    assert updated["amount"] == bill["amount"]


def test_update_bill_rejects_invalid_category(client, auth_headers):
    bill = create_bill(client, auth_headers)

    assert client.patch(f"/api/bills/{bill['id']}", json={"category": "salary"}, headers=auth_headers).status_code == 422


def test_delete_bill(client, auth_headers):
    bill = create_bill(client, auth_headers)

    assert client.delete(f"/api/bills/{bill['id']}", headers=auth_headers).status_code == 204
    assert client.get("/api/bills", headers=auth_headers).json() == []


def test_other_users_bill_responds_not_found(client, auth_headers, other_user_headers):
    bill = create_bill(client, auth_headers)
    other_account = create_account(client, other_user_headers)
    path = f"/api/bills/{bill['id']}"

    assert client.get("/api/bills", headers=other_user_headers).json() == []
    assert client.get("/api/bills/reminders", headers=other_user_headers).json() == []
    assert client.patch(path, json={"amount": 1}, headers=other_user_headers).status_code == 404
    assert client.post(f"{path}/pay", json={"account_id": other_account["id"]}, headers=other_user_headers).status_code == 404
    assert client.delete(path, headers=other_user_headers).status_code == 404
