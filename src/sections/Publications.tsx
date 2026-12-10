import React from "react";
import { profile } from "../data/profile";
import { publications, type Publication } from "../data/publications";
import { ArrowUpRight } from "../components/Icons";
import { useLanguage } from "../i18n/LanguageContext";
import { Formation } from "../story/Formation";
import { pubsFigure } from "../story/figures";

const PubRow: React.FC<{ item: Publication; i: number }> = ({ item, i }) => {
  const { t } = useLanguage();
  const primary = item.links[0];

  return (
    <li className="pub reveal" style={{ "--i": i % 4 } as React.CSSProperties}>
      <span className="pub__year num">{item.year}</span>
      <div className="pub__body">
        <h4 className="pub__title">
          {primary ? (
            <a href={primary.url} target="_blank" rel="noopener noreferrer">
              {item.title}
            </a>
          ) : (
            item.title
          )}
        </h4>
        <p className="pub__meta">
          <span className="pub__type">{t(item.type)}</span>
          {item.venue && <span className="pub__venue">{item.venue}</span>}
          {item.statusNote && <span className="pub__status">{t(item.statusNote)}</span>}
          <span className="pub__role">{t(item.role)}</span>
        </p>
        {item.identifier && <p className="pub__id num">{item.identifier}</p>}
      </div>
      <ul className="pub__links">
        {item.links.map((link) => (
          <li key={link.url}>
            <a className="text-link" href={link.url} target="_blank" rel="noopener noreferrer">
              {t(link.label)}
              <ArrowUpRight />
            </a>
          </li>
        ))}
      </ul>
    </li>
  );
};

export const Publications: React.FC = () => {
  const { t } = useLanguage();
  const groups = [
    {
      id: "published",
      title: t(profile.sectionMeta.publishedGroup),
      items: publications.filter((p) => p.status === "published"),
    },
    {
      id: "in-review",
      title: t(profile.sectionMeta.inReviewGroup),
      items: publications.filter((p) => p.status !== "published"),
    },
  ];

  return (
    <section id="publications" className="section pubs" aria-labelledby="publications-title">
      <div className="container pubs__grid">
        <header className="section-head pubs__head reveal">
          <h2 id="publications-title" className="section-head__title">
            {t(profile.sectionMeta.publicationsTitle)}
          </h2>
          <p className="section-head__lead">{t(profile.sectionMeta.publicationsLead)}</p>
          <Formation
            spec={pubsFigure(publications)}
            height={150}
            sticky=".pubs__head"
            caption={
              <>
                <span className="story-key story-key--filled">{t(profile.sectionMeta.publishedGroup)}</span>
                <span className="story-key story-key--open">{t(profile.sectionMeta.inReviewGroup)}</span>
              </>
            }
          />
        </header>

        <div className="pubs__groups">
          {groups.map((group) => (
            <div key={group.id} className="pub-group" data-group={group.id}>
              <h3 className="sub-title reveal">
                {group.title}
                <span className="sub-title__count num">{group.items.length}</span>
              </h3>
              <ol className="pub-list">
                {group.items.map((item, i) => (
                  <PubRow key={item.id} item={item} i={i} />
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
