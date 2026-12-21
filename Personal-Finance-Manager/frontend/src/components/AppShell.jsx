import {
  ArrowLeftRight,
  ChartPie,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ReceiptText,
  Sun,
  Target,
  WalletCards,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { formatLongToday, initialsFor } from "../utils/format.js";
import BrandMark from "./BrandMark.jsx";
import ReminderBell from "./ReminderBell.jsx";
import "../styles/shell.css";

const NAVIGATION_ITEMS = [
  { path: "/", label: "Overview", icon: LayoutDashboard },
  { path: "/accounts", label: "Accounts", icon: WalletCards },
  { path: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { path: "/bills", label: "Bills", icon: ReceiptText },
  { path: "/expenses", label: "Expenses", icon: ChartPie },
  { path: "/goals", label: "Goals", icon: Target },
];

export default function AppShell() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  function signOutToLanding() {
    signOut();
    navigate("/welcome", { replace: true });
  }

  useEffect(() => {
    setIsDrawerOpen(false);
    window.scrollTo(0, 0);
    const currentItem = NAVIGATION_ITEMS.find((item) => item.path === location.pathname);
    document.title = currentItem ? `${currentItem.label} · Kosh` : "Kosh";
  }, [location.pathname]);

  useEffect(() => {
    if (!isDrawerOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") setIsDrawerOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen]);

  const ThemeIcon = theme === "dark" ? Sun : Moon;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <aside className={isDrawerOpen ? "sidebar sidebar--open" : "sidebar"} aria-label="Sidebar">
        <div className="sidebar__top">
          <BrandMark />
          <button
            type="button"
            className="icon-button sidebar__close"
            onClick={() => setIsDrawerOpen(false)}
            aria-label="Close menu"
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Main">
          {NAVIGATION_ITEMS.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === "/"} className="sidebar__link">
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <button type="button" className="sidebar__link sidebar__theme" onClick={toggleTheme}>
            <ThemeIcon aria-hidden="true" />
            <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>
          </button>
          <div className="sidebar__user">
            <span className="sidebar__avatar" aria-hidden="true">
              {initialsFor(user.username)}
            </span>
            <div className="sidebar__user-text">
              <span className="sidebar__username">{user.username}</span>
              <span className="sidebar__user-caption">Personal workspace</span>
            </div>
            <button type="button" className="icon-button sidebar__sign-out" onClick={signOutToLanding} aria-label="Sign out">
              <LogOut aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      <div
        className={isDrawerOpen ? "sidebar-scrim sidebar-scrim--visible" : "sidebar-scrim"}
        onClick={() => setIsDrawerOpen(false)}
        aria-hidden="true"
      />

      <div className="app-shell__main">
        <header className="topbar">
          <button
            type="button"
            className="icon-button topbar__menu"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={isDrawerOpen}
          >
            <Menu aria-hidden="true" />
          </button>
          <span className="topbar__brand">
            <BrandMark />
          </span>
          <p className="topbar__date">{formatLongToday()}</p>
          <ReminderBell />
        </header>

        <main id="main-content" className="app-shell__content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
