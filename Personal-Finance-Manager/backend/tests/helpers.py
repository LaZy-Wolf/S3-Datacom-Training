from datetime import date


def create_account(client, headers, **overrides):
    account = {
        "name": "HDFC Savings",
        "account_type": "savings",
        "institution": "HDFC Bank",
        "last_four": "4821",
        "opening_balance": 10000,
        "color": "ocean",
    }
    account.update(overrides)
    response = client.post("/api/accounts", json=account, headers=headers)
    assert response.status_code == 201, response.text
    return response.json()


def create_transaction(client, headers, account_id, **overrides):
    transaction = {
        "account_id": account_id,
        "transaction_type": "expense",
        "category": "groceries",
        "description": "BigBasket order",
        "payment_method": "upi",
        "amount": 1500,
        "occurred_on": date.today().isoformat(),
    }
    transaction.update(overrides)
    response = client.post("/api/transactions", json=transaction, headers=headers)
    assert response.status_code == 201, response.text
    return response.json()


def create_bill(client, headers, **overrides):
    bill = {
        "name": "Electricity",
        "description": "BESCOM monthly bill",
        "category": "utilities",
        "amount": 2400,
        "due_date": date.today().isoformat(),
    }
    bill.update(overrides)
    response = client.post("/api/bills", json=bill, headers=headers)
    assert response.status_code == 201, response.text
    return response.json()


def create_goal(client, headers, **overrides):
    goal = {"name": "Emergency fund", "goal_type": "savings", "target_amount": 100000}
    goal.update(overrides)
    response = client.post("/api/goals", json=goal, headers=headers)
    assert response.status_code == 201, response.text
    return response.json()


def account_balance(client, headers, account_id):
    accounts = client.get("/api/accounts", headers=headers).json()["accounts"]
    return next(account["balance"] for account in accounts if account["id"] == account_id)
