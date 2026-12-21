import { Check } from "lucide-react";
import { Link } from "react-router-dom";

function buildSteps({ hasAccount, hasTransaction, hasGoal }) {
  return [
    {
      title: "Add an account",
      description: "A bank account, card, wallet or the cash in your pocket. Start with its current balance.",
      linkTo: "/accounts",
      linkLabel: "Add an account",
      isComplete: hasAccount,
    },
    {
      title: "Record a transaction",
      description: "Log something you earned or spent. Balances update on their own.",
      linkTo: "/transactions",
      linkLabel: "Record a transaction",
      isComplete: hasTransaction,
      isBlocked: !hasAccount,
    },
    {
      title: "Set a budget or savings goal",
      description: "Cap a category each month, or put money aside for something that matters.",
      linkTo: "/goals",
      linkLabel: "Set a goal",
      isComplete: hasGoal,
    },
  ];
}

function OnboardingStep({ step, position }) {
  const markerClassName = step.isComplete
    ? "dashboard-onboarding__marker dashboard-onboarding__marker--complete"
    : "dashboard-onboarding__marker";

  return (
    <li className="dashboard-onboarding__step">
      <span className={markerClassName} aria-hidden="true">
        {step.isComplete ? <Check /> : position}
      </span>
      <div className="dashboard-onboarding__step-text">
        <h3 className="dashboard-onboarding__step-title">
          {step.title}
          {step.isComplete && <span className="visually-hidden"> (done)</span>}
        </h3>
        <p className="dashboard-onboarding__step-description">{step.description}</p>
      </div>
      {!step.isComplete && !step.isBlocked && (
        <Link to={step.linkTo} className="button button--secondary button--small dashboard-onboarding__action">
          {step.linkLabel}
        </Link>
      )}
      {step.isComplete && <span className="badge badge--income">Done</span>}
    </li>
  );
}

export default function OnboardingCard({ progress }) {
  const steps = buildSteps(progress);
  const completedCount = steps.filter((step) => step.isComplete).length;

  return (
    <section className="card dashboard-onboarding" aria-labelledby="dashboard-onboarding-title">
      <div className="dashboard-onboarding__intro">
        <p className="dashboard-onboarding__count">
          {completedCount} of {steps.length} done
        </p>
        <h2 id="dashboard-onboarding-title" className="dashboard-onboarding__title">
          Set up Kosh in three steps
        </h2>
        <p className="dashboard-onboarding__lead">
          Your balance, cash flow and spending breakdown appear here once there is something to show. It takes about two
          minutes.
        </p>
      </div>
      <ol className="dashboard-onboarding__steps">
        {steps.map((step, position) => (
          <OnboardingStep key={step.title} step={step} position={position + 1} />
        ))}
      </ol>
    </section>
  );
}
