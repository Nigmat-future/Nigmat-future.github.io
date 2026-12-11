import React from "react";
import { profile } from "../data/profile";
import { ArrowUp, ArrowUpRight } from "../components/Icons";

export const Contact: React.FC = () => {
  const links = [
    { label: profile.email, url: `mailto:${profile.email}`, external: false },
    { label: "Curriculum Vitae (PDF)", url: `${import.meta.env.BASE_URL}${profile.cvFile}`, external: true },
    { label: "GitHub", url: profile.links.github, external: true },
    { label: "ResearchGate", url: profile.links.researchgate, external: true },
    { label: "PubMed", url: profile.links.pubmed, external: true },
  ];

  return (
    <footer id="contact" className="contact" aria-labelledby="contact-title">
      <div className="container">
        <h2 id="contact-title" className="contact__eyebrow reveal">
          {profile.sectionMeta.closeHeading}
        </h2>
        <blockquote className="contact__quote reveal" style={{ "--i": 1 } as React.CSSProperties}>
          <p>
            <span className="contact__mark" aria-hidden="true">{"“"}</span>
            {profile.sectionMeta.closeQuote}
            <span className="contact__mark" aria-hidden="true">{"”"}</span>
          </p>
        </blockquote>

        <div className="contact__grid">
          <p className="contact__letter reveal" style={{ "--i": 2 } as React.CSSProperties}>
            {profile.sectionMeta.closeLetter}
          </p>
          <div className="contact__side reveal" style={{ "--i": 3 } as React.CSSProperties}>
            <p className="contact__note">{profile.sectionMeta.contactNote}</p>
            <ul className="contact__links">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    className="contact__link"
                    href={link.url}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="colophon">
          <span className="colophon__name">
            <span className="seal seal--small" aria-hidden="true">{profile.shortMark}</span>
            {profile.name}
          </span>
          <span className="colophon__place">{profile.placeDate}</span>
          <a className="text-link colophon__top" href="#top">
            {profile.sectionMeta.backToTop}
            <ArrowUp />
          </a>
        </div>
      </div>
    </footer>
  );
};
