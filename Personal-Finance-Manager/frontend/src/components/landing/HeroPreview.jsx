import { BellRing, TrendingUp, TriangleAlert } from "lucide-react";
import { CategoryIcon, Money, ProgressBar } from "../Feedback.jsx";
import { AnimatedNumber, Sparkline } from "../Visuals.jsx";
import { formatCurrency } from "../../utils/format.js";
import {
  SAMPLE_BALANCE,
  SAMPLE_BALANCE_TREND,
  SAMPLE_CATEGORIES,
  SAMPLE_MONTH,
  SAMPLE_TRANSACTIONS,
} from "./sampleLedger.js";

const largestCategoryAmount = Math.max(...SAMPLE_CATEGORIES.map((entry) => entry.amount));
const formatWholeRupees = (amount) => formatCurrency(amount, { whole: true });

function BalanceTile() {
  return (
    <section className="preview-balance" aria-label="Net balance">
      <div className="preview-balance__top">
        <span className="preview-label">Net balance</span>
        <span className="preview-pill">
          <TrendingUp aria-hidden="true" />
          {formatWholeRupees(SAMPLE_MONTH.net)} this month
        </span>
      </div>
      <AnimatedNumber value={SAMPLE_BALANCE} className="preview-balance__figure" duration={1400} />
      <Sparkline values={SAMPLE_BALANCE_TREND} height={56} label="Balance over the last twelve months, rising" />
    </section>
  );
}

function MonthTiles() {
  return (
    <div className="preview-month">
      <div className="preview-stat">
        <span className="preview-label">Income</span>
        <AnimatedNumber value={SAMPLE_MONTH.income} format={formatWholeRupees} className="preview-stat__figure" />
      </div>
      <div className="preview-stat">
        <span className="preview-label">Spent</span>
        <AnimatedNumber value={SAMPLE_MONTH.spending} format={formatWholeRupees} className="preview-stat__figure" />
      </div>
    </div>
  );
}

function CategoryBars() {
  return (
    <section className="preview-panel" aria-label="Spending by category">
      <h3 className="preview-panel__title">Where it went</h3>
      <ul className="preview-categories">
        {SAMPLE_CATEGORIES.slice(0, 4).map((entry, index) => (
          <li key={entry.category} className="preview-categories__row">
            <span className="preview-categories__name">{entry.label}</span>
            <span className="preview-categories__track">
              <span
                className="preview-categories__fill"
                style={{
                  width: `${(entry.amount / largestCategoryAmount) * 100}%`,
                  background: entry.tone,
                  animationDelay: `${500 + index * 90}ms`,
                }}
              />
            </span>
            <Money amount={entry.amount} whole className="preview-categories__amount" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function RecentTransactions() {
  return (
    <section className="preview-panel" aria-label="Recent transactions">
      <h3 className="preview-panel__title">Recent</h3>
      <ul className="preview-transactions">
        {SAMPLE_TRANSACTIONS.map((transaction) => (
          <li key={transaction.id} className="preview-transactions__row">
            <CategoryIcon category={transaction.category} />
            <span className="preview-transactions__text">
              <span className="preview-transactions__description">{transaction.description}</span>
              <span className="preview-transactions__meta">
                {transaction.date} · {transaction.account}
              </span>
            </span>
            <Money amount={transaction.amount} transactionType={transaction.type} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function HeroPreview() {
  return (
    <div className="hero-preview">
      <div className="app-frame lit-glass border-beam" data-spotlight>
        <div className="app-frame__chrome" aria-hidden="true">
          <span className="app-frame__dots">
            <span />
            <span />
            <span />
          </span>
          <span className="app-frame__address">kosh / dashboard</span>
        </div>
        <div className="app-frame__screen" role="img" aria-label="A preview of the Kosh dashboard with sample data">
          <div className="app-frame__summary">
            <BalanceTile />
            <MonthTiles />
          </div>
          <div className="app-frame__details">
            <CategoryBars />
            <RecentTransactions />
          </div>
        </div>
      </div>

      <aside className="floating-fragment floating-fragment--bill glass glass--strong" aria-label="Sample bill reminder">
        <span className="floating-fragment__icon floating-fragment__icon--warning">
          <BellRing aria-hidden="true" />
        </span>
        <span className="floating-fragment__text">
          <strong>Electricity bill</strong>
          <span>Due in 2 days</span>
        </span>
        <Money amount={2340} className="floating-fragment__amount" />
      </aside>

      <aside className="floating-fragment floating-fragment--budget glass glass--strong" aria-label="Sample budget alert">
        <div className="floating-fragment__heading">
          <span className="floating-fragment__icon floating-fragment__icon--expense">
            <TriangleAlert aria-hidden="true" />
          </span>
          <span className="floating-fragment__text">
            <strong>Dining out at 87%</strong>
            <span>₹6,120 of ₹7,000 used</span>
          </span>
        </div>
        <ProgressBar percent={87} tone="warning" label="Dining out budget, 87 percent used" />
      </aside>
    </div>
  );
}
