# Kosh: Personal Finance Management System

A full-stack personal finance tracker built as the S3 Datacom training project. Kosh keeps your bank accounts, cards, cash and wallets in one place, logs every rupee in and out, reminds you before bills are due, shows where your money goes each month, and tracks savings goals and monthly budgets.

## Features

| Module | What it does |
|--------|--------------|
| Landing page | Public page with a live app preview, feature overview and one-click demo |
| 1. Authentication | Sign up and sign in with bcrypt-hashed passwords and JWT sessions |
| 2. Accounts | Savings, current, credit card, cash and wallet accounts shown as cards; total net worth updates automatically |
| 3. Transactions | Income and expense history with filters, search, pagination, detail view, undo delete and CSV export |
| 4. Bills | Upcoming, overdue and paid bills, a 14-day timeline, reminders in the top bar, pay from any account |
| 5. Expenses | 12-month income vs spending chart, category breakdown with month-over-month change |
| 6. Goals | Savings goals with progress rings and monthly budgets that warn at 80% |
| 7. Dashboard | One-screen overview of balance, cash flow, spending, bills, recent activity and goals |

## Tech stack

- **Frontend:** React 19, Vite, React Router, plain CSS with design tokens, Recharts, lucide-react
- **Backend:** FastAPI, SQLAlchemy 2, Pydantic, PyJWT, bcrypt
- **Database:** SQLite by default (MySQL ready through `DATABASE_URL`)
- **Tests:** pytest (121 tests)

The project brief asked for Django and PostgreSQL. This build uses FastAPI and SQLite instead, as Django had not been taught yet.

## Run it locally

Backend:
```
cd backend
python -m pip install -r requirements.txt
copy .env.example .env
python -m uvicorn app.main:app --reload
```
API docs open at http://127.0.0.1:8000/docs. A demo account with 14 months of sample data is created on first start.

Frontend:
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 and click **Try the live demo**, or sign in as `demo` / `Demo2026`.

Tests:
```
cd backend
python -m pytest
```

## Documents

- [API_DOCUMENTATION.md](API_DOCUMENTATION.md): every endpoint with parameters, request and response examples, and errors
- [MASTER_PLAN.md](MASTER_PLAN.md): scope, data model, API contract and screens
- [UI_REDESIGN_PLAN.md](UI_REDESIGN_PLAN.md): the visual design system, effects and motion
- [PROGRESS.md](PROGRESS.md): what was built and verified, step by step
