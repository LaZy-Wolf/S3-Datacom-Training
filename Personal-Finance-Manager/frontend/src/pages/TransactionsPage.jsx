import { Download, Plus, ReceiptText, SearchX, WalletCards } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { fetchAccounts } from "../api/accounts.js";
import { fetchGoals } from "../api/goals.js";
import { createTransaction, deleteTransaction, exportTransactions, fetchTransactions } from "../api/transactions.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { EmptyState, LoadError, PageHeader, Skeleton } from "../components/Feedback.jsx";
import { AnimatedNumber } from "../components/Visuals.jsx";
import TransactionDetailModal from "../components/transactions/TransactionDetailModal.jsx";
import TransactionFilters from "../components/transactions/TransactionFilters.jsx";
import TransactionFormModal from "../components/transactions/TransactionFormModal.jsx";
import TransactionPagination from "../components/transactions/TransactionPagination.jsx";
import TransactionTable, { TransactionTableSkeleton } from "../components/transactions/TransactionTable.jsx";
import useTransactionFilters, { TRANSACTIONS_PER_PAGE } from "../components/transactions/useTransactionFilters.js";
import { useToast } from "../context/ToastContext.jsx";
import useResource from "../hooks/useResource.js";
import { formatCurrency } from "../utils/format.js";
import "../styles/pages/transactions.css";

function toRecreatePayload(transaction) {
  return {
    account_id: transaction.account_id,
    goal_id: transaction.goal_id,
    transaction_type: transaction.transaction_type,
    category: transaction.category,
    description: transaction.description,
    payment_method: transaction.payment_method,
    amount: Number(transaction.amount),
    occurred_on: transaction.occurred_on,
  };
}

const countFormatter = new Intl.NumberFormat("en-IN");

function formatMoneyIn(amount) {
  return `+${formatCurrency(amount)}`;
}

function formatMoneyOut(amount) {
  return formatCurrency(-amount);
}

function totalOf(transactions, transactionType) {
  return transactions
    .filter((transaction) => transaction.transaction_type === transactionType)
    .reduce((total, transaction) => total + Number(transaction.amount), 0);
}

function PageSummary({ transactions }) {
  const moneyIn = totalOf(transactions, "income");
  const moneyOut = totalOf(transactions, "expense");
  const movedInTotal = moneyIn + moneyOut;
  const incomeShare = movedInTotal > 0 ? moneyIn / movedInTotal : 0;

  return (
    <div className="transactions-summary">
      <dl className="transactions-summary__figures" aria-label="Totals for the transactions on this page">
        <div className="transactions-summary__figure">
          <dt>On this page</dt>
          <dd className="display">
            {countFormatter.format(transactions.length)} {transactions.length === 1 ? "transaction" : "transactions"}
          </dd>
        </div>
        <div className="transactions-summary__figure">
          <dt>Money in</dt>
          <dd className="transactions-summary__in">
            <AnimatedNumber value={moneyIn} format={formatMoneyIn} />
          </dd>
        </div>
        <div className="transactions-summary__figure">
          <dt>Money out</dt>
          <dd className="transactions-summary__out">
            <AnimatedNumber value={moneyOut} format={formatMoneyOut} />
          </dd>
        </div>
      </dl>
      <span className="transactions-summary__split" aria-hidden="true">
        <span className="transactions-summary__split-in" style={{ "--income-share": incomeShare }} />
      </span>
    </div>
  );
}

function PageSummarySkeleton() {
  return (
    <div className="transactions-summary" aria-hidden="true">
      <div className="transactions-summary__figures">
        {[0, 1, 2].map((placeholder) => (
          <div className="transactions-summary__figure" key={placeholder}>
            <Skeleton width={80} height={12} />
            <Skeleton width={130} height={22} />
          </div>
        ))}
      </div>
      <Skeleton width="100%" height={6} radius="var(--radius-pill)" />
    </div>
  );
}

function TransactionResults({ transactionsResource, hasActiveFilters, page, onPageChange, onOpen, onClearFilters, onAdd }) {
  const { data, error, isLoading, reload } = transactionsResource;

  if (error && !data) return <LoadError error={error} onRetry={reload} />;
  if (!data) {
    return (
      <>
        <PageSummarySkeleton />
        <TransactionTableSkeleton />
      </>
    );
  }

  if (data.total_count === 0 && hasActiveFilters) {
    return (
      <EmptyState
        icon={SearchX}
        title="No transactions match these filters"
        message="Try a wider date range or a different category, or clear the filters to see everything."
        action={
          <button type="button" className="button button--secondary" onClick={onClearFilters}>
            Clear filters
          </button>
        }
      />
    );
  }

  if (data.total_count === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="No transactions yet"
        message="Add your first income or expense and it will show up here, newest first."
        action={
          <button type="button" className="button button--primary" onClick={onAdd}>
            <Plus aria-hidden="true" />
            Add transaction
          </button>
        }
      />
    );
  }

  if (data.items.length === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="This page is empty"
        message="There are fewer transactions than this page number. Head back to the first page."
        action={
          <button type="button" className="button button--secondary" onClick={() => onPageChange(1)}>
            Go to first page
          </button>
        }
      />
    );
  }

  return (
    <>
      {error && <LoadError error={error} onRetry={reload} />}
      <PageSummary transactions={data.items} />
      <TransactionTable transactions={data.items} isRefreshing={isLoading} onOpen={onOpen} />
      <TransactionPagination
        page={page}
        pageSize={TRANSACTIONS_PER_PAGE}
        totalCount={data.total_count}
        onPageChange={onPageChange}
      />
    </>
  );
}

function NoAccountsState() {
  return (
    <div className="card">
      <EmptyState
        icon={WalletCards}
        title="Add an account first"
        message="Every transaction belongs to an account, like a bank account, card or cash. Create one to start recording."
        action={
          <Link to="/accounts" className="button button--primary">
            Go to accounts
          </Link>
        }
      />
    </div>
  );
}

export default function TransactionsPage() {
  const showToast = useToast();
  const { filters, page, apiQuery, queryKey, hasActiveFilters, updateFilters, clearFilters, goToPage } =
    useTransactionFilters();

  const accountsResource = useResource(fetchAccounts);
  const goalsResource = useResource(fetchGoals);
  const transactionsResource = useResource(() => fetchTransactions(apiQuery), [queryKey]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [transactionPendingDeletion, setTransactionPendingDeletion] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const accounts = accountsResource.data?.accounts ?? [];
  const goals = goalsResource.data ?? [];
  const hasNoAccounts = accountsResource.data && accounts.length === 0;
  const visibleItems = transactionsResource.data?.items ?? [];
  const hasAnyTransactions = hasActiveFilters || (transactionsResource.data?.total_count ?? 0) > 0;

  function refreshAfterChange() {
    accountsResource.reload();
    goalsResource.reload();
    transactionsResource.reload();
  }

  function refreshAfterDeletion() {
    accountsResource.reload();
    goalsResource.reload();
    if (page > 1 && visibleItems.length === 1) goToPage(page - 1);
    else transactionsResource.reload();
  }

  async function restoreTransaction(transaction) {
    try {
      await createTransaction(toRecreatePayload(transaction));
      refreshAfterChange();
      showToast({ message: "Transaction restored" });
    } catch (error) {
      showToast({ message: error.message, tone: "error" });
    }
  }

  function requestDeletion(transaction) {
    setSelectedTransaction(null);
    setTransactionPendingDeletion(transaction);
  }

  async function confirmDeletion() {
    const transaction = transactionPendingDeletion;
    setIsDeleting(true);
    try {
      await deleteTransaction(transaction.id);
      setTransactionPendingDeletion(null);
      refreshAfterDeletion();
      if (transaction.bill_id) {
        showToast({ message: "Bill payment deleted. The bill is marked unpaid again." });
      } else {
        showToast({
          message: "Transaction deleted",
          actionLabel: "Undo",
          onAction: () => restoreTransaction(transaction),
        });
      }
    } catch (error) {
      showToast({ message: error.message, tone: "error" });
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleExport() {
    setIsExporting(true);
    try {
      const { limit, offset, ...exportFilters } = apiQuery;
      await exportTransactions(exportFilters);
    } catch (error) {
      showToast({ message: error.message, tone: "error" });
    } finally {
      setIsExporting(false);
    }
  }

  const headerActions = (
    <>
      <button
        type="button"
        className="button button--secondary"
        onClick={handleExport}
        disabled={isExporting || !hasAnyTransactions}
        aria-busy={isExporting}
      >
        <Download aria-hidden="true" />
        {isExporting ? "Exporting…" : "Export CSV"}
      </button>
      <button
        type="button"
        className="button button--primary"
        onClick={() => setIsFormOpen(true)}
        disabled={!accountsResource.data || hasNoAccounts}
      >
        <Plus aria-hidden="true" />
        Add transaction
      </button>
    </>
  );

  return (
    <div className="page transactions-page">
      <PageHeader
        title="Transactions"
        description="Every rupee in and out, across all of your accounts."
        actions={headerActions}
      />

      {accountsResource.error && <LoadError error={accountsResource.error} onRetry={accountsResource.reload} />}

      {hasNoAccounts && !hasAnyTransactions ? (
        <NoAccountsState />
      ) : (
        <>
          {hasAnyTransactions && (
            <TransactionFilters
              filters={filters}
              accounts={accounts}
              hasActiveFilters={hasActiveFilters}
              onChange={updateFilters}
              onClear={clearFilters}
            />
          )}
          <section className="card transactions-results" aria-label="Transaction list">
            <TransactionResults
              transactionsResource={transactionsResource}
              hasActiveFilters={hasActiveFilters}
              page={page}
              onPageChange={goToPage}
              onOpen={setSelectedTransaction}
              onClearFilters={clearFilters}
              onAdd={() => setIsFormOpen(true)}
            />
          </section>
        </>
      )}

      <TransactionFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onCreated={refreshAfterChange}
        accounts={accounts}
        goals={goals}
      />

      <TransactionDetailModal
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        onDelete={requestDeletion}
      />

      <ConfirmDialog
        isOpen={Boolean(transactionPendingDeletion)}
        title="Delete this transaction?"
        message={
          transactionPendingDeletion &&
          `${transactionPendingDeletion.description} for ${formatCurrency(transactionPendingDeletion.amount)} will be removed and ${transactionPendingDeletion.account_name} will be adjusted.`
        }
        confirmLabel="Delete transaction"
        isConfirming={isDeleting}
        onConfirm={confirmDeletion}
        onCancel={() => setTransactionPendingDeletion(null)}
      />
    </div>
  );
}
