import { CircleCheck, Plus, ReceiptText } from "lucide-react";
import { useState } from "react";
import { deleteBill, fetchBills } from "../api/bills.js";
import BillFormModal from "../components/bills/BillFormModal.jsx";
import BillGroup from "../components/bills/BillGroup.jsx";
import BillsSkeleton from "../components/bills/BillsSkeleton.jsx";
import BillsSummary from "../components/bills/BillsSummary.jsx";
import BillsTimeline from "../components/bills/BillsTimeline.jsx";
import { groupBillsByStatus } from "../components/bills/billGrouping.js";
import PayBillModal from "../components/bills/PayBillModal.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import { EmptyState, LoadError, PageHeader } from "../components/Feedback.jsx";
import { useToast } from "../context/ToastContext.jsx";
import useResource from "../hooks/useResource.js";
import { formatCurrency } from "../utils/format.js";
import "../styles/pages/bills.css";

function deleteMessageFor(bill) {
  if (!bill) return "";
  if (bill.is_paid) {
    return `${bill.name} will be removed from your history. The expense already recorded stays in your transactions.`;
  }
  return `${bill.name} will be removed and you will stop getting reminders for it.`;
}

function AllCaughtUpNotice() {
  return (
    <p className="card bills-caught-up">
      <CircleCheck aria-hidden="true" />
      You are all caught up. There are no unpaid bills right now.
    </p>
  );
}

function BillsContent({ bills, onAddBill, onPay, onEdit, onDelete }) {
  if (bills.length === 0) {
    return (
      <div className="card">
        <EmptyState
          icon={ReceiptText}
          title="No bills yet"
          message="Add rent, utilities and subscriptions to see what is due, get reminders, and pay them from your accounts."
          action={
            <button type="button" className="button button--primary" onClick={onAddBill}>
              <Plus aria-hidden="true" />
              Add your first bill
            </button>
          }
        />
      </div>
    );
  }

  const groups = groupBillsByStatus(bills);
  const hasUnpaidBills = bills.some((bill) => bill.status !== "paid");

  return (
    <div className="bills-layout">
      <BillsTimeline bills={bills} onPay={onPay} />
      <BillsSummary bills={bills} />
      {!hasUnpaidBills && <AllCaughtUpNotice />}
      {groups.map((group) => (
        <BillGroup
          key={group.status}
          status={group.status}
          title={group.title}
          bills={group.bills}
          visibleLimit={group.visibleLimit}
          onPay={onPay}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export default function BillsPage() {
  const showToast = useToast();
  const { data: bills, error, isLoading, reload, setData: setBills } = useResource(() => fetchBills("all"));

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [billBeingEdited, setBillBeingEdited] = useState(null);
  const [billBeingPaid, setBillBeingPaid] = useState(null);
  const [billPendingDelete, setBillPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function openNewBillForm() {
    setBillBeingEdited(null);
    setIsFormOpen(true);
  }

  function openEditForm(bill) {
    setBillBeingEdited(bill);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
  }

  function handleBillSaved(savedBill, wasEditing) {
    setIsFormOpen(false);
    showToast({ message: wasEditing ? `Saved changes to ${savedBill.name}` : `Added ${savedBill.name}` });
    reload();
  }

  function handleBillPaid(paidBill, account) {
    setBillBeingPaid(null);
    showToast({ message: `Paid ${paidBill.name}, ${formatCurrency(paidBill.amount)} from ${account.name}` });
    reload();
  }

  async function confirmDelete() {
    const bill = billPendingDelete;
    setIsDeleting(true);
    try {
      await deleteBill(bill.id);
      setBills((currentBills) => currentBills.filter((currentBill) => currentBill.id !== bill.id));
      showToast({ message: `Deleted ${bill.name}` });
      setBillPendingDelete(null);
    } catch (deleteError) {
      showToast({ message: deleteError.message, tone: "error" });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="page">
      <PageHeader
        title="Bills"
        description="See what is due, get reminded, and pay from your accounts."
        actions={
          <button type="button" className="button button--primary" onClick={openNewBillForm}>
            <Plus aria-hidden="true" />
            Add bill
          </button>
        }
      />

      {error && <LoadError error={error} onRetry={reload} />}
      {!error && !bills && isLoading && <BillsSkeleton />}
      {!error && bills && (
        <BillsContent
          bills={bills}
          onAddBill={openNewBillForm}
          onPay={setBillBeingPaid}
          onEdit={openEditForm}
          onDelete={setBillPendingDelete}
        />
      )}

      <BillFormModal isOpen={isFormOpen} bill={billBeingEdited} onClose={closeForm} onSaved={handleBillSaved} />
      <PayBillModal bill={billBeingPaid} onClose={() => setBillBeingPaid(null)} onPaid={handleBillPaid} />
      <ConfirmDialog
        isOpen={Boolean(billPendingDelete)}
        title="Delete this bill?"
        message={deleteMessageFor(billPendingDelete)}
        confirmLabel="Delete bill"
        isConfirming={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setBillPendingDelete(null)}
      />
    </div>
  );
}
