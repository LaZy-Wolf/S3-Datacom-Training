import { CreditCard } from "lucide-react";
import { formatCurrency, formatPercent } from "../../utils/format.js";
import { Money, Skeleton } from "../Feedback.jsx";
import { AnimatedNumber } from "../Visuals.jsx";

function isCardDebt(account) {
  return account.account_type === "credit_card" && Number(account.balance) < 0;
}

function summarizeAccounts(accounts) {
  const holdings = accounts
    .filter((account) => !isCardDebt(account) && Number(account.balance) > 0)
    .map((account) => ({ ...account, amount: Number(account.balance) }))
    .sort((first, second) => second.amount - first.amount);
  const moneyYouHave = holdings.reduce((total, account) => total + account.amount, 0);
  const debts = accounts.filter(isCardDebt);
  const owedOnCards = debts.reduce((total, account) => total + Math.abs(Number(account.balance)), 0);

  return {
    holdings: holdings.map((account) => ({
      ...account,
      sharePercent: moneyYouHave > 0 ? (account.amount / moneyYouHave) * 100 : 0,
    })),
    moneyYouHave,
    owedOnCards,
    debtCount: debts.length,
  };
}

function accountCountLabel(count) {
  return count === 1 ? "1 account" : `${count} accounts`;
}

function cardCountLabel(count) {
  return count === 1 ? "1 credit card" : `${count} credit cards`;
}

export function AccountsSummarySkeleton() {
  return (
    <section className="lit-glass accounts-summary" aria-busy="true" aria-label="Loading balance summary">
      <div className="accounts-summary__headline">
        <div className="accounts-summary__total">
          <Skeleton width={110} height={14} />
          <Skeleton width={260} height={48} />
          <Skeleton width={150} height={14} />
        </div>
        <div className="accounts-summary__figures">
          <Skeleton width={140} height={52} />
          <Skeleton width={140} height={52} />
        </div>
      </div>
      <Skeleton height={14} radius="var(--radius-pill)" />
      <div className="accounts-summary__legend-skeleton">
        <Skeleton width={120} height={14} />
        <Skeleton width={100} height={14} />
        <Skeleton width={130} height={14} />
      </div>
    </section>
  );
}

function CompositionBar({ holdings }) {
  if (holdings.length === 0) {
    return <p className="accounts-summary__empty-bar">No positive balances to break down yet.</p>;
  }

  return (
    <div className="accounts-composition">
      <div className="accounts-composition__bar" role="img" aria-label="Share of your money held in each account">
        {holdings.map((account, index) => (
          <span
            key={account.id}
            className={`accounts-composition__segment account-card--${account.color}`}
            style={{ flexGrow: account.amount, "--segment-index": index }}
            title={`${account.name}: ${formatPercent(account.sharePercent)}`}
          />
        ))}
      </div>
      <ul className="accounts-composition__legend">
        {holdings.map((account) => (
          <li key={account.id} className="accounts-composition__item">
            <span className={`accounts-composition__swatch account-card--${account.color}`} aria-hidden="true" />
            <span className="accounts-composition__name">{account.name}</span>
            <span className="accounts-composition__share">{formatPercent(account.sharePercent)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AccountsSummary({ accounts, totalBalance }) {
  const { holdings, moneyYouHave, owedOnCards, debtCount } = summarizeAccounts(accounts);

  return (
    <section className="lit-glass accounts-summary" aria-labelledby="accounts-summary-title" data-spotlight="">
      <div className="accounts-summary__headline">
        <div className="accounts-summary__total">
          <h2 id="accounts-summary-title" className="accounts-summary__label">
            Net worth
          </h2>
          <p className="accounts-summary__amount">
            <AnimatedNumber value={totalBalance} />
          </p>
          <p className="accounts-summary__caption">Across {accountCountLabel(accounts.length)}</p>
        </div>

        <dl className="accounts-summary__figures">
          <div className="accounts-summary__figure">
            <dt>Money you have</dt>
            <dd className="accounts-summary__figure-value">
              <AnimatedNumber value={moneyYouHave} format={(value) => formatCurrency(value, { whole: true })} />
            </dd>
          </div>
          <div className="accounts-summary__figure">
            <dt>Owed on cards</dt>
            <dd className="accounts-summary__figure-value accounts-summary__figure-value--debt">
              {owedOnCards > 0 ? (
                <AnimatedNumber value={owedOnCards} format={(value) => formatCurrency(value, { whole: true })} />
              ) : (
                <Money amount={0} whole />
              )}
            </dd>
          </div>
        </dl>
      </div>

      <CompositionBar holdings={holdings} />

      {owedOnCards > 0 && (
        <p className="accounts-summary__debt">
          <CreditCard aria-hidden="true" />
          <span>
            {formatCurrency(owedOnCards)} outstanding on {cardCountLabel(debtCount)}, already subtracted from your net
            worth.
          </span>
        </p>
      )}
    </section>
  );
}
