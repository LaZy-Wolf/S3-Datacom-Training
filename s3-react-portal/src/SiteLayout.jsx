import React from "react";

export function Header({ pages, activePage, signedIn, onLogout }) {
  const brand = (
    <>
      <span className="monogram" aria-hidden="true">S3</span>
      <span>S3 Datacom Solutions</span>
    </>
  );

  return (
    <header className="site-header">
      <div className="wrap header-row">
        {signedIn ? (
          <>
            <a className="brand" href="#home" aria-label="S3 Datacom Solutions home">{brand}</a>
            <nav aria-label="Main navigation">
              {pages.map(label => {
                const route = label.toLowerCase();
                return (
                  <a
                    key={route}
                    href={"#" + route}
                    aria-current={activePage === route ? "page" : undefined}
                  >
                    {label}
                  </a>
                );
              })}
              <button className="logout" type="button" onClick={onLogout}>Log out</button>
            </nav>
          </>
        ) : (
          <>
            <div className="brand">{brand}</div>
            {activePage === "landing" && <a className="secondary header-signin" href="#login">Sign in</a>}
          </>
        )}
      </div>
    </header>
  );
}

export function Footer({ showOfficialSite }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <span>Independent training demo</span>
        {showOfficialSite && <a href="https://www.s3datacomsolutions.com/">Official company site <span aria-hidden="true">↗</span></a>}
      </div>
    </footer>
  );
}
