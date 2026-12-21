import { Skeleton } from "../Feedback.jsx";
import MonthlyFlowChart from "../charts/MonthlyFlowChart.jsx";
import DashboardPanel, { ResourceContent } from "./DashboardPanel.jsx";
import { formatSignedWhole, totalNet } from "./monthlySeries.js";

const CHART_HEIGHT = 260;

function describeYear(months) {
  if (!months?.length) return "Income and spending, last 12 months";
  return `Net ${formatSignedWhole(totalNet(months))} over the last ${months.length} months`;
}

function FlowSkeleton() {
  return (
    <div className="dashboard-flow-skeleton" aria-busy="true" aria-label="Loading cash flow">
      {Array.from({ length: 12 }, (_, position) => (
        <span key={position} className="dashboard-flow-skeleton__pair">
          <Skeleton height={`${38 + ((position * 37) % 55)}%`} radius="6px 6px 2px 2px" />
          <Skeleton height={`${30 + ((position * 23) % 45)}%`} radius="6px 6px 2px 2px" />
        </span>
      ))}
    </div>
  );
}

export default function CashFlowPanel({ monthlyResource, staggerIndex }) {
  return (
    <DashboardPanel
      area="flow"
      title="Cash flow"
      subtitle={describeYear(monthlyResource.data)}
      linkTo="/expenses"
      linkLabel="Full report"
      staggerIndex={staggerIndex}
    >
      <ResourceContent resource={monthlyResource} skeleton={<FlowSkeleton />}>
        {(months) => <MonthlyFlowChart data={months} height={CHART_HEIGHT} />}
      </ResourceContent>
    </DashboardPanel>
  );
}
