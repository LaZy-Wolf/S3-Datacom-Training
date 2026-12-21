import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { formatPercent } from "../../utils/format.js";
import "../../styles/charts.css";

const DIRECTION_ICONS = {
  increase: ArrowUpRight,
  decrease: ArrowDownRight,
  steady: Minus,
};

function directionFor(changePercent) {
  const roundedChange = Math.round(Number(changePercent));
  if (roundedChange > 0) return "increase";
  if (roundedChange < 0) return "decrease";
  return "steady";
}

export default function ChangeIndicator({ changePercent, comparisonLabel = "vs last month", isCompact = false }) {
  const contextClassName = isCompact ? "visually-hidden" : "change-indicator__context";

  if (changePercent === null || changePercent === undefined) {
    return (
      <span className="change-indicator">
        No spending last month
      </span>
    );
  }

  const direction = directionFor(changePercent);
  const DirectionIcon = DIRECTION_ICONS[direction];
  const changeText = direction === "steady" ? "No change" : formatPercent(changePercent, { signed: true });

  return (
    <span className={`change-indicator change-indicator--${direction} ${isCompact ? "" : "change-indicator--pill"}`.trim()}>
      <DirectionIcon aria-hidden="true" />
      <span className="change-indicator__value">{changeText}</span>
      <span className={contextClassName}>{comparisonLabel}</span>
    </span>
  );
}
