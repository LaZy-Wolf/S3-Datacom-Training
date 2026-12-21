import { Plus } from "lucide-react";
import { useState } from "react";
import { fetchAccounts } from "../api/accounts.js";
import { fetchBills } from "../api/bills.js";
import { fetchGoals } from "../api/goals.js";
import { fetchCategoryBreakdown, fetchMonthlyFlow, fetchSummary } from "../api/insights.js";
import { fetchTransactions } from "../api/transactions.js";
import BalanceHero from "../components/dashboard/BalanceHero.jsx";
import CashFlowPanel from "../components/dashboard/CashFlowPanel.jsx";
import CategorySpendPanel from "../components/dashboard/CategorySpendPanel.jsx";
import GoalsProgress from "../components/dashboard/GoalsProgress.jsx";
import OnboardingCard from "../components/dashboard/OnboardingCard.jsx";
import RecentTransactions from "../components/dashboard/RecentTransactions.jsx";
import StatTiles from "../components/dashboard/StatTiles.jsx";
import UpcomingBills from "../components/dashboard/UpcomingBills.jsx";
import TransactionFormModal from "../components/transactions/TransactionFormModal.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import useResource from "../hooks/useResource.js";
import { currentMonthKey, displayNameFor, formatLongToday, greetingForNow } from "../utils/format.js";
import "../styles/pages/dashboard.css";

const RECENT_TRANSACTION_COUNT = 6;

function useDashboardData() {
  const summaryResource = useResource(fetchSummary);
  const accountsResource = useResource(fetchAccounts);
  const monthlyResource = useResource(() => fetchMonthlyFlow(12));
  const categoriesResource = useResource(() => fetchCategoryBreakdown(currentMonthKey()));
  const transactionsResource = useResource(() => fetchTransactions({ limit: RECENT_TRANSACTION_COUNT }));
  const billsResource = useResource(() => fetchBills("unpaid"));
  const goalsResource = useResource(fetchGoals);

  const resources = {
    summaryResource,
    accountsResource,
    monthlyResource,
    categoriesResource,
    transactionsResource,
    billsResource,
    goalsResource,
  };

  function reloadAll() {
    Object.values(resources).forEach((resource) => resource.reload());
  }

  return { ...resources, reloadAll };
}

export default function DashboardPage() {
  const { user } = useAuth();
  const dashboard = useDashboardData();
  const [isTransactionFormOpen, setIsTransactionFormOpen] = useState(false);

  const accounts = dashboard.accountsResource.data?.accounts;
  const goals = dashboard.goalsResource.data ?? [];
  const isNewUser = accounts !== undefined && accounts.length === 0;
  const greeting = user ? `${greetingForNow()}, ${displayNameFor(user.username)}` : greetingForNow();

  function openTransactionForm() {
    setIsTransactionFormOpen(true);
  }

  return (
    <div className="page">
      <header className="dashboard-header">
        <div className="dashboard-header__text">
          <p className="dashboard-header__date">{formatLongToday()}</p>
          <h1 className="dashboard-header__greeting">{greeting}</h1>
        </div>
        {!isNewUser && (
          <button
            type="button"
            className="button button--primary dashboard-header__action"
            onClick={openTransactionForm}
            disabled={!accounts}
          >
            <Plus aria-hidden="true" />
            Add transaction
          </button>
        )}
      </header>

      {isNewUser ? (
        <OnboardingCard
          progress={{
            hasAccount: false,
            hasTransaction: (dashboard.transactionsResource.data?.total_count ?? 0) > 0,
            hasGoal: goals.length > 0,
          }}
        />
      ) : (
        <div className="dashboard-bento stagger">
          <BalanceHero
            summaryResource={dashboard.summaryResource}
            accountsResource={dashboard.accountsResource}
            monthlyResource={dashboard.monthlyResource}
            staggerIndex={0}
          />
          <StatTiles
            summaryResource={dashboard.summaryResource}
            monthlyResource={dashboard.monthlyResource}
            billsResource={dashboard.billsResource}
            firstStaggerIndex={1}
          />
          <CashFlowPanel monthlyResource={dashboard.monthlyResource} staggerIndex={4} />
          <CategorySpendPanel categoriesResource={dashboard.categoriesResource} staggerIndex={5} />
          <RecentTransactions
            transactionsResource={dashboard.transactionsResource}
            onAddTransaction={accounts?.length ? openTransactionForm : undefined}
            staggerIndex={6}
          />
          <UpcomingBills billsResource={dashboard.billsResource} staggerIndex={7} />
          <GoalsProgress goalsResource={dashboard.goalsResource} staggerIndex={8} />
        </div>
      )}

      <TransactionFormModal
        isOpen={isTransactionFormOpen}
        onClose={() => setIsTransactionFormOpen(false)}
        onCreated={dashboard.reloadAll}
        accounts={accounts ?? []}
        goals={goals}
      />
    </div>
  );
}
