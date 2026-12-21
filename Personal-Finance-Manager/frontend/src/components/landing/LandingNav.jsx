import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext.jsx";
import BrandMark from "../BrandMark.jsx";

const SECTION_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#security", label: "Security" },
];

export default function LandingNav({ onOpenDemo, isOpeningDemo }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const ThemeIcon = theme === "dark" ? Sun : Moon;

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    function closeOnEscape(event) {
      if (event.key === "Escape") setIsMenuOpen(false);
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isMenuOpen]);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header className="landing-nav">
      <nav className="landing-nav__bar glass" aria-label="Main">
        <a className="landing-nav__brand" href="#top" aria-label="Kosh, back to top" onClick={closeMenu}>
          <BrandMark />
        </a>

        <ul className={`landing-nav__links ${isMenuOpen ? "landing-nav__links--open" : ""}`.trim()} id="landing-menu">
          {SECTION_LINKS.map((link) => (
            <li key={link.href}>
              <a className="landing-nav__link" href={link.href} onClick={closeMenu}>
                {link.label}
              </a>
            </li>
          ))}
          <li className="landing-nav__menu-only">
            <Link className="landing-nav__link" to="/login">
              Sign in
            </Link>
          </li>
        </ul>

        <div className="landing-nav__actions">
          <button
            type="button"
            className="icon-button landing-nav__theme"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          >
            <ThemeIcon aria-hidden="true" />
          </button>
          <Link className="landing-nav__link landing-nav__sign-in" to="/login">
            Sign in
          </Link>
          <button
            type="button"
            className="button button--primary landing-nav__demo"
            onClick={onOpenDemo}
            disabled={isOpeningDemo}
            aria-busy={isOpeningDemo}
          >
            {isOpeningDemo ? "Opening demo…" : "Try the live demo"}
          </button>
          <button
            type="button"
            className="icon-button landing-nav__menu-button"
            aria-expanded={isMenuOpen}
            aria-controls="landing-menu"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setIsMenuOpen((wasOpen) => !wasOpen)}
          >
            {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </nav>
    </header>
  );
}
