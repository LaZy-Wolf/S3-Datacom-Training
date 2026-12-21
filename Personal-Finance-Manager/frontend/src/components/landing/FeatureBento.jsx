import { FileSpreadsheet } from "lucide-react";
import { Money } from "../Feedback.jsx";
import { ProgressRing } from "../Visuals.jsx";
import { SAMPLE_ACCOUNTS, SAMPLE_BILLS, SAMPLE_BUDGETS, SAMPLE_CATEGORIES, SAMPLE_CSV_LINES } from "./sampleLedger.js";

const categoryTotal = SAMPLE_CATEGORIES.reduce((total, entry) => total + entry.amount, 0);

function AccountStack() {
  return (
    <div className="account-stack" aria-hidden="true">
      {SAMPLE_ACCOUNTS.map((account, index) => (
        <div
          key={account.name}
          className="account-stack__card"
          style={{
            "--stack-index": index,
            backgroundColor: `var(--card-${account.color})`,
            color: `var(--card-${account.color}-text)`,
          }}
        >
          <div className="account-stack__top">
            <span className="account-stack__name">{account.name}</span>
            <span className="account-stack__type">{account.type}</span>
          </div>
          <div className="account-stack__bottom">
            <Money amount={account.balance} className="account-stack__balance display" />
            {account.lastFour && <span className="account-stack__digits mono">•••• {account.lastFour}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

function CategoryShare() {
  return (
    <div className="category-share">
      <div className="category-share__bar" aria-hidden="true">
        {SAMPLE_CATEGORIES.map((entry) => (
          <span key={entry.category} style={{ flexGrow: entry.amount, background: entry.tone }} />
        ))}
      </div>
      <ul className="category-share__legend">
        {SAMPLE_CATEGORIES.map((entry) => (
          <li key={entry.category}>
            <span className="category-share__dot" style={{ background: entry.tone }} aria-hidden="true" />
            <span className="category-share__label">{entry.label}</span>
            <span className="category-share__percent">{Math.round((entry.amount / categoryTotal) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BillList() {
  return (
    <ul className="bill-list">
      {SAMPLE_BILLS.map((bill) => (
        <li key={bill.name} className="bill-list__row">
          <span className="bill-list__text">
            <strong>{bill.name}</strong>
            <span className={`badge badge--${bill.tone}`}>{bill.status}</span>
          </span>
          <span className="bill-list__amount">
            <Money amount={bill.amount} whole />
            <span>{bill.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function BudgetRings() {
  return (
    <ul className="budget-rings">
      {SAMPLE_BUDGETS.map((budget) => {
        const percent = Math.round((budget.spent / budget.limit) * 100);
        return (
          <li key={budget.label}>
            <ProgressRing percent={percent} size={76} strokeWidth={8} tone={budget.tone} label={`${budget.label}, ${percent} percent of budget used`}>
              {percent}%
            </ProgressRing>
            <span className="budget-rings__label">{budget.label}</span>
            <span className="budget-rings__detail">
              <Money amount={budget.spent} whole /> of <Money amount={budget.limit} whole />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function CsvPreview() {
  return (
    <div className="csv-preview">
      <div className="csv-preview__file">
        <FileSpreadsheet aria-hidden="true" />
        <span className="mono">transactions.csv</span>
      </div>
      <pre className="csv-preview__lines mono" aria-label="Sample rows from an exported CSV file">
        {SAMPLE_CSV_LINES.join("\n")}
      </pre>
    </div>
  );
}

const FEATURE_TILES = [
  {
    area: "accounts",
    title: "Every account, one balance",
    text: "Savings, credit cards, cash and wallets add up to one net figure that updates with every entry.",
    visual: AccountStack,
  },
  {
    area: "categories",
    title: "Spending, by category",
    text: "See which part of the month took the most.",
    visual: CategoryShare,
  },
  {
    area: "bills",
    title: "Bills before they bite",
    text: "Reminders a week ahead. Pay from any account in one step.",
    visual: BillList,
  },
  {
    area: "budgets",
    title: "Budgets that warn early",
    text: "A nudge at 80%, a flag when you cross the line.",
    visual: BudgetRings,
  },
  {
    area: "export",
    title: "Your history, as a CSV",
    text: "Filter, then export. Opens in any spreadsheet.",
    visual: CsvPreview,
  },
];

export default function FeatureBento() {
  return (
    <div className="feature-bento">
      {FEATURE_TILES.map(({ area, title, text, visual: Visual }) => (
        <article key={area} className={`feature-tile feature-tile--${area} card hover-lift`} data-spotlight>
          <div className="feature-tile__copy">
            <h3 className="feature-tile__title">{title}</h3>
            <p className="feature-tile__text">{text}</p>
          </div>
          <div className="feature-tile__visual">
            <Visual />
          </div>
        </article>
      ))}
    </div>
  );
}
