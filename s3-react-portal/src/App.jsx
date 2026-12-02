import React, { useEffect, useRef, useState } from "react";
import AccountPage from "./AccountPage.jsx";
import Landing from "./Landing.jsx";
import Home from "./Home.jsx";
import { About, Careers, Contact, Solutions } from "./PortalPages.jsx";
import { Header, Footer } from "./SiteLayout.jsx";

const companyPages = ["Home", "Solutions", "About", "Careers", "Contact"];
const pages = [...companyPages, "Login", "Register"];
const accountPages = ["login", "register"];

function currentPage() {
  const hash = window.location.hash.slice(1);
  if (!hash || hash === "landing") return "landing";
  if (hash === "services") return "solutions";
  return pages.find(page => page.toLowerCase() === hash)?.toLowerCase() || "home";
}

function allowedPage(requestedPage, signedIn) {
  const isAccountPage = accountPages.includes(requestedPage);
  if (signedIn) {
    return isAccountPage || requestedPage === "landing" ? "home" : requestedPage;
  }
  return isAccountPage || requestedPage === "landing" ? requestedPage : "login";
}

export default function App() {
  const [route, setRoute] = useState(currentPage);
  const [signedIn, setSignedIn] = useState(false);
  const [notice, setNotice] = useState("");
  const accounts = useRef(new Map([["user", { password: "123" }]]));
  const main = useRef(null);
  const activePage = allowedPage(route, signedIn);

  useEffect(() => {
    function changePage() {
      const requestedPage = currentPage();
      const destination = allowedPage(requestedPage, signedIn);

      // Replace old or blocked links with the active view.
      const destinationHash = destination === "landing" && !window.location.hash ? "" : "#" + destination;
      if (window.location.hash !== destinationHash) {
        window.history.replaceState(null, "", destinationHash);
      }
      setRoute(destination);
    }

    changePage();
    window.addEventListener("hashchange", changePage);
    return () => window.removeEventListener("hashchange", changePage);
  }, [signedIn]);

  useEffect(() => {
    const title = pages.find(page => page.toLowerCase() === activePage);
    document.title = title ? title + " | S3 Datacom Solutions Training Demo" : "S3 Datacom Solutions | Training Demo";
    main.current.querySelector("h1")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (activePage !== "login") setNotice("");
  }, [activePage]);

  function navigate(page) {
    window.history.pushState(null, "", "#" + page);
    setRoute(page);
  }

  function submitAccount(details) {
    if (activePage === "register") {
      if (accounts.current.has(details.username)) return "That username is already taken.";
      accounts.current.set(details.username, details);
      setNotice("Your account is ready. Log in to continue.");
      navigate("login");
    } else {
      if (accounts.current.get(details.username)?.password !== details.password) {
        return "Incorrect username or password.";
      }
      setSignedIn(true);
      navigate("home");
    }
    return "";
  }

  function logout() {
    setNotice("");
    setSignedIn(false);
    navigate("login");
  }

  return (
    <>
      <a className="skip" href="#main" onClick={event => { event.preventDefault(); main.current.focus(); }}>Skip to content</a>
      <Header pages={companyPages} activePage={activePage} signedIn={signedIn} onLogout={logout} />
      <main id="main" ref={main} tabIndex="-1" className={["landing", "home"].includes(activePage) ? undefined : "wrap main-content"}>
        {activePage === "landing" && <Landing />}
        {activePage === "home" && <Home />}
        {activePage === "solutions" && <Solutions />}
        {activePage === "about" && <About />}
        {activePage === "careers" && <Careers />}
        {activePage === "contact" && <Contact />}
        {(activePage === "login" || activePage === "register") &&
          <AccountPage key={activePage} registering={activePage === "register"} onSubmit={submitAccount} notice={notice} />}
      </main>
      <Footer showOfficialSite={signedIn || activePage === "landing"} />
    </>
  );
}
