import { Plus, WalletCards } from "lucide-react";
import { useState } from "react";
import { deleteAccount, fetchAccounts } from "../api/accounts.js";
import AccountCard from "../components/accounts/AccountCard.jsx";
import AccountForm from "../components/accounts/AccountForm.jsx";
import AccountsSummary, { AccountsSummarySkeleton } from "../components/accounts/AccountsSummary.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { EmptyState, LoadError, PageHeader, Skeleton } from "../components/Feedback.jsx";
import Modal from "../components/Modal.jsx";
import { useToast } from "../context/ToastContext.jsx";
import useResource from "../hooks/useResource.js";
import "../styles/pages/accounts.css";

const SKELETON_CARD_COUNT = 3;

function AccountsLoading() {
  return (
    <>
      <AccountsSummarySkeleton />
      <div className="accounts-grid" aria-hidden="true">
        {Array.from({ length: SKELETON_CARD_COUNT }, (_, position) => (
          <div key={position} className="accounts-grid__placeholder">
            <div className="accounts-grid__placeholder-row">
              <Skeleton width={110} height={14} />
              <Skeleton width={28} height={28} radius="var(--radius-small)" />
            </div>
            <Skeleton width={44} height={32} radius="var(--radius-small)" />
            <div className="accounts-grid__placeholder-stack">
              <Skeleton width={90} height={12} />
              <Skeleton width={160} height={20} />
            </div>
            <div className="accounts-grid__placeholder-row">
              <Skeleton width={140} height={28} />
              <Skeleton width={70} height={14} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function AccountsGrid({ accounts, onEdit, onDelete }) {
  return (
    <section aria-labelledby="accounts-list-title">
      <h2 id="accounts-list-title" className="visually-hidden">
        Your accounts
      </h2>
      <ul className="accounts-grid stagger">
        {accounts.map((account, index) => (
          <li key={account.id} style={{ "--stagger-index": index }}>
            <AccountCard account={account} onEdit={onEdit} onDelete={onDelete} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AccountsPage() {
  const showToast = useToast();
  const { data, error, isLoading, reload, setData } = useResource(fetchAccounts);
  const [formState, setFormState] = useState({ isOpen: false, account: null });
  const [accountPendingDelete, setAccountPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreateForm = () => setFormState({ isOpen: true, account: null });
  const openEditForm = (account) => setFormState({ isOpen: true, account });
  const closeForm = () => setFormState((currentState) => ({ ...currentState, isOpen: false }));

  async function refreshAccounts() {
    try {
      setData(await fetchAccounts());
    } catch {
      reload();
    }
  }

  function handleAccountSaved(savedAccount) {
    const wasEditing = Boolean(formState.account);
    closeForm();
    showToast({ message: wasEditing ? `${savedAccount.name} updated` : `${savedAccount.name} added` });
    refreshAccounts();
  }

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      await deleteAccount(accountPendingDelete.id);
      showToast({ message: `${accountPendingDelete.name} deleted` });
      setAccountPendingDelete(null);
      refreshAccounts();
    } catch (deleteError) {
      showToast({ message: deleteError.message, tone: "error" });
    } finally {
      setIsDeleting(false);
    }
  }

  const accounts = data?.accounts ?? [];
  const hasAccounts = accounts.length > 0;

  function renderContent() {
    if (isLoading && !data) return <AccountsLoading />;
    if (error) return <LoadError error={error} onRetry={reload} />;
    if (!hasAccounts) {
      return (
        <div className="card">
          <EmptyState
            icon={WalletCards}
            title="No accounts yet"
            message="Add a bank account, credit card, cash or wallet to start tracking where your money lives."
            action={
              <button type="button" className="button button--primary" onClick={openCreateForm}>
                <Plus aria-hidden="true" />
                Add your first account
              </button>
            }
          />
        </div>
      );
    }

    return (
      <>
        <AccountsSummary accounts={accounts} totalBalance={data.total_balance} />
        <AccountsGrid accounts={accounts} onEdit={openEditForm} onDelete={setAccountPendingDelete} />
      </>
    );
  }

  return (
    <div className="page">
      <PageHeader
        title="Accounts"
        description="Your bank accounts, cards, cash and wallets in one place."
        actions={
          <button type="button" className="button button--primary" onClick={openCreateForm}>
            <Plus aria-hidden="true" />
            Add account
          </button>
        }
      />

      {renderContent()}

      <Modal
        isOpen={formState.isOpen}
        onClose={closeForm}
        title={formState.account ? "Edit account" : "Add account"}
        description={
          formState.account
            ? "Balances change only through transactions."
            : "Your card updates as you type."
        }
      >
        <AccountForm
          key={formState.account?.id ?? "new"}
          account={formState.account}
          onSaved={handleAccountSaved}
          onCancel={closeForm}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(accountPendingDelete)}
        title={`Delete ${accountPendingDelete?.name ?? "account"}?`}
        message="This also deletes every transaction recorded against this account. This cannot be undone."
        confirmLabel="Delete account"
        isConfirming={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setAccountPendingDelete(null)}
      />
    </div>
  );
}
