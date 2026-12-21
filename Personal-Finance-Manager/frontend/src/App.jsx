import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell.jsx";
import { GuestOnlyRoute, ProtectedRoute } from "./components/RouteGuards.jsx";
import { Skeleton } from "./components/Feedback.jsx";
import AuthPage from "./pages/AuthPage.jsx";

const LandingPage = lazy(() => import("./pages/LandingPage.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const AccountsPage = lazy(() => import("./pages/AccountsPage.jsx"));
const TransactionsPage = lazy(() => import("./pages/TransactionsPage.jsx"));
const BillsPage = lazy(() => import("./pages/BillsPage.jsx"));
const ExpensesPage = lazy(() => import("./pages/ExpensesPage.jsx"));
const GoalsPage = lazy(() => import("./pages/GoalsPage.jsx"));

function PageSkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading page">
      <div className="page-skeleton__header">
        <Skeleton width="32%" height={34} radius={10} />
        <Skeleton width="48%" height={16} />
      </div>
      <div className="page-skeleton__grid">
        <Skeleton height={180} radius={16} />
        <Skeleton height={180} radius={16} />
        <Skeleton height={180} radius={16} />
      </div>
      <Skeleton height={320} radius={16} />
    </div>
  );
}

function withPageLoader(page) {
  return <Suspense fallback={<PageSkeleton />}>{page}</Suspense>;
}

export default function App() {
  return (
    <Routes>
      <Route element={<GuestOnlyRoute />}>
        <Route path="/welcome" element={withPageLoader(<LandingPage />)} />
        <Route path="/login" element={<AuthPage mode="signIn" />} />
        <Route path="/register" element={<AuthPage mode="signUp" />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/" element={withPageLoader(<DashboardPage />)} />
          <Route path="/accounts" element={withPageLoader(<AccountsPage />)} />
          <Route path="/transactions" element={withPageLoader(<TransactionsPage />)} />
          <Route path="/bills" element={withPageLoader(<BillsPage />)} />
          <Route path="/expenses" element={withPageLoader(<ExpensesPage />)} />
          <Route path="/goals" element={withPageLoader(<GoalsPage />)} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
