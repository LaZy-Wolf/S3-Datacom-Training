import pytest

from helpers import account_balance, create_account, create_bill, create_transaction


def test_accounts_require_authentication(client):
    assert client.get("/api/accounts").status_code == 401


def test_create_account_returns_account_with_opening_balance(client, auth_headers):
    account = create_account(client, auth_headers, opening_balance=25000.5)

    assert account["name"] == "HDFC Savings"
    assert account["account_type"] == "savings"
    assert account["last_four"] == "4821"
    assert account["balance"] == 25000.5
    assert account["color"] == "ocean"


def test_create_account_treats_blank_optional_text_as_missing(client, auth_headers):
    account = create_account(client, auth_headers, institution="  ", last_four="")

    assert account["institution"] is None
    assert account["last_four"] is None


def test_list_accounts_returns_only_own_accounts_with_total(client, auth_headers, other_user_headers):
    create_account(client, auth_headers, opening_balance=10000)
    create_account(client, auth_headers, name="Axis Credit Card", account_type="credit_card", opening_balance=-2500)
    create_account(client, other_user_headers, opening_balance=999999)

    body = client.get("/api/accounts", headers=auth_headers).json()

    assert [account["name"] for account in body["accounts"]] == ["HDFC Savings", "Axis Credit Card"]
    assert body["total_balance"] == 7500


@pytest.mark.parametrize(
    "overrides",
    [
        {"name": ""},
        {"name": "x" * 61},
        {"account_type": "crypto"},
        {"color": "rainbow"},
        {"last_four": "12345"},
        {"last_four": "12a4"},
        {"opening_balance": 10000000000},
        {"opening_balance": 10.123},
    ],
)
def test_create_account_rejects_invalid_input(client, auth_headers, overrides):
    account = {"name": "Cash", "account_type": "cash", "opening_balance": 0, "color": "sand", **overrides}
    response = client.post("/api/accounts", json=account, headers=auth_headers)

    assert response.status_code == 422


def test_update_account_changes_only_sent_fields(client, auth_headers):
    account = create_account(client, auth_headers)

    response = client.patch(
        f"/api/accounts/{account['id']}",
        json={"name": "HDFC Salary", "last_four": None, "color": "plum"},
        headers=auth_headers,
    )

    assert response.status_code == 200
    updated = response.json()
    assert updated["name"] == "HDFC Salary"
    assert updated["last_four"] is None
    assert updated["color"] == "plum"
    assert updated["institution"] == "HDFC Bank"
    assert updated["balance"] == account["balance"]


def test_update_account_ignores_balance_changes(client, auth_headers):
    account = create_account(client, auth_headers, opening_balance=100)

    client.patch(f"/api/accounts/{account['id']}", json={"balance": 5000000}, headers=auth_headers)

    assert account_balance(client, auth_headers, account["id"]) == 100


def test_update_account_rejects_invalid_last_four(client, auth_headers):
    account = create_account(client, auth_headers)

    response = client.patch(f"/api/accounts/{account['id']}", json={"last_four": "99"}, headers=auth_headers)

    assert response.status_code == 422


def test_delete_account_removes_its_transactions_and_unlinks_paid_bills(client, auth_headers):
    account = create_account(client, auth_headers)
    create_transaction(client, auth_headers, account["id"])
    bill = create_bill(client, auth_headers)
    client.post(f"/api/bills/{bill['id']}/pay", json={"account_id": account["id"]}, headers=auth_headers)

    response = client.delete(f"/api/accounts/{account['id']}", headers=auth_headers)

    assert response.status_code == 204
    assert client.get("/api/accounts", headers=auth_headers).json()["accounts"] == []
    assert client.get("/api/transactions", headers=auth_headers).json()["total_count"] == 0
    paid_bill = client.get("/api/bills", headers=auth_headers).json()[0]
    assert paid_bill["is_paid"] is True
    assert paid_bill["paid_from_account_id"] is None


def test_other_users_account_responds_not_found(client, auth_headers, other_user_headers):
    account = create_account(client, auth_headers)

    patch_response = client.patch(f"/api/accounts/{account['id']}", json={"name": "Mine"}, headers=other_user_headers)
    delete_response = client.delete(f"/api/accounts/{account['id']}", headers=other_user_headers)

    assert patch_response.status_code == 404
    assert delete_response.status_code == 404
    assert account_balance(client, auth_headers, account["id"]) == account["balance"]
