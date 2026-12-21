import { useState } from "react";
import { AnimatedNumber } from "../Visuals.jsx";
import { categoryLabel } from "../../constants/finance.js";
import { NEUTRAL_CATEGORY_COLOR, categoryColor } from "../charts/categoryColors.js";
import { formatCurrency, formatPercent } from "../../utils/format.js";
import { formatWhole } from "./monthlySeries.js";

const NAMED_SLICE_COUNT = 5;
const DONUT_SIZE = 184;
const STROKE_WIDTH = 20;
const SEGMENT_GAP = 3;
const RADIUS = (DONUT_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const REMAINDER_KEY = "everything-else";

function buildSlices(categories) {
  const spentCategories = categories.filter((entry) => Number(entry.amount) > 0);
  const namedSlices = spentCategories.slice(0, NAMED_SLICE_COUNT).map((entry) => ({
    key: entry.category,
    label: categoryLabel(entry.category),
    amount: Number(entry.amount),
    tone: categoryColor(entry.category),
  }));
  const remainderAmount = spentCategories
    .slice(NAMED_SLICE_COUNT)
    .reduce((total, entry) => total + Number(entry.amount), 0);

  if (remainderAmount > 0) {
    namedSlices.push({ key: REMAINDER_KEY, label: "Everything else", amount: remainderAmount, tone: NEUTRAL_CATEGORY_COLOR });
  }

  const sliceTotal = namedSlices.reduce((total, slice) => total + slice.amount, 0);
  let startLength = 0;

  return namedSlices.map((slice) => {
    const length = (slice.amount / sliceTotal) * CIRCUMFERENCE;
    const positionedSlice = {
      ...slice,
      sharePercent: (slice.amount / sliceTotal) * 100,
      startLength,
      visibleLength: Math.max(length - SEGMENT_GAP, 0.5),
    };
    startLength += length;
    return positionedSlice;
  });
}

export function hasSpending(categories) {
  return categories.some((entry) => Number(entry.amount) > 0);
}

export default function CategoryDonut({ categories, total, periodLabel }) {
  const [activeKey, setActiveKey] = useState(null);
  const slices = buildSlices(categories);
  const activeSlice = slices.find((slice) => slice.key === activeKey);
  const centre = DONUT_SIZE / 2;
  const chartDescription = slices
    .map((slice) => `${slice.label} ${formatPercent(slice.sharePercent)}`)
    .join(", ");

  return (
    <div className="category-donut" onMouseLeave={() => setActiveKey(null)}>
      <div className="category-donut__chart">
        <svg
          viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`}
          className="category-donut__svg"
          role="img"
          aria-label={`Spending by category: ${chartDescription}`}
        >
          <circle className="category-donut__track" cx={centre} cy={centre} r={RADIUS} strokeWidth={STROKE_WIDTH} />
          <g transform={`rotate(-90 ${centre} ${centre})`}>
            {slices.map((slice, position) => (
              <circle
                key={slice.key}
                className={`category-donut__segment ${activeKey && activeKey !== slice.key ? "category-donut__segment--dimmed" : ""}`.trim()}
                cx={centre}
                cy={centre}
                r={RADIUS}
                stroke={slice.tone}
                strokeWidth={STROKE_WIDTH}
                strokeDashoffset={-slice.startLength}
                style={{
                  "--segment-length": `${slice.visibleLength}px`,
                  "--donut-circumference": `${CIRCUMFERENCE}px`,
                  "--segment-index": position,
                }}
                onMouseEnter={() => setActiveKey(slice.key)}
              />
            ))}
          </g>
        </svg>
        <div className="category-donut__centre" aria-live="polite">
          <span className="category-donut__centre-label">{activeSlice ? activeSlice.label : periodLabel}</span>
          <AnimatedNumber
            value={activeSlice ? activeSlice.amount : total}
            format={formatWhole}
            duration={500}
            className="category-donut__centre-amount"
          />
          {activeSlice && (
            <span className="category-donut__centre-share">{formatPercent(activeSlice.sharePercent)} of spending</span>
          )}
        </div>
      </div>

      <ol className="category-donut__legend">
        {slices.map((slice) => (
          <li
            key={slice.key}
            className={`category-donut__item ${activeKey === slice.key ? "category-donut__item--active" : ""}`.trim()}
            onMouseEnter={() => setActiveKey(slice.key)}
          >
            <span className="category-donut__swatch" style={{ background: slice.tone }} aria-hidden="true" />
            <span className="category-donut__name">{slice.label}</span>
            <span className="money category-donut__amount">{formatCurrency(slice.amount, { whole: true })}</span>
            <span className="category-donut__share">{formatPercent(slice.sharePercent)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
