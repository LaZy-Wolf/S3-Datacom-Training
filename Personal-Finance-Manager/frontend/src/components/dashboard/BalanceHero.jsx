import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { LoadError, Skeleton } from "../Feedback.jsx";
import { AnimatedNumber, Sparkline } from "../Visuals.jsx";
import { formatCurrency } from "../../utils/format.js";
import { bentoTileStyle } from "./DashboardPanel.jsx";
import { balanceHistory, formatSignedWhole, formatWhole, totalNet } from "./monthlySeries.js";

const VISIBLE_ACCOUNT_COUNT = 4;
const TREND_HEIGHT = 72;

function topAccountsByBalance(accounts) {
  return [...accounts].sort((first, second) => Number(second.balance) - Number(first.balance)).slice(0, VISIBLE_ACCOUNT_COUNT);
}

function MonthNetPill({ netAmount }) {
  const net = Number(netAmount) || 0;
  const isBehind = net < 0;
  const TrendIcon = isBehind ? TrendingDown : TrendingUp;

  return (
    <span className={`dashboard-hero__pill ${isBehind ? "dashboard-hero__pill--behind" : ""}`.trim()}>
      <TrendIcon aria-hidden="true" />
      <span className="money">{formatSignedWhole(net)}</span>
      <span className="dashboard-hero__pill-context">this month</span>
    </span>
  );
}

function BalanceTrend({ monthlyResource, totalBalance }) {
  const months = monthlyResource.data;

  if (monthlyResource.error) return null;
  if (!months) return <Skeleton height={TREND_HEIGHT} radius="var(--radius-medium)" />;
  if (months.length < 2) return null;

  const history = balanceHistory(months, totalBalance);
  const yearNet = totalNet(months);

  return (
    <figure className="dashboard-hero__trend">
      <Sparkline
        values={history}
        tone="var(--color-chart-income)"
        height={TREND_HEIGHT}
        label={`Balance over the last ${months.length} months, from ${formatWhole(history[0])} to ${formatWhole(totalBalance)}`}
      />
      <figcaption className="dashboard-hero__trend-caption">
        <span>{months[0].label}</span>
        <span className={yearNet < 0 ? "dashboard-hero__trend-change--down" : "dashboard-hero__trend-change"}>
          {formatSignedWhole(yearNet)} in {months.length} months
        </span>
        <span>Today</span>
      </figcaption>
    </figure>
  );
}

function AccountChips({ accounts, accountCount }) {
  const remainingCount = accountCount - accounts.length;

  return (
    <ul className="dashboard-hero__accounts" aria-label="Largest accounts">
      {accounts.map((account) => (
        <li key={account.id} className="dashboard-hero__chip">
          <span
            className="dashboard-hero__swatch"
            style={{ "--swatch-color": `var(--card-${account.color})` }}
            aria-hidden="true"
          />
          <span className="dashboard-hero__chip-name">{account.name}</span>
          <span className="money dashboard-hero__chip-balance">{formatCurrency(account.balance, { whole: true })}</span>
        </li>
      ))}
      <li>
        <Link to="/accounts" className="dashboard-hero__chip dashboard-hero__chip--link">
          {remainingCount > 0 ? `${remainingCount} more` : "Manage accounts"}
          <ArrowRight aria-hidden="true" />
        </Link>
      </li>
    </ul>
  );
}

function BalanceHeroSkeleton() {
  return (
    <div className="dashboard-hero__content" aria-busy="true" aria-label="Loading balance">
      <div className="dashboard-hero__headline">
        <Skeleton width={110} height={14} />
        <Skeleton width="62%" height={52} />
        <Skeleton width={180} height={28} radius="var(--radius-pill)" />
      </div>
      <Skeleton height={TREND_HEIGHT} radius="var(--radius-medium)" />
      <div className="dashboard-hero__accounts">
        {[140, 120, 132].map((width) => (
          <Skeleton key={width} width={width} height={36} radius="var(--radius-pill)" />
        ))}
      </div>
    </div>
  );
}

export default function BalanceHero({ summaryResource, accountsResource, monthlyResource, staggerIndex }) {
  const failedResource = [summaryResource, accountsResource].find((resource) => resource.error);
  const summary = summaryResource.data;
  const accounts = accountsResource.data?.accounts;

  function renderContent() {
    if (failedResource) return <LoadError error={failedResource.error} onRetry={failedResource.reload} />;
    if (!summary || !accounts) return <BalanceHeroSkeleton />;

    return (
      <div className="dashboard-hero__content">
        <div className="dashboard-hero__headline">
          <h2 className="dashboard-hero__label">
            Total balance
            <span className="dashboard-hero__label-detail">
              across {summary.account_count} {summary.account_count === 1 ? "account" : "accounts"}
            </span>
          </h2>
          <p className="dashboard-hero__amount">
            <AnimatedNumber value={summary.total_balance} format={formatWhole} />
          </p>
          <MonthNetPill netAmount={summary.net_this_month} />
        </div>
        <BalanceTrend monthlyResource={monthlyResource} totalBalance={summary.total_balance} />
        <AccountChips accounts={topAccountsByBalance(accounts)} accountCount={accounts.length} />
      </div>
    );
  }

  return (
    <section
      className="lit-glass border-beam dashboard-hero dashboard-bento__hero"
      aria-label="Total balance"
      style={bentoTileStyle(staggerIndex)}
      data-spotlight
    >
      {renderContent()}
    </section>
  );
}
