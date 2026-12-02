import React from "react";

export default function Home() {
  return (
    <>
      <section className="wrap home-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="eyebrow">Hyderabad, India</p>
          <h1 id="home-title" tabIndex="-1">Products for people and local businesses</h1>
          <p className="hero-lead">S3 Datacom Solutions builds its own applications to help people get everyday things done and give local businesses better tools to serve their communities.</p>
          <div className="hero-actions">
            <a className="primary" href="#solutions">Explore solutions <span aria-hidden="true">→</span></a>
            <a className="secondary" href="#about">About the company</a>
          </div>
        </div>
        <div className="hero-photo home-photo" role="img" aria-label="Illustration of a bookseller helping a family find a book" />
      </section>
      <section className="wrap home-pathways" aria-labelledby="build-title">
        <h2 id="build-title">Who S3 builds for</h2>
        <div className="card-grid">
          <article className="info-card">
            <h3>People and communities</h3>
            <p>Find nearby businesses and services, compare options, and book with fewer steps.</p>
          </article>
          <article className="info-card">
            <h3>Independent businesses</h3>
            <p>Use digital storefronts, demand insights, and automation to reach and serve more customers.</p>
          </article>
          <article className="info-card">
            <h3>People starting in tech</h3>
            <p>Explore the company’s training and internship programme for aspiring software engineers.</p>
            <a className="text-link" href="#careers">See the programme <span aria-hidden="true">→</span></a>
          </article>
        </div>
      </section>
    </>
  );
}
