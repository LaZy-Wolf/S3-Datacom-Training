# Personal Finance Management System (PFMS): Master Plan

This file is the single source of truth for what we build. If code and this plan disagree, fix one of them on purpose and record why in `PROGRESS.md`.

## 1. Goal

A web application that lets a person track spending across accounts, log transactions, stay ahead of bills, understand where money goes, and work toward savings goals and monthly budgets.

## 2. Technology Decisions

| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | React 19 + Vite | Matches what we already use in class |
| Routing | React Router 7 | One URL per screen, deep-linkable |
| Styling | Plain CSS with design tokens (CSS variables) | No framework to learn; tokens drive light and dark themes |
| Icons | lucide-react | One consistent stroke icon family |
| Charts | Recharts | Accessible SVG charts with tooltips, works with React 19 |
| Backend | FastAPI | Typed API layer, automatic docs at `/docs` |
| ORM | SQLAlchemy 2 | Same ORM used in `Prod-Invo` |
| Database | SQLite (default), MySQL 8 ready | Zero setup; switch by changing `DATABASE_URL` |
| Auth | JWT bearer tokens (PyJWT) + bcrypt | Stateless, industry standard |
| Tests | pytest + FastAPI TestClient | In-memory database per test |

**Deviation from the brief:** the brief asks for Django + PostgreSQL. We do not use Django (not yet taught) or PostgreSQL. FastAPI covers authentication and the API; SQLAlchemy covers the ORM role.

```
React (frontend)  ->  FastAPI (API + auth)  ->  SQLAlchemy  ->  SQLite / MySQL
```

**Deviation from the brief's screenshots:** the brief's screenshots are reference wireframes, not a visual spec. We keep every feature they show and use our own design system (section 4).

## 3. Folder Layout

```
Personal-Finance-Manager/
├── MASTER_PLAN.md
├── PROGRESS.md
├── backend/
│   ├── app/
│   │   ├── main.py            application, CORS, router registration
│   │   ├── config.py          settings from environment / .env
│   │   ├── database.py        engine, session factory, Base
│   │   ├── constants.py       categories, account types, payment methods
│   │   ├── models.py          SQLAlchemy tables
│   │   ├── schemas.py         Pydantic request / response models
│   │   ├── security.py        password hashing and JWT
│   │   ├── dependencies.py    get_current_user
│   │   ├── services.py        balance-changing operations shared by routers
│   │   └── routers/           auth, accounts, transactions, bills, goals, insights
│   ├── tests/
│   ├── seed_demo_data.py      rebuilds the demo user with 14 months of data (also done automatically on startup)
│   └── requirements.txt
└── frontend/
    └── src/
        ├── api/               client.js + one file per module
        ├── components/        shared UI (AppShell, Modal, FormField, ...)
        │   ├── charts/        chart components (Expenses module owns)
        │   └── <module>/      components used by one page only
        ├── constants/         finance.js (mirrors backend constants)
        ├── context/           AuthContext, ThemeContext, ToastContext
        ├── hooks/             useForm, useResource
        ├── pages/             one component per screen
        ├── styles/            tokens.css, base.css, components.css, shell.css, auth.css, pages/*.css
        └── utils/             format.js, validation.js
```

## 4. Design System

**Superseded by `UI_REDESIGN_PLAN.md` (v2, "Midnight Ledger").** The v1 notes below are kept for history.

### v1: "Graphite & Signal"

### 4.1 Design read
Operate-mode app UI for individuals managing their own money. The interface must feel calm, precise and trustworthy, like a well-made banking tool, not a crypto dashboard. Numbers are the hero; chrome stays quiet.

Rejected on purpose: the "trust navy + profit green" finance reflex, the purple "AI dashboard" look from the brief's screenshots, glassmorphism, gradient text, rows of identical icon cards.

### 4.2 Color
All colors are tokens in `styles/tokens.css`, defined for light and dark. Components never use raw color values.

| Token | Role |
|-------|------|
| `--color-canvas` | page background |
| `--color-surface` | cards, tables, modals |
| `--color-surface-sunken` | inputs, table header, subtle fills |
| `--color-border`, `--color-border-strong` | hairlines, input borders |
| `--color-text`, `--color-text-muted`, `--color-text-subtle` | text hierarchy (muted and subtle both pass 4.5:1 on surface) |
| `--color-sidebar`, `--color-sidebar-text`, `--color-sidebar-muted` | graphite navigation rail |
| `--color-accent` | signal lime fill: primary buttons, active nav marker, progress fills, key chart series on dark |
| `--color-on-accent` | text on accent (near-black) |
| `--color-accent-text` | accent-family text/links readable on surface |
| `--color-income`, `--color-income-surface` | positive money |
| `--color-expense`, `--color-expense-surface` | negative money, destructive |
| `--color-warning`, `--color-warning-surface` | due soon, near limit |
| `--color-chart-income`, `--color-chart-expense`, `--color-chart-grid`, `--color-chart-1..6` | data colors |

Rules: one accent (lime) only; money direction is never shown by color alone (always a `+` / `−` sign or a label); lime is never used as text on light surfaces.

### 4.3 Typography
- IBM Plex Sans for everything, IBM Plex Mono for small figure labels (account last four, dates in tables).
- All money uses `font-variant-numeric: tabular-nums`.
- Scale: 12 / 13 / 14 / 16 / 20 / 24 / 32 / 40px. Page titles 28px semibold, card titles 14px semibold uppercase-free, big figures 32–40px medium.

### 4.4 Layout
- Desktop (≥1024px): 248px graphite sidebar, content max-width 1240px, 32px gutters.
- Tablet / mobile (<1024px): sidebar becomes an off-canvas drawer opened from a top bar menu button.
- Spacing on a 4px grid: 4 / 8 / 12 / 16 / 24 / 32 / 48.
- Cards: 14px radius, 1px border, no shadow. Only modals, popovers and toasts get elevation.
- Each page: `PageHeader` (title, one-line description, one primary action on the right), then content.

### 4.5 Components (shared, in `components/`)
`AppShell`, `PageHeader`, `Modal` (native `<dialog>`), `ConfirmDialog`, `FormField` (input / select / textarea), `EmptyState`, `Skeleton`, `Money`, `StatusBadge`, toasts via `useToast()`.

### 4.6 Motion
- 150–220ms, `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`.
- Modals: fade + 8px rise. Toasts: slide in from bottom. Buttons: `scale(0.97)` on press.
- Progress bars animate width via `transform: scaleX()` on mount.
- Everything collapses to instant under `prefers-reduced-motion`.

### 4.7 Accessibility
Labels above every input, errors below with `aria-describedby`, visible `:focus-visible` rings, 44px touch targets, icon-only buttons have `aria-label`, skip link to main content, charts have a text summary.

## 5. Data Model

Money is `Numeric(12, 2)` in the database, numbers (2 decimals) in JSON. Currency is INR, formatted with `en-IN`.

### users
| Column | Type | Rules |
|--------|------|-------|
| id | int PK | |
| username | string(30) | unique, lowercase |
| password_hash | string(255) | bcrypt |
| created_at | datetime | |

### accounts
| Column | Type | Rules |
|--------|------|-------|
| id | int PK | |
| user_id | FK users | owner |
| name | string(60) | e.g. "HDFC Savings" |
| account_type | string(20) | `savings`, `current`, `credit_card`, `cash`, `wallet` |
| institution | string(60), nullable | bank or provider |
| last_four | string(4), nullable | digits only. Full card numbers and CVV are never stored |
| balance | numeric | current balance, changes only through transactions |
| color | string(20) | `graphite`, `lime`, `ocean`, `ember`, `plum`, `sand` |
| created_at | datetime | |

### transactions
| Column | Type | Rules |
|--------|------|-------|
| id | int PK | |
| user_id | FK users | |
| account_id | FK accounts, cascade delete | |
| goal_id | FK goals, nullable, set null on delete | |
| bill_id | FK bills, nullable, set null on delete | set when the transaction is a bill payment; deleting it marks the bill unpaid again |
| transaction_type | string(10) | `income` or `expense` |
| category | string(30) | from the income or expense list matching the type |
| description | string(120) | the "item" |
| payment_method | string(20) | `upi`, `card`, `cash`, `bank_transfer`, `other` |
| amount | numeric | > 0 |
| occurred_on | date | |
| created_at | datetime | |

Creating a transaction adds (income) or subtracts (expense) the amount from the account balance. Deleting reverses it.

### bills
| Column | Type | Rules |
|--------|------|-------|
| id | int PK | |
| user_id | FK users | |
| name | string(60) | |
| description | string(160), nullable | |
| category | string(30) | expense category |
| amount | numeric | > 0 |
| due_date | date | |
| is_paid | bool | |
| paid_on | date, nullable | |
| paid_from_account_id | FK accounts, nullable, set null on delete | |
| created_at | datetime | |

### goals
| Column | Type | Rules |
|--------|------|-------|
| id | int PK | |
| user_id | FK users | |
| name | string(60) | |
| description | string(160), nullable | |
| goal_type | string(10) | `savings` or `budget` |
| category | string(30), nullable | required for `budget` (expense category), unique per user |
| target_amount | numeric | > 0 |
| deadline | date, nullable | savings only |
| created_at | datetime | |

Progress:
- `savings`: `current_amount` = sum of amounts of transactions linked to the goal.
- `budget`: `current_amount` = this calendar month's expense total in the goal's category; `previous_amount` = last month's; `change_percent` month over month.

### Constants
- Income categories: `salary`, `freelance`, `investments`, `refunds`, `gifts`, `other_income`
- Expense categories: `housing`, `groceries`, `dining`, `transport`, `shopping`, `utilities`, `health`, `entertainment`, `education`, `travel`, `subscriptions`, `insurance`, `savings`, `other_expense`
- `savings` means money moved into savings (usually linked to a savings goal). It lowers the account balance but is **not spending**: every insight figure (summary, monthly, categories) and budget leaves it out, and a budget cannot target it.

## 6. API Contract

All paths start with `/api`. Everything except `auth/register`, `auth/login` and `health` needs `Authorization: Bearer <token>`. A resource owned by another user responds `404`. Validation errors respond `422`.

### Auth (Module 1)
| Method | Path | Body | Response |
|--------|------|------|----------|
| POST | `/auth/register` | `{username, password}` | `201 User` / `409` |
| POST | `/auth/login` | `{username, password}` | `{access_token, token_type, user}` / `401` |
| GET | `/auth/me` | | `User` |

### Accounts (Module 2)
`Account = {id, name, account_type, institution, last_four, balance, color, created_at}`

| Method | Path | Body | Response |
|--------|------|------|----------|
| GET | `/accounts` | | `{accounts: Account[], total_balance}` |
| POST | `/accounts` | `{name, account_type, institution?, last_four?, opening_balance, color}` | `201 Account` |
| PATCH | `/accounts/{id}` | `{name?, institution?, last_four?, color?}` | `Account` |
| DELETE | `/accounts/{id}` | | `204`, deletes its transactions |

### Transactions (Module 3)
`Transaction = {id, account_id, account_name, goal_id, goal_name, transaction_type, category, description, payment_method, amount, occurred_on, created_at}`

Filters (query string, all optional): `transaction_type`, `account_id`, `category`, `search` (matches description), `date_from`, `date_to`.

| Method | Path | Body | Response |
|--------|------|------|----------|
| GET | `/transactions?…filters&limit=50&offset=0` | | `{items: Transaction[], total_count}` newest first |
| POST | `/transactions` | `{account_id, goal_id?, transaction_type, category, description, payment_method, amount, occurred_on}` | `201 Transaction` |
| DELETE | `/transactions/{id}` | | `204` |
| GET | `/transactions/export?…filters` | | `text/csv` download `transactions.csv` |

### Bills (Module 4)
`Bill = {id, name, description, category, amount, due_date, is_paid, paid_on, paid_from_account_id, status, days_until_due}`
`status` is `overdue`, `due_soon` (0–7 days), `upcoming` or `paid`. `days_until_due` is negative when overdue, `null` when paid.

| Method | Path | Body | Response |
|--------|------|------|----------|
| GET | `/bills?status=all\|unpaid\|paid` | | `Bill[]` (unpaid by due date ascending, then paid by paid date descending) |
| POST | `/bills` | `{name, description?, category, amount, due_date}` | `201 Bill` |
| PATCH | `/bills/{id}` | any of the create fields | `Bill` (`409` if paid) |
| DELETE | `/bills/{id}` | | `204` |
| POST | `/bills/{id}/pay` | `{account_id, paid_on?}` | `Bill`; records an expense transaction. `409` if already paid |
| GET | `/bills/reminders?within_days=7` | | unpaid bills due within N days, overdue included |

### Goals (Module 6)
`Goal = {id, name, description, goal_type, category, target_amount, deadline, current_amount, remaining_amount, progress_percent, previous_amount, change_percent, status, created_at}`
`status`: savings `in_progress` / `completed`; budget `on_track` / `near_limit` (≥80%) / `over_budget`.

| Method | Path | Body | Response |
|--------|------|------|----------|
| GET | `/goals` | | `Goal[]` |
| POST | `/goals` | `{name, description?, goal_type, category?, target_amount, deadline?}` | `201 Goal` (`409` duplicate budget category) |
| PATCH | `/goals/{id}` | `{name?, description?, target_amount?, deadline?}` | `Goal` |
| DELETE | `/goals/{id}` | | `204`, linked transactions keep existing with `goal_id = null` |

### Insights (Modules 5 and 7)
| Method | Path | Response |
|--------|------|----------|
| GET | `/insights/summary` | `{total_balance, account_count, month_income, month_expense, previous_month_income, previous_month_expense, net_this_month, upcoming_bills_total, upcoming_bills_count}` (upcoming = unpaid, due within 30 days, overdue included) |
| GET | `/insights/monthly?months=12` | `[{month: "2026-01", label: "Jan 2026", income, expense}]` oldest first, every month present |
| GET | `/insights/categories?month=YYYY-MM` | `{month, total, previous_total, categories: [{category, amount, previous_amount, change_percent, share_percent}]}` spending only, largest first; categories spent only last month are included with amount 0 |

## 7. Screens

| Route | Module | Content |
|-------|--------|---------|
| `/welcome` | Landing | Public landing page: hero with live app preview, feature bento, cash-flow band, security facts, demo sign-in |
| `/login`, `/register` | 1 | Split layout: graphite brand panel with headline and a quiet data motif; form on the canvas side |
| `/` | 7 Dashboard | Net balance hero, this-month income / spend / net, 12-month cash flow chart, spending by category, upcoming bills, recent transactions, goals progress |
| `/accounts` | 2 | Total balance summary, account cards styled as physical cards (color, type, institution, last four), add / edit / delete |
| `/transactions` | 3 | Filter bar (type, account, category, date range, search), table with pagination, add transaction modal, delete, CSV export, row detail drawer or expandable row |
| `/bills` | 4 | Overdue / due soon / upcoming / paid groups, add / edit / delete, pay bill (choose account), bell reminders in the top bar |
| `/expenses` | 5 | Credit vs debit bar chart for 12 months, category breakdown with share and month-over-month change, month picker, budget goals month-over-month |
| `/goals` | 6 | Savings goals and monthly budgets with progress bars, add / edit / delete |

## 8. Module Status

| # | Module | Milestone | Status |
|---|--------|-----------|--------|
| 1 | User Authentication and Registration | M1 | Done |
| 2 | Accounts Management | M1 | Done |
| 3 | Transaction History | M2 | Done |
| 4 | Bill Management + reminders | M3 | Done |
| 5 | Expense Management | M4 | Done |
| 6 | Goal Setting and Tracking | M4 | Done |
| 7 | Dashboard Overview | M4 | Done |

## 9. Conventions
- Descriptive names; no abbreviations like `usr`, `cfg`, `txn`.
- No code comments; names and small functions carry the meaning.
- Backend: one router per module; ownership checks in every query; balance changes only in `services.py`.
- Frontend: all HTTP through `src/api/`; all colors, radii, shadows, durations through tokens; every list has loading, empty and error states.
- Secrets live in `backend/.env` (not committed).

## 10. How to Run

Backend:
```
cd backend
python -m pip install -r requirements.txt
copy .env.example .env
python seed_demo_data.py
python -m uvicorn app.main:app --reload
```
API docs: http://127.0.0.1:8000/docs. Tests: `python -m pytest`.

Frontend:
```
cd frontend
npm install
npm run dev
```
App: http://localhost:5173. Demo login: `demo` / `Demo2026`.
