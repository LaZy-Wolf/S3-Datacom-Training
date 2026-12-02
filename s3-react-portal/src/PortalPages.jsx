import React from "react";
import solutionsPhoto from "./assets/solutions-logistics.webp";
import aboutPhoto from "./assets/about-research.webp";
import careersPhoto from "./assets/careers-workshop.webp";
import contactPhoto from "./assets/contact-hyderabad.webp";

const officialSite = "https://www.s3datacomsolutions.com";

const sectors = [
  ["Community services and care", "Match people with verified professionals for care and home services."],
  ["Food and retail", "Forecast store demand and help coordinate delivery slots."],
  ["Agriculture", "Use demand and pricing data to connect growers and buyers."],
  ["Logistics and mobility", "Plan routes and predict arrival times."],
  ["Fintech and trust", "Detect unusual activity and support secure payments."],
  ["Real estate", "Use market data for valuation and track construction progress."],
  ["Eco-tourism", "Personalise itineraries and manage visitor demand."],
  ["Hospitality and wellness", "Recommend stays and services and estimate occupancy."],
  ["Entertainment", "Help audiences discover events and creators reach people."],
  ["Startups and capital", "Evaluate ventures using traction, market data, and milestones."],
  ["Public services and impact", "Help allocate support and track service outcomes."],
];

function OfficialLink({ path, children }) {
  return <a className="text-link" href={officialSite + path}>{children} <span aria-hidden="true">↗</span></a>;
}

function PageIntro({ title, children, image, alt }) {
  return (
    <div className="page-intro">
      <div>
        <h1 tabIndex="-1">{title}</h1>
        <p className="page-lead">{children}</p>
      </div>
      <img src={image} alt={alt} />
    </div>
  );
}

export function Solutions() {
  return (
    <section className="content-page">
      <PageIntro title="Solutions" image={solutionsPhoto} alt="Illustration of a logistics coordinator checking produce stock on a tablet">
        S3 describes 11 areas where AI could help predict demand, personalise experiences, and automate routine work.
      </PageIntro>
      <div className="card-grid">
        {sectors.map(([title, description]) => (
          <article className="info-card" key={title}>
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </div>
      <p className="source-note"><OfficialLink path="/solutions">Explore the official solutions page</OfficialLink></p>
    </section>
  );
}

export function About() {
  return (
    <section className="content-page">
      <PageIntro title="About S3 Datacom Solutions" image={aboutPhoto} alt="Illustration of a design team interviewing a local shop owner">
        S3 is a technology company in Hyderabad that develops its own AI-powered applications for people and independent businesses.
      </PageIntro>
      <div className="card-grid two-columns">
        <article className="info-card">
          <h2>What S3 builds</h2>
          <p>Its product ideas include tools for local discovery, digital storefronts, marketplaces, and recommendations.</p>
        </article>
        <article className="info-card">
          <h2>How S3 builds</h2>
          <p>The company starts with research, develops and tests a product with the people it serves, and uses feedback to improve it after launch.</p>
        </article>
      </div>
      <p className="source-note"><OfficialLink path="/about">Read the official company profile</OfficialLink></p>
    </section>
  );
}

export function Careers() {
  return (
    <section className="content-page">
      <PageIntro title="Careers and training" image={careersPhoto} alt="Illustration of software trainees working together at a table">
        The published six-month programme begins with free training. Selected trainees continue to a paid internship.
      </PageIntro>
      <div className="card-grid two-columns">
        <article className="info-card">
          <p className="eyebrow">First 3 months</p>
          <h2>Free training</h2>
          <p>Develop software engineering skills through structured learning and guided practice. A laptop and reliable internet access are required.</p>
        </article>
        <article className="info-card">
          <p className="eyebrow">Next 3 months</p>
          <h2>Paid internship</h2>
          <p>Internship selection is based on training performance. Selected interns work on projects and receive ₹15,000 per month.</p>
        </article>
      </div>
      <div className="page-links">
        <OfficialLink path="/trainee-programme">Training terms and applications</OfficialLink>
        <OfficialLink path="/careers">Official careers page</OfficialLink>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section className="content-page">
      <PageIntro title="Contact" image={contactPhoto} alt="Illustration of a street in Hyderabad near the Charminar">
        Use S3 Datacom Solutions’ official enquiry form for business, partnership, or career questions.
      </PageIntro>
      <div className="card-grid two-columns">
        <article className="info-card">
          <h2>Enquiries</h2>
          <a className="primary" href={officialSite + "/contact"}>Open the official enquiry form <span aria-hidden="true">↗</span></a>
        </article>
        <article className="info-card">
          <h2>Location and hours</h2>
          <p>Hyderabad, India</p>
          <p>Monday to Friday, 9:30 am to 6:30 pm IST</p>
        </article>
      </div>
    </section>
  );
}
