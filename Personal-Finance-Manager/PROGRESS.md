# PFMS (Kosh): Progress Log

Newest entry on top. Each entry: date, what changed, what is verified, what is next.

## Current status

| Module | Status |
|--------|--------|
| 1. User Authentication and Registration | Done |
| 2. Accounts Management | Done |
| 3. Transaction History | Done |
| 4. Bill Management + reminders | Done |
| 5. Expense Management | Done |
| 6. Goal Setting and Tracking | Done |
| 7. Dashboard Overview | Done |
| Landing page + UI v2 | Done |

## Log

### 2026-12-21: UI v2 "Midnight Ledger", landing page, richer demo data
- Wrote `UI_REDESIGN_PLAN.md` after researching current fintech UI and applying the design-taste, taste-skill and ui-ux-pro-max skills.
- **Look:**
  - Dark by default, with a drifting aurora backdrop and glass used only on floating surfaces (sidebar, top bar, modals, popovers, toasts, hero cards).
  - Headings and figures in Bricolage Grotesque.
  - Layered real-world shadows, colour-tinted glows, light-catching edges, a border beam on hero objects, a shine sweep on buttons, inset inputs, glowing focus rings and themed scrollbars.
- **Motion:** staggered page entrance, count-up figures, growing bars and rings, a pointer-following spotlight on cards, and shimmer skeletons (including a skeleton for lazily loaded pages). All of it stops under reduced motion.
- **Landing page (`/welcome`):**
  - A glass nav and a hero with a live app preview and floating alert cards.
  - A feature bento of live fragments, a how-it-works section, a cash-flow band that animates once when it comes into view, security facts, and a closing call to action.
  - "Try the live demo" signs straight into the demo account.
- **Pages:**
  - Dashboard: bento layout with a balance hero, sparklines, a category donut, goal rings and a bills timeline.
  - Accounts: physical-card look with chip, sheen and a net-worth composition bar.
  - Transactions: grouped by day, with a glass filter bar.
  - Bills: a 14-day timeline strip.
  - Expenses: bento layout with gradient charts.
  - Goals: savings shown as progress rings, budgets as segmented meters.
- **Demo data:** 6 accounts and about 14 months of history. One goal is reached, and one budget is over its limit while another is near it. There are overdue and due-soon bills. The data is rebuilt automatically on startup when it is missing or from an earlier month.
- **Review fixes:**
  - Signing out from any page now lands on `/welcome`.
  - Undo is not offered for deleted bill payments, because the bill goes back to unpaid.
  - The demo data refreshes when the month changes.
  - A startup seeding failure no longer stops the API.
  - Removed lit-glass raw colours, blur on list buttons, and the sparkline drawing glitch.
  - Hover lift now eases properly after the entrance animation.
  - Category colours now match across pages.
  - Fixed the screen-reader figure in the cash-flow band.
- **Verified:**
  - `pytest`: 121 passed. `vite build`: clean.
  - In the browser: landing → demo → every page, dark and light, 375px mobile with no sideways scroll, the mobile menu, and sign out → landing.

### 2026-12-21: Full application and redesign
- Replaced the brief's look-alike UI with our own design system, "Graphite & Signal" (MASTER_PLAN section 4): light canvas, graphite sidebar, one lime accent, IBM Plex Sans, tabular figures, light and dark themes, responsive down to 375px. Product name: Kosh.
- New auth screen: split layout with a brand panel and cash-flow motif.
- App shell: sidebar navigation, mobile drawer, theme toggle, bill reminder bell with a popover.
- Built every module:
  - Backend: accounts, transactions (filters, pagination, CSV export), bills (status, reminders, pay), goals (savings and monthly budgets), insights (summary, 12-month flow, category breakdown).
  - Frontend: Accounts (card tiles, live card preview), Transactions (URL filters, detail view, undo delete), Bills (grouped by urgency, pay from account), Expenses (12-month credit vs debit chart, category breakdown with month-over-month change), Goals (savings progress and budgets) and the Dashboard.
- Added `seed_demo_data.py`, which creates the `demo` / `Demo2026` user with 12 months of realistic data.
- An independent review found these issues, and all are now fixed:
  - Previous-month totals were wrong.
  - The bell didn't refresh after bill changes.
  - Timestamps had no UTC offset.
  - A long multibyte password caused a 500 at login.
  - Deleting a bill payment left the bill marked paid.
  - Savings transfers were counted as spending.
  - The JS bundle was too large; routes are now lazy loaded.
- Verified:
  - `python -m pytest`: 116 passed.
  - `vite build`: clean.
  - In the browser: every page with demo data, paying a bill (toast, totals and bell update), dark theme, and 375px mobile with no horizontal scroll.
- Known limits:
  - The token is kept in localStorage with no refresh token, so users sign in again after 60 minutes.
  - Not tested on MySQL.
  - Bills don't repeat automatically.
- Next ideas: recurring bills, editing transactions, a transfer type between accounts.

### 2026-12-21: Module 1 complete
- Register, login and session endpoints, with bcrypt passwords and JWT tokens; 16 tests.
- First UI followed the brief's screenshots; replaced by the redesign above.

### 2026-12-21: Project set up
- Read the project brief and wrote `MASTER_PLAN.md`.
- Decided: FastAPI + SQLAlchemy + SQLite (MySQL-ready) instead of Django + PostgreSQL; React 19 + Vite frontend.
