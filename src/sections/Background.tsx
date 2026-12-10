import React from "react";
import { profile } from "../data/profile";
import { educationRows, experienceRows, honorRows, skillSummary } from "../data/background";
import { formatPeriod } from "../lib/format";
import { useLanguage } from "../i18n/LanguageContext";
import { Formation } from "../story/Formation";
import { journeyFigure } from "../story/figures";

export const Background: React.FC = () => {
  const { lang, t } = useLanguage();

  const groups = [
    { id: "education", title: lang === "zh" ? "教育背景" : "Education", rows: educationRows },
    { id: "training", title: lang === "zh" ? "科研与临床训练" : "Research and training", rows: experienceRows },
    { id: "honors", title: lang === "zh" ? "竞赛与荣誉" : "Honors", rows: honorRows },
  ];

  return (
    <section id="background" className="section record" aria-labelledby="background-title">
      <div className="container">
        <div className="record__top">
          <header className="section-head record__head reveal">
            <h2 id="background-title" className="section-head__title">
              {t(profile.sectionMeta.backgroundTitle)}
            </h2>
            <p className="section-head__lead">{t(profile.sectionMeta.backgroundLead)}</p>
          </header>
          <Formation spec={journeyFigure(lang)} height={170} className="story-slot--journey" />
        </div>

        <div className="record__cols">
          {groups.map((group, gi) => (
            <div key={group.id} className="record__col reveal" style={{ "--i": gi } as React.CSSProperties}>
              <h3 className="sub-title">{group.title}</h3>
              <ol className="entries">
                {group.rows.map((row) => (
                  <li key={`${row.period}-${row.title.en}`} className="entry">
                    <span className="entry__period num">{formatPeriod(row.period, lang)}</span>
                    <span className="entry__title">{t(row.title)}</span>
                    {t(row.org) && <span className="entry__org">{t(row.org)}</span>}
                    {t(row.detail) && <span className="entry__detail">{t(row.detail)}</span>}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        <dl className="skills reveal">
          <div className="skills__row">
            <dt>{lang === "zh" ? "语言" : "Languages"}</dt>
            <dd>{t(skillSummary.languages)}</dd>
          </div>
          <div className="skills__row">
            <dt>{lang === "zh" ? "工具栈" : "Tools"}</dt>
            <dd>{t(skillSummary.stacks)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
};
