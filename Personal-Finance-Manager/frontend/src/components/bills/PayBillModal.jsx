import { ArrowRight, CircleAlert, Landmark } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { fetchAccounts } from "../../api/accounts.js";
import { payBill } from "../../api/bills.js";
import { categoryLabel } from "../../constants/finance.js";
import useForm from "../../hooks/useForm.js";
import useResource from "../../hooks/useResource.js";
import { formatCurrency, formatDate, todayIsoDate } from "../../utils/format.js";
import { EmptyState, LoadError, Money, Skeleton } from "../Feedback.jsx";
import FormField from "../FormField.jsx";
import Modal from "../Modal.jsx";
import BillStatusBadge from "./BillStatusBadge.jsx";
import { validatePayment } from "./billValidation.js";

function BillOverview({ bill }) {
  return (
    <div className="pay-bill__overview">
      <div>
        <p className="pay-bill__name">{bill.name}</p>
        <p className="pay-bill__meta">
          {categoryLabel(bill.category)}, due {formatDate(bill.due_date)}
        </p>
      </div>
      <div className="pay-bill__overview-end">
        <Money amount={bill.amount} className="pay-bill__amount" />
        <BillStatusBadge bill={bill} />
      </div>
    </div>
  );
}

function BalancePreview({ bill, account }) {
  if (!account) return null;
  const currentBalance = Number(account.balance);
  const billAmount = Number(bill.amount);
  const balanceAfterPayment = currentBalance - billAmount;
  const leavesAccountNegative = balanceAfterPayment < 0;
  const paymentShare = currentBalance > 0 ? Math.min(100, (billAmount / currentBalance) * 100) : 100;

  return (
    <section className="pay-bill__preview" aria-label="Balance after this payment">
      <div className="pay-bill__preview-account">
        <span className={`pay-bill__swatch pay-bill__swatch--${account.color}`} aria-hidden="true" />
        <span className="pay-bill__preview-name">{account.name}</span>
        {account.last_four && <span className="pay-bill__preview-digits">•••• {account.last_four}</span>}
      </div>

      <div className="pay-bill__preview-figures">
        <div>
          <p className="pay-bill__preview-label">Now</p>
          <p className="pay-bill__preview-value">
            <Money amount={currentBalance} />
          </p>
        </div>
        <ArrowRight className="pay-bill__preview-arrow" aria-hidden="true" />
        <div>
          <p className="pay-bill__preview-label">After paying</p>
          <p className={`pay-bill__preview-value${leavesAccountNegative ? " pay-bill__preview-value--negative" : ""}`}>
            <Money amount={balanceAfterPayment} />
          </p>
        </div>
      </div>

      <div className="pay-bill__preview-bar" aria-hidden="true">
        <span className="pay-bill__preview-remaining" style={{ flexGrow: Math.max(0, 100 - paymentShare) }} />
        <span className="pay-bill__preview-payment" style={{ flexGrow: paymentShare }} />
      </div>

      <p className="pay-bill__explanation">
        An expense of <strong className="money">{formatCurrency(bill.amount)}</strong> in{" "}
        {categoryLabel(bill.category)} will be recorded against <strong>{account.name}</strong>.
        {leavesAccountNegative && " This takes the account below zero."}
      </p>
    </section>
  );
}

function PaymentForm({ bill, accounts, onCancel, onPaid }) {
  const form = useForm({ account_id: String(accounts[0].id), paid_on: todayIsoDate() }, validatePayment);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedAccount = accounts.find((account) => String(account.id) === form.values.account_id);

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    if (!form.validateAllFields(event.currentTarget)) return;

    setIsSubmitting(true);
    try {
      const paidBill = await payBill(bill.id, {
        account_id: Number(form.values.account_id),
        paid_on: form.values.paid_on,
      });
      onPaid(paidBill, selectedAccount);
    } catch (error) {
      form.setServerErrors(error.fieldErrors ?? {});
      setFormError(error.message);
      setIsSubmitting(false);
    }
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="form-alert" role="alert">
          <CircleAlert aria-hidden="true" />
          {formError}
        </p>
      )}

      <div className="form-grid">
        <FormField
          label="Pay from"
          name="account_id"
          as="select"
          value={form.values.account_id}
          error={form.errors.account_id}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
        >
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name} ({formatCurrency(account.balance)})
            </option>
          ))}
        </FormField>
        <FormField
          label="Paid on"
          name="paid_on"
          type="date"
          max={todayIsoDate()}
          value={form.values.paid_on}
          error={form.errors.paid_on}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
        />
      </div>

      <BalancePreview bill={bill} account={selectedAccount} />

      <div className="form-actions">
        <button type="button" className="button button--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button button--primary" disabled={isSubmitting} aria-busy={isSubmitting}>
          {isSubmitting ? "Recording payment…" : `Pay ${formatCurrency(bill.amount)}`}
        </button>
      </div>
    </form>
  );
}

function PaymentFormSkeleton() {
  return (
    <div className="pay-bill__loading" aria-busy="true" aria-label="Loading your accounts">
      <div className="form-grid">
        <Skeleton height={62} radius={10} />
        <Skeleton height={62} radius={10} />
      </div>
      <Skeleton height={40} />
    </div>
  );
}

function NoAccountsNotice({ onCancel }) {
  return (
    <EmptyState
      icon={Landmark}
      title="Add an account first"
      message="Paying a bill records an expense against one of your accounts. Add the bank account, card or wallet you pay from, then come back."
      action={
        <Link to="/accounts" className="button button--primary" onClick={onCancel}>
          Go to accounts
        </Link>
      }
    />
  );
}

function PaymentContent({ bill, onCancel, onPaid }) {
  const { data, error, isLoading, reload } = useResource(fetchAccounts);

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (isLoading || !data) return <PaymentFormSkeleton />;
  if (data.accounts.length === 0) return <NoAccountsNotice onCancel={onCancel} />;
  return <PaymentForm bill={bill} accounts={data.accounts} onCancel={onCancel} onPaid={onPaid} />;
}

export default function PayBillModal({ bill, onClose, onPaid }) {
  return (
    <Modal isOpen={Boolean(bill)} onClose={onClose} title="Mark bill as paid">
      {bill && (
        <div className="pay-bill">
          <BillOverview bill={bill} />
          <PaymentContent key={bill.id} bill={bill} onCancel={onClose} onPaid={onPaid} />
        </div>
      )}
    </Modal>
  );
}
