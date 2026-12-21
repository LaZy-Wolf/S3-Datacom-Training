import { Skeleton } from "../Feedback.jsx";

const PLACEHOLDER_ROW_COUNT = 4;

function SummaryCellSkeleton() {
  return (
    <div className="bills-summary__cell">
      <Skeleton width="55%" height={14} />
      <Skeleton width="70%" height={28} />
      <Skeleton width="40%" height={12} />
    </div>
  );
}

function BillRowSkeleton() {
  return (
    <li className="bills-skeleton__row">
      <Skeleton width={48} height={52} radius={10} />
      <div className="bills-skeleton__text">
        <Skeleton width="45%" height={14} />
        <Skeleton width="30%" height={12} />
      </div>
      <Skeleton width={96} height={16} />
    </li>
  );
}

const TIMELINE_PLACEHOLDER_DAYS = 14;

function TimelineSkeleton() {
  return (
    <div className="lit-glass bills-timeline">
      <div className="bills-timeline__header">
        <div className="bills-skeleton__text">
          <Skeleton width={140} height={20} />
          <Skeleton width={260} height={14} />
        </div>
      </div>
      <div className="bills-timeline__scroller">
        <div className="bills-timeline__track">
          {Array.from({ length: TIMELINE_PLACEHOLDER_DAYS }, (_, position) => (
            <div key={position} className="bills-timeline__day">
              <Skeleton width={28} height={10} />
              <Skeleton width={24} height={20} />
              <Skeleton width={16} height={16} radius="50%" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function BillsSkeleton() {
  return (
    <div className="bills-layout" aria-busy="true" aria-label="Loading bills">
      <TimelineSkeleton />
      <div className="card bills-summary">
        <SummaryCellSkeleton />
        <SummaryCellSkeleton />
        <SummaryCellSkeleton />
      </div>
      <div className="card bills-group">
        <div className="bills-group__header">
          <Skeleton width={140} height={18} />
        </div>
        <ul className="bills-group__list">
          {Array.from({ length: PLACEHOLDER_ROW_COUNT }, (_, position) => (
            <BillRowSkeleton key={position} />
          ))}
        </ul>
      </div>
    </div>
  );
}
