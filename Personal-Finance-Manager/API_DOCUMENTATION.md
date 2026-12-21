# Kosh API Documentation

Complete reference for the Kosh Personal Finance Management System backend: every endpoint, what it is used for, the parameters and body fields it accepts, what it returns, and the errors it can raise.

- **Framework:** FastAPI (Python 3.13), SQLAlchemy 2, Pydantic 2
- **Base URL (local):** `http://127.0.0.1:8000/api`
- **Interactive docs:** `http://127.0.0.1:8000/docs` (Swagger UI) and `http://127.0.0.1:8000/redoc`
- **Machine-readable spec:** `http://127.0.0.1:8000/openapi.json`
- **Total endpoints:** 25 API endpoints, plus the generated docs pages

---

## Contents

1. [Quick start](#1-quick-start)
2. [Conventions](#2-conventions)
3. [Authentication](#3-authentication)
4. [Reference values (enums)](#4-reference-values-enums)
5. [Endpoint summary](#5-endpoint-summary)
6. [Health](#6-health)
7. [Auth endpoints](#7-auth-endpoints)
8. [Accounts](#8-accounts)
9. [Transactions](#9-transactions)
10. [Bills](#10-bills)
11. [Goals](#11-goals)
12. [Insights](#12-insights)
13. [Data models](#13-data-models)
14. [Business rules](#14-business-rules)
15. [Configuration](#15-configuration)

---

## 1. Quick start

Start the server:

```
cd backend
python -m pip install -r requirements.txt
copy .env.example .env
python -m uvicorn app.main:app --reload
```

A demo user (`demo` / `Demo2026`) with 14 months of data is created on first start.

Sign in, then call a protected endpoint with the token:

```
curl -X POST http://127.0.0.1:8000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\": \"demo\", \"password\": \"Demo2026\"}"

curl http://127.0.0.1:8000/api/accounts ^
  -H "Authorization: Bearer <access_token from the login response>"
```

(On macOS or Linux replace `^` with `\`.)

---

## 2. Conventions

| Topic | Rule |
|-------|------|
| Format | JSON in, JSON out (`Content-Type: application/json`), except the CSV export |
| Money | Sent as numbers or numeric strings with at most 2 decimal places and 12 digits in total (for example `1499.50`). Returned as numbers. Currency is Indian rupees (INR) |
| Dates | `YYYY-MM-DD` (for example `2026-12-21`) |
| Timestamps | ISO 8601 in UTC with a `Z` suffix (for example `2026-12-21T09:55:50.193669Z`) |
| Months | `YYYY-MM` (for example `2026-12`) |
| IDs | Positive integers |
| Ownership | Every record belongs to the signed-in user. Asking for another user's record returns `404`, never `403`, so IDs of other users cannot be discovered |
| Text | Leading and trailing spaces are trimmed. Optional text sent as an empty string is stored as `null` |
| Deletes | Return `204 No Content` with an empty body |

### Error format

Every error has a `detail` field.

Simple errors (`401`, `404`, `409`) carry a message string:

```json
{ "detail": "Account not found" }
```

Validation errors (`422`) carry a list, one entry per problem. `loc` points to the field:

```json
{
  "detail": [
    {
      "type": "greater_than",
      "loc": ["body", "amount"],
      "msg": "Input should be greater than 0",
      "input": -5,
      "ctx": { "gt": 0 }
    }
  ]
}
```

### Status codes used

| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 204 | Deleted, no body |
| 401 | Missing, invalid or expired token; or wrong username or password at login |
| 404 | The record does not exist or belongs to another user |
| 409 | Conflict: username taken, duplicate budget category, or the bill is already paid |
| 422 | Request failed validation |

---

## 3. Authentication

Kosh uses **JWT bearer tokens**.

1. `POST /api/auth/register` creates the user.
2. `POST /api/auth/login` returns an `access_token`.
3. Send it on every protected request:

```
Authorization: Bearer <access_token>
```

| Property | Value |
|----------|-------|
| Algorithm | HS256 |
| Lifetime | 60 minutes (setting `ACCESS_TOKEN_EXPIRE_MINUTES`) |
| Token subject (`sub`) | the user id |
| Password storage | bcrypt hash, the plain password is never stored |
| Refresh tokens | none; sign in again after expiry |

A missing, malformed or expired token returns `401` with `{"detail": "Not authenticated"}` and the header `WWW-Authenticate: Bearer`.

---

## 4. Reference values (enums)

### Account types (`account_type`)
`savings`, `current`, `credit_card`, `cash`, `wallet`

### Account colours (`color`)
`graphite`, `lime`, `ocean`, `ember`, `plum`, `sand` (used by the frontend to colour the account card)

### Transaction types (`transaction_type`)
`income`, `expense`

### Payment methods (`payment_method`)
`upi`, `card`, `cash`, `bank_transfer`, `other`

### Income categories
`salary`, `freelance`, `investments`, `refunds`, `gifts`, `other_income`

### Expense categories
`housing`, `groceries`, `dining`, `transport`, `shopping`, `utilities`, `health`, `entertainment`, `education`, `travel`, `subscriptions`, `insurance`, `savings`, `other_expense`

`savings` means money moved into savings. It lowers the account balance but is **not counted as spending** in any insight or budget (see [Business rules](#14-business-rules)).

### Goal types (`goal_type`)
`savings` (save up to a target), `budget` (cap monthly spending in one category)

### Bill status (`status`, computed)
| Value | When |
|-------|------|
| `overdue` | unpaid and the due date has passed |
| `due_soon` | unpaid and due within the next 0 to 7 days |
| `upcoming` | unpaid and due in more than 7 days |
| `paid` | marked as paid |

### Goal status (`status`, computed)
| Goal type | Value | When |
|-----------|-------|------|
| savings | `in_progress` | saved amount below target |
| savings | `completed` | saved amount reached or passed target |
| budget | `on_track` | spent less than 80% of the limit this month |
| budget | `near_limit` | spent 80% to 100% of the limit |
| budget | `over_budget` | spent more than the limit |

---

## 5. Endpoint summary

| # | Method | Path | Auth | Purpose |
|---|--------|------|------|---------|
| 1 | GET | `/api/health` | No | Server health check |
| 2 | POST | `/api/auth/register` | No | Create a user |
| 3 | POST | `/api/auth/login` | No | Sign in, get a token |
| 4 | GET | `/api/auth/me` | Yes | Current user |
| 5 | GET | `/api/accounts` | Yes | List accounts with total balance |
| 6 | POST | `/api/accounts` | Yes | Add an account |
| 7 | PATCH | `/api/accounts/{account_id}` | Yes | Edit an account |
| 8 | DELETE | `/api/accounts/{account_id}` | Yes | Delete an account and its transactions |
| 9 | GET | `/api/transactions` | Yes | List transactions with filters and paging |
| 10 | POST | `/api/transactions` | Yes | Record income or an expense |
| 11 | GET | `/api/transactions/export` | Yes | Download transactions as CSV |
| 12 | DELETE | `/api/transactions/{transaction_id}` | Yes | Delete a transaction |
| 13 | GET | `/api/bills` | Yes | List bills |
| 14 | POST | `/api/bills` | Yes | Add a bill |
| 15 | GET | `/api/bills/reminders` | Yes | Bills due soon or overdue |
| 16 | PATCH | `/api/bills/{bill_id}` | Yes | Edit an unpaid bill |
| 17 | DELETE | `/api/bills/{bill_id}` | Yes | Delete a bill |
| 18 | POST | `/api/bills/{bill_id}/pay` | Yes | Pay a bill from an account |
| 19 | GET | `/api/goals` | Yes | List goals with progress |
| 20 | POST | `/api/goals` | Yes | Create a savings goal or a budget |
| 21 | PATCH | `/api/goals/{goal_id}` | Yes | Edit a goal |
| 22 | DELETE | `/api/goals/{goal_id}` | Yes | Delete a goal |
| 23 | GET | `/api/insights/summary` | Yes | Headline figures for this month |
| 24 | GET | `/api/insights/monthly` | Yes | Income vs spending per month |
| 25 | GET | `/api/insights/categories` | Yes | Spending by category for a month |
| 26 | GET | `/openapi.json`, `/docs`, `/redoc` | No | Generated API description and docs |

---

## 6. Health

### GET `/api/health`

Checks that the API is running. Used by monitoring and by developers.

- **Auth:** not required
- **Parameters:** none

**Response `200`**
```json
{ "status": "ok" }
```

---

## 7. Auth endpoints

### POST `/api/auth/register`

Creates a new user account. Used by the **Create account** screen.

- **Auth:** not required

**Body**

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `username` | string | yes | 3 to 30 characters; letters, numbers, dots and underscores only; trimmed and stored in lowercase, so `Priya.Sharma` and `priya.sharma` are the same user |
| `password` | string | yes | 8 to 72 characters (at most 72 bytes in UTF-8, the bcrypt limit); at least one letter and one number |

**Example request**
```json
{ "username": "priya.sharma", "password": "Budget2026" }
```

**Response `201`** (the password is never returned)
```json
{ "id": 7, "username": "priya.sharma", "created_at": "2026-12-21T10:02:11.418201Z" }
```

**Errors**

| Code | When | `detail` |
|------|------|----------|
| 409 | Username already exists (case-insensitive) | `"That username is already taken"` |
| 422 | Username or password breaks a rule | validation list, for example `"Password must contain at least one letter and one number"` |

---

### POST `/api/auth/login`

Signs a user in and returns a bearer token. Used by the **Sign in** screen and the **Try the live demo** button.

- **Auth:** not required

**Body**

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `username` | string | yes | 1 to 30 characters, case-insensitive |
| `password` | string | yes | 1 to 72 characters, at most 72 bytes |

**Example request**
```json
{ "username": "demo", "password": "Demo2026" }
```

**Response `200`**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5...",
  "token_type": "bearer",
  "user": { "id": 3, "username": "demo", "created_at": "2026-12-21T09:55:50.193669Z" }
}
```

**Errors**

| Code | When | `detail` |
|------|------|----------|
| 401 | Unknown username or wrong password (one message for both, so usernames cannot be probed) | `"Incorrect username or password"` |
| 422 | Missing field or over-long password | validation list |

---

### GET `/api/auth/me`

Returns the signed-in user. The frontend calls it on page load to restore a saved session.

- **Auth:** required
- **Parameters:** none

**Response `200`**
```json
{ "id": 3, "username": "demo", "created_at": "2026-12-21T09:55:50.193669Z" }
```

**Errors:** `401` when the token is missing, invalid or expired.

---

## 8. Accounts

Bank accounts, cards, cash and wallets. The **balance changes only through transactions** (and bill payments); it cannot be edited directly.

### GET `/api/accounts`

Lists all of the user's accounts and the total balance. Used by the Accounts page, the dashboard and every account picker.

- **Auth:** required
- **Parameters:** none

**Response `200`**

| Field | Type | Description |
|-------|------|-------------|
| `accounts` | [Account](#account)[] | Oldest first |
| `total_balance` | number | Sum of every balance; credit card debt (negative balances) is subtracted |

```json
{
  "accounts": [
    {
      "id": 1,
      "name": "ICICI Salary",
      "account_type": "savings",
      "institution": "ICICI Bank",
      "last_four": "3307",
      "balance": 143633.0,
      "color": "graphite",
      "created_at": "2026-12-21T09:55:50.198332Z"
    }
  ],
  "total_balance": 589022.0
}
```

---

### POST `/api/accounts`

Adds an account. Used by the **Add account** dialog.

- **Auth:** required

**Body**

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `name` | string | yes | 1 to 60 characters, for example `HDFC Savings` |
| `account_type` | string | yes | one of the [account types](#account-types-account_type) |
| `institution` | string or null | no | up to 60 characters, for example `HDFC Bank` |
| `last_four` | string or null | no | exactly 4 digits. Kosh never stores a full card number or CVV |
| `opening_balance` | number | no | default `0`; may be negative (for a credit card that already has dues) |
| `color` | string | no | one of the [account colours](#account-colours-color), default `graphite` |

**Example request**
```json
{
  "name": "HDFC Savings",
  "account_type": "savings",
  "institution": "HDFC Bank",
  "last_four": "4821",
  "opening_balance": 25000,
  "color": "ocean"
}
```

**Response `201`:** the new [Account](#account), with `balance` equal to `opening_balance`.

**Errors:** `422` for a missing name, an unknown type or colour, or `last_four` that is not 4 digits.

---

### PATCH `/api/accounts/{account_id}`

Edits an account's details. Only the fields you send are changed. Sending `null` for `institution` or `last_four` clears it. The balance cannot be changed here.

- **Auth:** required

**Path parameters**

| Name | Type | Description |
|------|------|-------------|
| `account_id` | integer | the account to edit |

**Body** (all optional)

| Field | Type | Rules |
|-------|------|-------|
| `name` | string | 1 to 60 characters |
| `institution` | string or null | up to 60 characters |
| `last_four` | string or null | exactly 4 digits |
| `color` | string | one of the account colours |

**Example request**
```json
{ "name": "HDFC Salary", "color": "lime" }
```

**Response `200`:** the updated [Account](#account).

**Errors:** `404` `"Account not found"`; `422` for invalid values.

---

### DELETE `/api/accounts/{account_id}`

Deletes an account. **All of its transactions are deleted too.** Bills that were paid from it keep their paid status, with `paid_from_account_id` set to `null`.

- **Auth:** required
- **Path parameters:** `account_id` (integer)

**Response `204`:** empty body.

**Errors:** `404` `"Account not found"`.

---

## 9. Transactions

Every rupee in or out. Creating a transaction **adds** (income) or **subtracts** (expense) its amount from the account balance; deleting it reverses that.

### GET `/api/transactions`

Lists transactions, newest first (by date, then by id), with optional filters and paging. Used by the Transactions page and the dashboard's recent activity.

- **Auth:** required

**Query parameters** (all optional, combine freely)

| Name | Type | Default | Rules and meaning |
|------|------|---------|-------------------|
| `limit` | integer | `50` | 1 to 200; page size |
| `offset` | integer | `0` | 0 or more; how many matching rows to skip |
| `transaction_type` | string | none | `income` or `expense` |
| `account_id` | integer | none | only this account |
| `category` | string | none | one category value, for example `dining` |
| `search` | string | none | up to 120 characters; case-insensitive "contains" match on the description. `%` and `_` are matched literally |
| `date_from` | date | none | on or after this date (`YYYY-MM-DD`) |
| `date_to` | date | none | on or before this date |

**Example:** `GET /api/transactions?transaction_type=expense&category=dining&limit=20&offset=20`

**Response `200`**

| Field | Type | Description |
|-------|------|-------------|
| `items` | [Transaction](#transaction)[] | this page of results |
| `total_count` | integer | number of transactions matching the filters, across all pages |

```json
{
  "items": [
    {
      "id": 518,
      "account_id": 1,
      "account_name": "ICICI Salary",
      "goal_id": null,
      "goal_name": null,
      "bill_id": null,
      "transaction_type": "expense",
      "category": "transport",
      "description": "Namma Metro recharge",
      "payment_method": "upi",
      "amount": 500.0,
      "occurred_on": "2026-12-19",
      "created_at": "2026-12-21T09:55:50.596783Z"
    }
  ],
  "total_count": 580
}
```

**Errors:** `422` for a bad date, an unknown `transaction_type`, or `limit`/`offset` out of range.

---

### POST `/api/transactions`

Records income or an expense against an account. Used by the **Add transaction** dialog (Transactions page and dashboard).

- **Auth:** required

**Body**

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `account_id` | integer | yes | must be one of your accounts |
| `transaction_type` | string | yes | `income` or `expense` |
| `category` | string | yes | must belong to the chosen type: an [income category](#income-categories) for income, an [expense category](#expense-categories) for expenses |
| `description` | string | yes | 1 to 120 characters, the "item", for example `BigBasket order` |
| `payment_method` | string | yes | one of the [payment methods](#payment-methods-payment_method) |
| `amount` | number | yes | greater than 0, at most 2 decimals; the sign comes from `transaction_type` |
| `occurred_on` | date | yes | `YYYY-MM-DD` |
| `goal_id` | integer or null | no | link to one of your goals; for a savings goal the amount counts toward its progress |

**Example request**
```json
{
  "account_id": 1,
  "transaction_type": "expense",
  "category": "groceries",
  "description": "BigBasket order",
  "payment_method": "upi",
  "amount": 1486,
  "occurred_on": "2026-12-19"
}
```

**Response `201`:** the new [Transaction](#transaction). The account balance has already been updated.

**Errors**

| Code | When | `detail` |
|------|------|----------|
| 404 | `account_id` or `goal_id` is not yours or does not exist | `"Account not found"` / `"Goal not found"` |
| 422 | Amount not positive, unknown values, or a category from the wrong type | for example `"Choose a valid income category"` |

---

### GET `/api/transactions/export`

Downloads the user's transactions as a **CSV file** for spreadsheets. Used by the **Export CSV** button, which passes the current filters.

- **Auth:** required
- **Query parameters:** the same filters as the list endpoint: `transaction_type`, `account_id`, `category`, `search`, `date_from`, `date_to`. There is no paging, so every matching row is exported.

**Response `200`**
- `Content-Type: text/csv`
- `Content-Disposition: attachment; filename="transactions.csv"`

Columns: `Date, Description, Category, Type, Account, Payment method, Goal, Amount`

```
Date,Description,Category,Type,Account,Payment method,Goal,Amount
2026-12-19,Zomato order,Dining,Expense,ICICI Salary,UPI,,760.00
2026-12-17,Swiggy order,Dining,Expense,ICICI Salary,UPI,,1120.00
```

Text cells that start with `=`, `+`, `-` or `@` get a leading apostrophe, so a spreadsheet program does not run them as formulas (CSV injection protection).

---

### DELETE `/api/transactions/{transaction_id}`

Deletes a transaction and **reverses its effect on the account balance**. If the transaction was created by paying a bill (`bill_id` is set), the bill is marked **unpaid** again.

- **Auth:** required
- **Path parameters:** `transaction_id` (integer)

**Response `204`:** empty body.

**Errors:** `404` `"Transaction not found"`.

---

## 10. Bills

Upcoming payments with due dates, reminders and payment history.

### GET `/api/bills`

Lists bills with their computed `status` and `days_until_due`. Used by the Bills page and the dashboard.

- **Auth:** required

**Query parameters**

| Name | Type | Default | Values |
|------|------|---------|--------|
| `status` | string | `all` | `all`, `unpaid`, `paid` |

**Ordering:** unpaid bills first by due date (soonest first), then paid bills by payment date (most recent first).

**Response `200`:** [Bill](#bill)[]

```json
[
  {
    "id": 42,
    "name": "BESCOM electricity",
    "description": "Monthly electricity bill",
    "category": "utilities",
    "amount": 1430.0,
    "due_date": "2026-12-18",
    "is_paid": false,
    "paid_on": null,
    "paid_from_account_id": null,
    "status": "overdue",
    "days_until_due": -3
  }
]
```

**Errors:** `422` for a `status` value outside the list.

---

### POST `/api/bills`

Adds a bill. Used by the **Add bill** dialog.

- **Auth:** required

**Body**

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `name` | string | yes | 1 to 60 characters, for example `Airtel broadband` |
| `description` | string or null | no | up to 160 characters |
| `category` | string | yes | an [expense category](#expense-categories); used for the expense recorded when the bill is paid |
| `amount` | number | yes | greater than 0, at most 2 decimals |
| `due_date` | date | yes | `YYYY-MM-DD` |

**Example request**
```json
{
  "name": "Airtel broadband",
  "description": "200 Mbps fibre plan",
  "category": "utilities",
  "amount": 1179,
  "due_date": "2026-12-23"
}
```

**Response `201`:** the new [Bill](#bill), with `status` and `days_until_due` already computed.

**Errors:** `422` for a non-expense category, a non-positive amount or a bad date.

---

### GET `/api/bills/reminders`

Returns **unpaid bills that are overdue or due within the next N days**, soonest first. Powers the bell icon in the top bar.

- **Auth:** required

**Query parameters**

| Name | Type | Default | Rules |
|------|------|---------|-------|
| `within_days` | integer | `7` | 0 to 365 |

**Response `200`:** [Bill](#bill)[] (same shape as the list).

**Errors:** `422` when `within_days` is out of range.

---

### PATCH `/api/bills/{bill_id}`

Edits an **unpaid** bill. Only the fields you send change.

- **Auth:** required
- **Path parameters:** `bill_id` (integer)

**Body** (all optional): `name`, `description`, `category`, `amount`, `due_date`, with the same rules as create.

**Response `200`:** the updated [Bill](#bill).

**Errors**

| Code | When | `detail` |
|------|------|----------|
| 404 | Bill not found | `"Bill not found"` |
| 409 | The bill is already paid | `"This bill is already paid"` |
| 422 | Invalid values | validation list |

---

### DELETE `/api/bills/{bill_id}`

Deletes a bill. A payment transaction already recorded for it stays in the transaction history.

- **Auth:** required
- **Path parameters:** `bill_id` (integer)

**Response `204`:** empty body.

**Errors:** `404` `"Bill not found"`.

---

### POST `/api/bills/{bill_id}/pay`

Marks a bill as paid **and records the payment as an expense** from the chosen account, lowering its balance. Used by **Mark as paid** and the timeline dots on the Bills page.

- **Auth:** required
- **Path parameters:** `bill_id` (integer)

**Body**

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `account_id` | integer | yes | one of your accounts |
| `paid_on` | date or null | no | defaults to today |

**Example request**
```json
{ "account_id": 2, "paid_on": "2026-12-21" }
```

**What happens**
1. An expense transaction is created: category = the bill's category, description = the bill's name, payment method `bank_transfer`, amount = the bill's amount, date = `paid_on`, linked to the bill through `bill_id`.
2. The account balance drops by the amount.
3. The bill becomes `is_paid: true`, `status: "paid"`, `days_until_due: null`, with `paid_on` and `paid_from_account_id` set.

**Response `200`:** the updated [Bill](#bill).

**Errors**

| Code | When | `detail` |
|------|------|----------|
| 404 | Bill or account not found | `"Bill not found"` / `"Account not found"` |
| 409 | Already paid | `"This bill is already paid"` |

---

## 11. Goals

Two kinds of goal:
- **Savings goal:** save up to a target. Progress = the total of transactions linked to the goal.
- **Monthly budget:** cap spending in one expense category. Progress = this calendar month's spending in that category.

### GET `/api/goals`

Lists all goals with live progress. Savings goals come before budgets. Used by the Goals page, the Expenses page and the dashboard.

- **Auth:** required
- **Parameters:** none

**Response `200`:** [Goal](#goal)[]

```json
[
  {
    "id": 1,
    "name": "Goa trip",
    "description": "Four days in North Goa with college friends",
    "goal_type": "savings",
    "category": null,
    "target_amount": 50000.0,
    "deadline": "2026-09-28",
    "current_amount": 50000.0,
    "remaining_amount": 0.0,
    "progress_percent": 100.0,
    "previous_amount": null,
    "change_percent": null,
    "status": "completed",
    "created_at": "2026-12-21T09:55:50.203173Z"
  }
]
```

---

### POST `/api/goals`

Creates a savings goal or a monthly budget. Used by the **New goal** dialog.

- **Auth:** required

**Body**

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `name` | string | yes | 1 to 60 characters |
| `description` | string or null | no | up to 160 characters |
| `goal_type` | string | yes | `savings` or `budget` |
| `target_amount` | number | yes | greater than 0; the savings target, or the monthly spending limit |
| `category` | string | budget only | required for a budget: an expense category except `savings`; ignored for savings goals |
| `deadline` | date or null | no | savings goals only; ignored for budgets |

**Example: savings goal**
```json
{
  "name": "Emergency fund",
  "description": "Six months of living expenses",
  "goal_type": "savings",
  "target_amount": 233400,
  "deadline": "2027-08-28"
}
```

**Example: monthly budget**
```json
{ "name": "Eating out", "goal_type": "budget", "category": "dining", "target_amount": 13900 }
```

**Response `201`:** the new [Goal](#goal) with progress already computed.

**Errors**

| Code | When | `detail` |
|------|------|----------|
| 409 | A budget for that category already exists | `"You already have a budget for this category"` |
| 422 | Budget without a category (`"A budget needs a spending category"`), budget on `savings` (`"Savings transfers cannot have a budget"`), or other invalid values | validation list |

---

### PATCH `/api/goals/{goal_id}`

Edits a goal. The goal type and a budget's category cannot be changed (delete and recreate instead). `deadline` is ignored for budgets.

- **Auth:** required
- **Path parameters:** `goal_id` (integer)

**Body** (all optional)

| Field | Type | Rules |
|-------|------|-------|
| `name` | string | 1 to 60 characters |
| `description` | string or null | up to 160 characters |
| `target_amount` | number | greater than 0 |
| `deadline` | date or null | savings goals only |

**Response `200`:** the updated [Goal](#goal).

**Errors:** `404` `"Goal not found"`; `422` for invalid values.

---

### DELETE `/api/goals/{goal_id}`

Deletes a goal. Linked transactions are kept, with `goal_id` set to `null`.

- **Auth:** required
- **Path parameters:** `goal_id` (integer)

**Response `204`:** empty body.

**Errors:** `404` `"Goal not found"`.

---

## 12. Insights

Read-only analytics computed from transactions, accounts and bills. All spending figures **exclude the `savings` category**. The queries avoid database-specific date functions, so they work on SQLite and MySQL.

### GET `/api/insights/summary`

Headline figures for the current calendar month. Used by the dashboard stat tiles and the Expenses page.

- **Auth:** required
- **Parameters:** none

**Response `200`**

| Field | Type | Description |
|-------|------|-------------|
| `total_balance` | number | sum of all account balances |
| `account_count` | integer | number of accounts |
| `month_income` | number | income this month |
| `month_expense` | number | spending this month |
| `previous_month_income` | number | income last month |
| `previous_month_expense` | number | spending last month |
| `net_this_month` | number | `month_income - month_expense` |
| `upcoming_bills_total` | number | total of unpaid bills due within 30 days, overdue included |
| `upcoming_bills_count` | integer | how many such bills |

```json
{
  "total_balance": 589022.0,
  "account_count": 6,
  "month_income": 106358.0,
  "month_expense": 70048.0,
  "previous_month_income": 104500.0,
  "previous_month_expense": 69274.0,
  "net_this_month": 36310.0,
  "upcoming_bills_total": 18845.0,
  "upcoming_bills_count": 6
}
```

---

### GET `/api/insights/monthly`

Income against spending (credit vs debit) for each of the last N months, oldest first. **Every month is present**, including months with no activity (as zeros). Used by the 12-month cash flow charts.

- **Auth:** required

**Query parameters**

| Name | Type | Default | Rules |
|------|------|---------|-------|
| `months` | integer | `12` | 1 to 36, counting the current month |

**Response `200`:** [MonthlyFlow](#monthlyflow)[]

```json
[
  { "month": "2026-11", "label": "Nov 2026", "income": 104500.0, "expense": 69274.0 },
  { "month": "2026-12", "label": "Dec 2026", "income": 106358.0, "expense": 70048.0 }
]
```

**Errors:** `422` when `months` is out of range.

---

### GET `/api/insights/categories`

Spending broken down by category for one month, with the change from the previous month. Used by the Expenses page and the dashboard's donut chart.

- **Auth:** required

**Query parameters**

| Name | Type | Default | Rules |
|------|------|---------|-------|
| `month` | string | current month | `YYYY-MM` with month `01` to `12` |

**Response `200`**

| Field | Type | Description |
|-------|------|-------------|
| `month` | string | the month reported |
| `total` | number | total spending that month |
| `previous_total` | number | total spending the month before |
| `categories` | [CategorySpend](#categoryspend)[] | largest first; categories spent only last month appear with `amount: 0` |

```json
{
  "month": "2026-12",
  "total": 70048.0,
  "previous_total": 69274.0,
  "categories": [
    {
      "category": "housing",
      "amount": 24500.0,
      "previous_amount": 24500.0,
      "change_percent": 0.0,
      "share_percent": 35.0
    }
  ]
}
```

**Errors:** `422` for a malformed month such as `2026-13` or `2026-1`.

---

## 13. Data models

### User
| Field | Type | Description |
|-------|------|-------------|
| `id` | integer | |
| `username` | string | lowercase |
| `created_at` | timestamp | UTC |

### Account
| Field | Type | Description |
|-------|------|-------------|
| `id` | integer | |
| `name` | string | |
| `account_type` | enum | see [account types](#account-types-account_type) |
| `institution` | string or null | |
| `last_four` | string or null | 4 digits |
| `balance` | number | current balance; negative for credit card debt |
| `color` | enum | see [account colours](#account-colours-color) |
| `created_at` | timestamp | |

### Transaction
| Field | Type | Description |
|-------|------|-------------|
| `id` | integer | |
| `account_id` | integer | |
| `account_name` | string | name of the account, for display |
| `goal_id` | integer or null | linked goal |
| `goal_name` | string or null | name of the linked goal |
| `bill_id` | integer or null | set when created by paying a bill |
| `transaction_type` | enum | `income` or `expense` |
| `category` | string | |
| `description` | string | |
| `payment_method` | enum | |
| `amount` | number | always positive |
| `occurred_on` | date | |
| `created_at` | timestamp | when it was recorded |

### Bill
| Field | Type | Description |
|-------|------|-------------|
| `id` | integer | |
| `name` | string | |
| `description` | string or null | |
| `category` | string | expense category |
| `amount` | number | |
| `due_date` | date | |
| `is_paid` | boolean | |
| `paid_on` | date or null | |
| `paid_from_account_id` | integer or null | |
| `status` | enum | `overdue`, `due_soon`, `upcoming`, `paid` (computed) |
| `days_until_due` | integer or null | negative when overdue, `null` when paid (computed) |

### Goal
| Field | Type | Description |
|-------|------|-------------|
| `id` | integer | |
| `name` | string | |
| `description` | string or null | |
| `goal_type` | enum | `savings` or `budget` |
| `category` | string or null | budgets only |
| `target_amount` | number | savings target or monthly limit |
| `deadline` | date or null | savings only |
| `current_amount` | number | saved so far (savings) or spent this month (budget) |
| `remaining_amount` | number | `target - current`, never below 0 |
| `progress_percent` | number | `current / target * 100`, 1 decimal, can exceed 100 |
| `previous_amount` | number or null | budgets: last month's spending in the category |
| `change_percent` | number or null | budgets: month-over-month change; `null` when last month was 0 |
| `status` | enum | see [goal status](#goal-status-status-computed) |
| `created_at` | timestamp | |

### MonthlyFlow
| Field | Type | Description |
|-------|------|-------------|
| `month` | string | `YYYY-MM` |
| `label` | string | for example `Dec 2026` |
| `income` | number | |
| `expense` | number | excludes savings transfers |

### CategorySpend
| Field | Type | Description |
|-------|------|-------------|
| `category` | string | |
| `amount` | number | spending this month |
| `previous_amount` | number | spending the month before |
| `change_percent` | number or null | `null` when the previous month was 0 |
| `share_percent` | number | share of the month's total, 1 decimal |

---

## 14. Business rules

1. **Balances move only through transactions.** Create: income adds, expense subtracts. Delete: the effect is reversed. Paying a bill creates an expense.
2. **Savings transfers are not spending.** The `savings` category lowers the account balance but is left out of `month_expense`, monthly expense, category breakdowns and budgets. A budget cannot target it.
3. **Bill payment link.** A bill payment transaction carries `bill_id`. Deleting it marks the bill unpaid again so the history stays consistent.
4. **Cascades.**
   - Deleting an account deletes its transactions.
   - Deleting a goal unlinks its transactions.
   - Deleting a bill keeps its payment transaction.
5. **One budget per category per user** (`409` on duplicates).
6. **Privacy by design.** Only the last four card digits are stored; there is no field for full card numbers or CVV. Passwords are bcrypt-hashed.
7. **Ownership.** Every query is filtered by the signed-in user; other users' records answer `404`.
8. **Demo account.** On startup the API creates the `demo` user with 14 months of sample data, or rebuilds it when its newest transaction is older than the current month. A failure here is logged and never stops the API. Turn it off with `SEED_DEMO_DATA=false`. Run `python seed_demo_data.py` to rebuild it by hand.

---

## 15. Configuration

Settings are read from environment variables or `backend/.env` (see `.env.example`).

| Variable | Default | Purpose |
|----------|---------|---------|
| `DATABASE_URL` | `sqlite:///./finance.db` | database connection; for MySQL use `mysql+pymysql://user:password@host/dbname` with the PyMySQL driver installed |
| `SECRET_KEY` | development value | signs JWT tokens; **set a long random value in any real deployment** |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | token lifetime |
| `CORS_ORIGINS` | `["http://localhost:5173","http://127.0.0.1:5173"]` | browser origins allowed to call the API |
| `SEED_DEMO_DATA` | `true` | create or refresh the demo account on startup |

The frontend dev server (`npm run dev`) proxies `/api` to `http://127.0.0.1:8000`, so the browser calls the API on the same origin.
