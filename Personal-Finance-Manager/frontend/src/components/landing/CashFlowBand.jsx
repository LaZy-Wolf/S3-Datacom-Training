import { useEffect, useRef, useState } from "react";
import { AnimatedNumber } from "../Visuals.jsx";
import { formatCompactCurrency, formatCurrency } from "../../utils/format.js";
import { SAMPLE_YEAR } from "./sampleLedger.js";

const largestMonthAmount = Math.max(...SAMPLE_YEAR.flatMap((entry) => [entry.income, entry.expense]));
const yearNet = SAMPLE_YEAR.reduce((total, entry) => total + entry.income - entry.expense, 0);
const formatWholeRupees = (amount) => formatCurrency(amount, { whole: true });

function useFirstAppearance() {
  const elementRef = useRef(null);
  const [hasAppeared, setHasAppeared] = useState(
    () =>
      typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const element = elementRef.current;
    if (hasAppeared || !element) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasAppeared(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasAppeared]);

  return [elementRef, hasAppeared];
}

export default function CashFlowBand() {
  const [bandRef, hasAppeared] = useFirstAppearance();

  return (
    <div ref={bandRef} className={`cash-flow-band lit-glass ${hasAppeared ? "cash-flow-band--visible" : ""}`.trim()}>
      <div className="cash-flow-band__summary">
        <span className="cash-flow-band__label">Kept across a sample year</span>
        {hasAppeared ? (
          <AnimatedNumber value={yearNet} format={formatWholeRupees} duration={1600} className="cash-flow-band__figure" />
        ) : (
          <span className="display cash-flow-band__figure">
            <span aria-hidden="true">{formatWholeRupees(0)}</span>
            <span className="visually-hidden">{formatWholeRupees(yearNet)}</span>
          </span>
        )}
        <ul className="cash-flow-band__legend">
          <li>
            <span className="cash-flow-band__swatch cash-flow-band__swatch--income" aria-hidden="true" />
            Income
          </li>
          <li>
            <span className="cash-flow-band__swatch cash-flow-band__swatch--expense" aria-hidden="true" />
            Spending
          </li>
        </ul>
      </div>

      <ol className="cash-flow-band__chart" aria-label="Income and spending for each month of a sample year">
        {SAMPLE_YEAR.map((entry, index) => (
          <li key={entry.month} className="cash-flow-band__month" style={{ "--month-index": index }}>
            <span className="cash-flow-band__bars">
              <span
                className="cash-flow-band__bar cash-flow-band__bar--income"
                style={{ height: `${(entry.income / largestMonthAmount) * 100}%` }}
                title={`${entry.month} income ${formatCompactCurrency(entry.income)}`}
              />
              <span
                className="cash-flow-band__bar cash-flow-band__bar--expense"
                style={{ height: `${(entry.expense / largestMonthAmount) * 100}%` }}
                title={`${entry.month} spending ${formatCompactCurrency(entry.expense)}`}
              />
            </span>
            <span className="cash-flow-band__month-label">{entry.month}</span>
            <span className="visually-hidden">
              income {formatWholeRupees(entry.income)}, spending {formatWholeRupees(entry.expense)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
