import React from "react";
import { profile } from "../data/profile";
import { softwareCategories, softwareItems } from "../data/software";
import { ArrowUpRight } from "../components/Icons";
import { useLanguage } from "../i18n/LanguageContext";

const ALSO_ORDER = ["infra", "neuro", "tooling"] as const;

export const OpenSource: React.FC = () => {
  const { lang, t } = useLanguage();
  const listed = softwareItems.filter((item) => item.listed !== false);
  const flagship = listed.filter((item) => item.flagship);
  const prs = listed.filter((item) => item.category === "prs");

  const prStatus = (status?: string) => {
    if (status === "Merged") return lang === "zh" ? "已合入" : "Merged";
    return lang === "zh" ? "审核中" : "Open";
  };
  const stripZhPrefix = (text: string) => text.replace(/^(已合入|开放中)：/, "");

  return (
    <section id="software" className="section oss" aria-labelledby="software-title">
      <div className="container">
        <header className="section-head oss__head reveal">
          <h2 id="software-title" className="section-head__title">
            {t(profile.sectionMeta.softwareTitle)}
          </h2>
          <p className="section-head__lead">{t(profile.sectionMeta.softwareLead)}</p>
        </header>

        <div className="oss__grid">
          <div className="oss__main">
            <h3 className="sub-title reveal">{t(profile.sectionMeta.flagshipGroup)}</h3>
            <ul className="repo-list">
              {flagship.map((item, i) => (
                <li key={item.name} className="reveal" style={{ "--i": i % 3 } as React.CSSProperties}>
                  <a className="repo" href={item.url} target="_blank" rel="noopener noreferrer">
                    <span className="repo__name">
                      {item.name}
                      <ArrowUpRight />
                    </span>
                    <span className="repo__desc">{t(item.description)}</span>
                    <span className="repo__lang">{item.language}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="oss__side">
            <h3 className="sub-title reveal">{t(profile.sectionMeta.upstreamGroup)}</h3>
            <ul className="pr-list">
              {prs.map((item, i) => {
                const [repo, num] = item.name.split(" #");
                const merged = item.status === "Merged";
                return (
                  <li key={item.name} className="reveal" style={{ "--i": i % 3 } as React.CSSProperties}>
                    <a className="pr" href={item.url} target="_blank" rel="noopener noreferrer">
                      <span className="pr__top">
                        <span className="pr__repo">{repo}</span>
                        <span className="pr__num num">#{num}</span>
                        <span className="pr__status" data-merged={merged ? "true" : "false"}>
                          {prStatus(item.status)}
                        </span>
                      </span>
                      <span className="pr__desc">{stripZhPrefix(t(item.description))}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="also reveal">
          <h3 className="sub-title">{t(profile.sectionMeta.alsoGroup)}</h3>
          <div className="also__groups">
            {ALSO_ORDER.map((cat) => {
              const items = listed.filter((item) => item.category === cat && !item.flagship);
              const label = softwareCategories.find((c) => c.id === cat)?.label;
              if (!items.length || !label) return null;
              return (
                <div key={cat} className="also__group">
                  <p className="also__label">{t(label)}</p>
                  <ul className="also__list">
                    {items.map((item) => (
                      <li key={item.name}>
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="also__link">
                          <span className="also__name">{item.name}</span>
                          <span className="also__desc">{t(item.description)}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <a className="text-link also__all" href={profile.links.github} target="_blank" rel="noopener noreferrer">
            {t(profile.sectionMeta.allRepos)}
            <ArrowUpRight />
          </a>
        </div>
      </div>
    </section>
  );
};
