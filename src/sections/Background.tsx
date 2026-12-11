import React from "react";
import { profile } from "../data/profile";
import { educationRows, experienceRows, honorRows, skillSummary } from "../data/background";
import { formatPeriod } from "../lib/format";
import { Formation } from "../story/Formation";
import { journeyFigure } from "../story/figures";

export const Background: React.FC = () => {
  const groups = [
    { id: "education", title: "Education", rows: educationRows },
    { id: "training", title: "Research and training", rows: experienceRows },
    { id: "honors", title: "Honors", rows: honorRows },
  ];

  return (
    <section id="background" className="section record" aria-labelledby="background-title">
      <div className="container">
        <div className="record__top">
          <header className="section-head record__head reveal">
            <h2 id="background-title" className="section-head__title">
              {profile.sectionMeta.backgroundTitle}
            </h2>
            <p className="section-head__lead">{profile.sectionMeta.backgroundLead}</p>
          </header>
          <Formation spec={journeyFigure()} height={170} className="story-slot--journey" />
        </div>

        <div className="record__cols">
          {groups.map((group, gi) => (
            <div key={group.id} className="record__col reveal" style={{ "--i": gi } as React.CSSProperties}>
              <h3 className="sub-title">{group.title}</h3>
              <ol className="entries">
                {group.rows.map((row) => (
                  <li key={`${row.period}-${row.title}`} className="entry">
                    <span className="entry__period num">{formatPeriod(row.period)}</span>
                    <span className="entry__title">{row.title}</span>
                    {row.org && <span className="entry__org">{row.org}</span>}
                    {row.detail && <span className="entry__detail">{row.detail}</span>}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        <dl className="skills reveal">
          <div className="skills__row">
            <dt>Languages</dt>
            <dd>{skillSummary.languages}</dd>
          </div>
          <div className="skills__row">
            <dt>Tools</dt>
            <dd>{skillSummary.stacks}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
};
