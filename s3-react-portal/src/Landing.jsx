import React from "react";

const companySite = "https://www.s3datacomsolutions.com";

export default function Landing() {
  return (
    <>
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="wrap landing-grid">
          <div className="landing-copy">
            <p className="eyebrow">Hyderabad, India</p>
            <h1 id="landing-title" tabIndex="-1">AI for everyday life and local business</h1>
            <p className="hero-lead">Discover how S3 Datacom Solutions is building applications for the people and businesses that serve India’s neighbourhoods.</p>
            <div className="hero-actions">
              <a className="primary" href="#login">Sign in to the demo <span aria-hidden="true">→</span></a>
              <a className="secondary" href={companySite + "/solutions"}>Official solutions <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="hero-photo landing-photo" role="img" aria-label="Illustration of a shopkeeper using a tablet while helping a customer" />
        </div>
      </section>
      <section className="wrap landing-overview" aria-labelledby="landing-overview-title">
        <h2 id="landing-overview-title">What S3 builds and who it trains</h2>
        <div className="card-grid">
          <article className="info-card">
            <h3>AI applications</h3>
            <p>Products for local discovery, trusted transactions, and everyday services.</p>
          </article>
          <article className="info-card">
            <h3>11 solution areas</h3>
            <p>Ideas for retail, agriculture, logistics, fintech, and other sectors.</p>
          </article>
          <article className="info-card">
            <h3>Training programme</h3>
            <p>Three months of free training followed by a paid internship for selected trainees.</p>
            <a className="text-link" href={companySite + "/trainee-programme"}>Official programme details <span aria-hidden="true">↗</span></a>
          </article>
        </div>
      </section>
    </>
  );
}
