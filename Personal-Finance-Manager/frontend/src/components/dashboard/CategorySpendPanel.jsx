import { PieChart } from "lucide-react";
import { EmptyState, Skeleton } from "../Feedback.jsx";
import { currentMonthKey, formatMonthKey } from "../../utils/format.js";
import CategoryDonut, { hasSpending } from "./CategoryDonut.jsx";
import DashboardPanel, { ResourceContent } from "./DashboardPanel.jsx";

function CategorySkeleton() {
  return (
    <div className="category-donut" aria-busy="true" aria-label="Loading spending by category">
      <div className="category-donut__chart">
        <span className="category-donut__skeleton-ring" />
      </div>
      <div className="category-donut__legend">
        {[0, 1, 2, 3, 4].map((placeholder) => (
          <Skeleton key={placeholder} height={18} />
        ))}
      </div>
    </div>
  );
}

export default function CategorySpendPanel({ categoriesResource, staggerIndex }) {
  const monthKey = categoriesResource.data?.month ?? currentMonthKey();

  return (
    <DashboardPanel
      area="categories"
      title="Where it went"
      subtitle={`Spending by category, ${formatMonthKey(monthKey)}`}
      linkTo="/expenses"
      linkLabel="Breakdown"
      staggerIndex={staggerIndex}
    >
      <ResourceContent resource={categoriesResource} skeleton={<CategorySkeleton />}>
        {({ categories, total }) =>
          hasSpending(categories) ? (
            <CategoryDonut categories={categories} total={total} periodLabel="Spent this month" />
          ) : (
            <EmptyState
              icon={PieChart}
              title="No spending yet this month"
              message="Expenses you record are grouped by category here."
            />
          )
        }
      </ResourceContent>
    </DashboardPanel>
  );
}
