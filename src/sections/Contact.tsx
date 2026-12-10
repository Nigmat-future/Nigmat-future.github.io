import React from "react";
import { profile } from "../data/profile";
import { ArrowUp, ArrowUpRight } from "../components/Icons";
import { useLanguage } from "../i18n/LanguageContext";

export const Contact: React.FC = () => {
  const { t } = useLanguage();
  const links = [
    { label: "GitHub", url: profile.links.github },
    { label: "ResearchGate", url: profile.links.researchgate },
    { label: "PubMed", url: profile.links.pubmed },
  ];

  return (
    <footer id="contact" className="contact" aria-labelledby="contact-title">
      <div className="container">
        <h2 id="contact-title" className="contact__eyebrow reveal">
          {t(profile.sectionMeta.closeHeading)}
        </h2>
        <blockquote className="contact__quote reveal" style={{ "--i": 1 } as React.CSSProperties}>
          <p>
            <span className="contact__mark" aria-hidden="true">{"“"}</span>
            {t(profile.sectionMeta.closeQuote)}
            <span className="contact__mark" aria-hidden="true">{"”"}</span>
          </p>
        </blockquote>

        <div className="contact__grid">
          <p className="contact__letter reveal" style={{ "--i": 2 } as React.CSSProperties}>
            {t(profile.sectionMeta.closeLetter)}
          </p>
          <div className="contact__side reveal" style={{ "--i": 3 } as React.CSSProperties}>
            <p className="contact__note">{t(profile.sectionMeta.contactNote)}</p>
            <ul className="contact__links">
              {links.map((link) => (
                <li key={link.label}>
                  <a className="contact__link" href={link.url} target="_blank" rel="noopener noreferrer">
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
            {t(profile.name)}
          </span>
          <span className="colophon__place">{t(profile.placeDate)}</span>
          <a className="text-link colophon__top" href="#top">
            {t(profile.sectionMeta.backToTop)}
            <ArrowUp />
          </a>
        </div>
      </div>
    </footer>
  );
};
