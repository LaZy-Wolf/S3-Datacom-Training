import { ArrowRight, CreditCard, FileDown, KeyRound, MonitorSmartphone, Play } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import BrandMark from "../components/BrandMark.jsx";
import CashFlowBand from "../components/landing/CashFlowBand.jsx";
import FeatureBento from "../components/landing/FeatureBento.jsx";
import HeroPreview from "../components/landing/HeroPreview.jsx";
import LandingNav from "../components/landing/LandingNav.jsx";
import useDemoSignIn from "../components/landing/useDemoSignIn.js";
import "../styles/pages/landing.css";

const STEPS = [
  {
    title: "Add your accounts",
    text: "Savings, credit cards, cash and wallets, each with its opening balance.",
  },
  {
    title: "Record what moves",
    text: "Log income and spending in seconds. Paying a bill records the expense for you.",
  },
  {
    title: "Watch the picture form",
    text: "Your dashboard, budgets and savings goals fill in as the weeks go by.",
  },
];

const SECURITY_FACTS = [
  {
    icon: KeyRound,
    title: "Passwords hashed with bcrypt",
    text: "Your password is never stored or shown in readable form.",
  },
  {
    icon: CreditCard,
    title: "Only the last four card digits",
    text: "Full card numbers and CVVs are never asked for or saved.",
  },
  {
    icon: FileDown,
    title: "Export everything, any time",
    text: "Your transactions download as a CSV whenever you want them.",
  },
  {
    icon: MonitorSmartphone,
    title: "Phone or laptop, dark or light",
    text: "The same ledger on every screen, in the theme that suits the room.",
  },
];

function DemoButton({ openDemo, isOpeningDemo, className = "button--secondary" }) {
  return (
    <button
      type="button"
      className={`button ${className} landing-action`}
      onClick={openDemo}
      disabled={isOpeningDemo}
      aria-busy={isOpeningDemo}
    >
      <Play aria-hidden="true" />
      {isOpeningDemo ? "Opening the demo…" : "Explore the live demo"}
    </button>
  );
}

export default function LandingPage() {
  const { openDemo, isOpeningDemo } = useDemoSignIn();

  useEffect(() => {
    document.title = "Kosh · Free personal finance tracker in rupees";
  }, []);

  return (
    <div className="landing" id="top">
      <LandingNav onOpenDemo={openDemo} isOpeningDemo={isOpeningDemo} />

      <main>
        <section className="landing-hero landing-wrap" aria-labelledby="landing-headline">
          <div className="landing-hero__copy stagger">
            <h1 id="landing-headline" className="landing-hero__headline" style={{ "--stagger-index": 0 }}>
              Personal finance tracking for people with money in too many places.
            </h1>
            <p className="landing-hero__lede" style={{ "--stagger-index": 1 }}>
              Kosh keeps your accounts, bills, budgets and savings goals in one private ledger, so the end of the
              month never surprises you.
            </p>
            <p className="landing-hero__fact" style={{ "--stagger-index": 2 }}>
              <span className="landing-hero__fact-mark">Free</span>
              Amounts in rupees. Passwords bcrypt-hashed. Only the last four card digits stored.
            </p>
            <div className="landing-hero__actions" style={{ "--stagger-index": 3 }}>
              <Link className="button button--primary landing-action" to="/register">
                Create free account
                <ArrowRight aria-hidden="true" />
              </Link>
              <DemoButton openDemo={openDemo} isOpeningDemo={isOpeningDemo} />
            </div>
          </div>
          <HeroPreview />
        </section>

        <section id="features" className="landing-section landing-wrap" aria-labelledby="features-heading">
          <div className="landing-section__heading">
            <h2 id="features-heading" className="landing-section__title">
              Five tools that share one ledger
            </h2>
            <p className="landing-section__lede">
              Every entry updates your balance, your budgets and your charts at the same moment.
            </p>
          </div>
          <FeatureBento />
        </section>

        <section id="how-it-works" className="landing-section landing-wrap" aria-labelledby="steps-heading">
          <div className="landing-section__heading">
            <h2 id="steps-heading" className="landing-section__title">
              From first account to full picture in three steps
            </h2>
          </div>
          <ol className="landing-steps">
            {STEPS.map((step, index) => (
              <li key={step.title} className="landing-steps__item">
                <span className="landing-steps__number mono" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="landing-steps__title">{step.title}</h3>
                <p className="landing-steps__text">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="landing-section landing-wrap" aria-labelledby="year-heading">
          <div className="landing-section__heading landing-section__heading--split">
            <h2 id="year-heading" className="landing-section__title">
              A whole year of money, read in one glance
            </h2>
            <p className="landing-section__lede">
              Twelve months of income against spending, and what you kept. The figures here are a sample.
            </p>
          </div>
          <CashFlowBand />
        </section>

        <section id="security" className="landing-section landing-wrap landing-security" aria-labelledby="security-heading">
          <div className="landing-security__intro">
            <h2 id="security-heading" className="landing-section__title">
              Built to hold as little about you as possible
            </h2>
            <p className="landing-section__lede">A ledger needs your numbers. It does not need your secrets.</p>
          </div>
          <ul className="landing-security__facts">
            {SECURITY_FACTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="landing-security__fact">
                <span className="landing-security__icon">
                  <Icon aria-hidden="true" />
                </span>
                <div>
                  <h3 className="landing-security__title">{title}</h3>
                  <p className="landing-security__text">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="landing-wrap" aria-labelledby="closing-heading">
          <div className="landing-closing lit-glass" data-spotlight>
            <h2 id="closing-heading" className="landing-closing__title">
              Start your ledger tonight.
            </h2>
            <p className="landing-closing__text">Free, ready in under a minute, and the demo is one click away.</p>
            <div className="landing-closing__actions">
              <Link className="button button--primary landing-action" to="/register">
                Create free account
                <ArrowRight aria-hidden="true" />
              </Link>
              <DemoButton openDemo={openDemo} isOpeningDemo={isOpeningDemo} />
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer landing-wrap">
        <div className="landing-footer__brand">
          <BrandMark />
          <p>Personal finance in rupees, on your phone and your laptop.</p>
        </div>
        <nav className="landing-footer__columns" aria-label="Footer">
          <div>
            <h2 className="landing-footer__heading">Product</h2>
            <ul>
              <li>
                <a href="#features">Features</a>
              </li>
              <li>
                <a href="#how-it-works">How it works</a>
              </li>
              <li>
                <a href="#security">Security</a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="landing-footer__heading">Account</h2>
            <ul>
              <li>
                <Link to="/login">Sign in</Link>
              </li>
              <li>
                <Link to="/register">Create free account</Link>
              </li>
            </ul>
          </div>
        </nav>
        <p className="landing-footer__note">Kosh. Built with FastAPI and React.</p>
      </footer>
    </div>
  );
}
