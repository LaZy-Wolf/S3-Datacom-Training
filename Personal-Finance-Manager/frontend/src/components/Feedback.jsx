import { CircleAlert } from "lucide-react";
import { categoryIcon, categoryLabel } from "../constants/finance.js";
import { formatCurrency, formatTransactionAmount } from "../utils/format.js";

export function PageHeader({ title, description, actions }) {
  return (
    <header className="page-header">
      <div>
        <h1 className="page-header__title">{title}</h1>
        {description && <p className="page-header__description">{description}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  );
}

export function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="empty-state">
      {Icon && (
        <span className="empty-state__icon" aria-hidden="true">
          <Icon />
        </span>
      )}
      <h3 className="empty-state__title">{title}</h3>
      {message && <p className="empty-state__message">{message}</p>}
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}

export function LoadError({ error, onRetry }) {
  return (
    <div className="load-error" role="alert">
      <span className="load-error__message">
        <CircleAlert aria-hidden="true" />
        {error?.message ?? "Something went wrong while loading."}
      </span>
      {onRetry && (
        <button type="button" className="button button--secondary button--small" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function Skeleton({ width = "100%", height = 16, radius }) {
  return <span className="skeleton" style={{ width, height, borderRadius: radius }} aria-hidden="true" />;
}

export function Money({ amount, transactionType, whole = false, className = "" }) {
  if (transactionType) {
    return (
      <span className={`money money--${transactionType} ${className}`.trim()}>
        {formatTransactionAmount(amount, transactionType)}
      </span>
    );
  }

  const isNegative = Number(amount) < 0;
  return (
    <span className={`money ${isNegative ? "money--negative" : ""} ${className}`.trim()}>
      {formatCurrency(amount, { whole })}
    </span>
  );
}

export function CategoryIcon({ category }) {
  const Icon = categoryIcon(category);
  return (
    <span className="category-icon" title={categoryLabel(category)}>
      <Icon aria-hidden="true" />
    </span>
  );
}

export function ProgressBar({ percent, tone = "default", label }) {
  const clampedPercent = Math.max(0, Math.min(100, Number(percent) || 0));
  const fillClassName = tone === "default" ? "progress__fill" : `progress__fill progress__fill--${tone}`;
  return (
    <div
      className="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clampedPercent)}
      aria-label={label}
    >
      <span className={fillClassName} style={{ right: `${100 - clampedPercent}%` }} />
    </div>
  );
}
