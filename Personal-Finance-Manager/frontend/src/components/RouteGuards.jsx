import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function SessionLoading() {
  return (
    <main className="session-loading" aria-busy="true">
      <span className="session-loading__dot" />
      <span className="visually-hidden">Loading your session</span>
    </main>
  );
}

export function ProtectedRoute() {
  const { user, isRestoringSession } = useAuth();
  const location = useLocation();

  if (isRestoringSession) return <SessionLoading />;
  if (!user) {
    const destination = location.pathname === "/" ? "/welcome" : "/login";
    return <Navigate to={destination} replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

export function GuestOnlyRoute() {
  const { user, isRestoringSession } = useAuth();
  const location = useLocation();

  if (isRestoringSession) return <SessionLoading />;
  if (user) return <Navigate to={location.state?.from ?? "/"} replace />;
  return <Outlet />;
}
