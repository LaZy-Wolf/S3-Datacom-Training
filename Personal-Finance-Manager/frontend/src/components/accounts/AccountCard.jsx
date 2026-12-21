import { Nfc, Pencil, Trash2 } from "lucide-react";
import { accountTypeIcon, accountTypeLabel } from "../../constants/finance.js";
import { formatCurrency } from "../../utils/format.js";
import { AnimatedNumber } from "../Visuals.jsx";

function balanceLabelFor(account) {
  const isOwed = account.account_type === "credit_card" && Number(account.balance) < 0;
  return isOwed ? "Outstanding" : "Balance";
}

function CardChip() {
  return (
    <span className="account-card__chip" aria-hidden="true">
      <span className="account-card__chip-line account-card__chip-line--horizontal" />
      <span className="account-card__chip-line account-card__chip-line--vertical" />
    </span>
  );
}

export default function AccountCard({ account, onEdit, onDelete, isPreview = false }) {
  const TypeIcon = accountTypeIcon(account.account_type);
  const hasActions = Boolean(onEdit || onDelete);
  const showsCardMarks = account.account_type !== "cash";

  return (
    <article
      className={`account-card account-card--${account.color}${isPreview ? " account-card--preview" : ""}`}
      aria-label={isPreview ? undefined : account.name}
      aria-hidden={isPreview || undefined}
      data-spotlight={isPreview ? undefined : ""}
    >
      <span className="account-card__sheen" aria-hidden="true" />

      <div className="account-card__top">
        <span className="account-card__type">
          <TypeIcon aria-hidden="true" />
          {accountTypeLabel(account.account_type)}
        </span>
        {hasActions && (
          <div className="account-card__actions">
            <button
              type="button"
              className="account-card__action"
              onClick={() => onEdit(account)}
              aria-label={`Edit ${account.name}`}
            >
              <Pencil aria-hidden="true" />
            </button>
            <button
              type="button"
              className="account-card__action"
              onClick={() => onDelete(account)}
              aria-label={`Delete ${account.name}`}
            >
              <Trash2 aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="account-card__middle">
        {showsCardMarks && <CardChip />}
        {showsCardMarks && <Nfc className="account-card__contactless" aria-hidden="true" />}
      </div>

      <div className="account-card__identity">
        {account.institution && <p className="account-card__institution">{account.institution}</p>}
        <h3 className="account-card__name">{account.name}</h3>
      </div>

      <div className="account-card__bottom">
        <div className="account-card__balance-block">
          <p className="account-card__balance-label">{balanceLabelFor(account)}</p>
          <p className="account-card__balance">
            {isPreview ? (
              <span className="display">{formatCurrency(account.balance)}</span>
            ) : (
              <AnimatedNumber value={account.balance} />
            )}
          </p>
        </div>
        {account.last_four && (
          <span className="account-card__number">
            <span aria-hidden="true">•••• </span>
            <span className="visually-hidden">ending in </span>
            {account.last_four}
          </span>
        )}
      </div>
    </article>
  );
}
