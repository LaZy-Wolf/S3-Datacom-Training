import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { LoadError } from "../Feedback.jsx";

export function PanelLink({ to, children }) {
  return (
    <Link to={to} className="dashboard-panel__link">
      {children}
      <ArrowRight aria-hidden="true" />
    </Link>
  );
}

export function ResourceContent({ resource, skeleton, children }) {
  if (resource.error) return <LoadError error={resource.error} onRetry={resource.reload} />;
  if (resource.isLoading && !resource.data) return skeleton;
  return children(resource.data);
}

export function bentoTileStyle(staggerIndex) {
  return { "--stagger-index": staggerIndex };
}

export default function DashboardPanel({ title, subtitle, linkTo, linkLabel, area, staggerIndex, children }) {
  return (
    <section
      className={`card dashboard-panel dashboard-bento__${area}`}
      aria-label={title}
      style={bentoTileStyle(staggerIndex)}
      data-spotlight
    >
      <header className="card__header dashboard-panel__header">
        <div>
          <h2 className="dashboard-panel__title">{title}</h2>
          {subtitle && <p className="card__subtitle">{subtitle}</p>}
        </div>
        {linkTo && <PanelLink to={linkTo}>{linkLabel}</PanelLink>}
      </header>
      <div className="card__body dashboard-panel__body">{children}</div>
    </section>
  );
}
