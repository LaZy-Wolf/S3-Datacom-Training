import { BellRing, FileDown, Gauge, TrendingUp } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import AuthForm from "../components/AuthForm.jsx";
import BrandMark from "../components/BrandMark.jsx";
import { AnimatedNumber, Sparkline } from "../components/Visuals.jsx";
import { SAMPLE_BALANCE, SAMPLE_BALANCE_TREND, SAMPLE_MONTH } from "../components/landing/sampleLedger.js";
import { formatCurrency } from "../utils/format.js";
import "../styles/auth.css";

const PRODUCT_POINTS = [
  { icon: BellRing, text: "Reminders before a bill is due, not after" },
  { icon: Gauge, text: "Monthly budgets that warn you at 80%" },
  { icon: FileDown, text: "Your full history, exportable any time" },
];

const formatWholeRupees = (amount) => formatCurrency(amount, { whole: true });

function BalancePreview() {
  return (
    <div className="auth-preview lit-glass" data-spotlight aria-hidden="true">
      <div className="auth-preview__top">
        <span className="auth-preview__label">Net balance</span>
        <span className="auth-preview__pill">
          <TrendingUp />
          {formatWholeRupees(SAMPLE_MONTH.net)} this month
        </span>
      </div>
      <AnimatedNumber value={SAMPLE_BALANCE} duration={1300} className="auth-preview__figure" />
      <Sparkline values={SAMPLE_BALANCE_TREND} height={48} />
      <div className="auth-preview__stats">
        <span>
          <span className="auth-preview__label">Income</span>
          <strong className="tabular">{formatWholeRupees(SAMPLE_MONTH.income)}</strong>
        </span>
        <span>
          <span className="auth-preview__label">Spent</span>
          <strong className="tabular">{formatWholeRupees(SAMPLE_MONTH.spending)}</strong>
        </span>
      </div>
    </div>
  );
}

export default function AuthPage({ mode }) {
  const isSignUp = mode === "signUp";

  useEffect(() => {
    document.title = isSignUp ? "Create your account · Kosh" : "Sign in · Kosh";
  }, [isSignUp]);

  return (
    <div className="auth-layout">
      <section className="auth-brand" aria-label="About Kosh">
        <Link to="/welcome" className="auth-brand__home" aria-label="Kosh, back to the home page">
          <BrandMark />
        </Link>
        <div className="auth-brand__story stagger">
          <h1 className="auth-brand__headline" style={{ "--stagger-index": 0 }}>
            Know where every rupee goes.
          </h1>
          <p className="auth-brand__lede" style={{ "--stagger-index": 1 }}>
            Accounts, bills, budgets and savings goals in one calm, private ledger.
          </p>
          <ul className="auth-brand__points" style={{ "--stagger-index": 2 }}>
            {PRODUCT_POINTS.map(({ icon: Icon, text }) => (
              <li key={text}>
                <span className="auth-brand__point-icon">
                  <Icon aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <BalancePreview />
      </section>

      <main className="auth-main">
        <div className="auth-card glass glass--strong">
          <AuthForm key={mode} mode={mode} />
        </div>
      </main>
    </div>
  );
}
