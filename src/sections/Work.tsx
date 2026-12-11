import React from "react";
import { profile } from "../data/profile";
import { workCases, type WorkCase } from "../data/works";
import { ArrowUpRight } from "../components/Icons";
import { formatFigure, formatPeriod, ROMAN } from "../lib/format";
import { Formation } from "../story/Formation";
import { chapterFigure } from "../story/figures";

const Chapter: React.FC<{ item: WorkCase; index: number }> = ({ item, index }) => {
  const titleId = `case-${item.id}-title`;
  const figure = chapterFigure(item);

  return (
    <article id={`case-${item.id}`} className="chapter" aria-labelledby={titleId}>
      <div className="chapter__head">
        <div className="chapter__sticky reveal">
          <p className="chapter__meta">
            <span className="chapter__numeral">{ROMAN[index]}</span>
            <span className="chapter__period num">{formatPeriod(item.year)}</span>
          </p>
          <h3 id={titleId} className="chapter__title">
            {item.title}
          </h3>
          <p className="chapter__oneline">{item.oneLine}</p>
          <p className="chapter__venue">
            {item.venue}
            <span className="chapter__role">{item.role}</span>
          </p>
          <ul className="chapter__links">
            {item.links.map((link) => (
              <li key={link.url}>
                <a className="text-link" href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label}
                  <ArrowUpRight />
                </a>
              </li>
            ))}
          </ul>
          {figure && (
            <Formation spec={figure.spec} caption={figure.caption} height={132} sticky=".chapter__sticky" />
          )}
        </div>
      </div>

      <dl className="chapter__sheet">
        <div className="field reveal">
          <dt>{profile.sectionMeta.fieldQuestion}</dt>
          <dd className="field__prose field__prose--lead">{item.question}</dd>
        </div>
        <div className="field reveal">
          <dt>{profile.sectionMeta.fieldApproach}</dt>
          <dd className="field__prose">{item.method}</dd>
        </div>
        <div className="field reveal">
          <dt>{profile.sectionMeta.fieldReadout}</dt>
          <dd>
            <ul className="readout">
              {item.metrics.map((metric) => (
                <li key={metric.value + metric.label} className="readout__row">
                  <span className="readout__label">{metric.label}</span>
                  <span className="readout__leader" aria-hidden="true" />
                  <span className="readout__value num">{formatFigure(metric.value)}</span>
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div className="field reveal">
          <dt>{profile.sectionMeta.fieldPipeline}</dt>
          <dd>
            <ol className="track" aria-label={item.diagramTitle}>
              {item.pipelineSteps.map((step, i) => (
                <li key={step} className="track__step" style={{ "--i": i } as React.CSSProperties}>
                  <span className="track__dot" aria-hidden="true" />
                  <span className="track__label">{step}</span>
                </li>
              ))}
            </ol>
          </dd>
        </div>
      </dl>
    </article>
  );
};

export const Work: React.FC = () => (
  <section id="work" className="section work" aria-labelledby="work-title">
    <div className="container">
      <header className="section-head work__head">
        <div className="reveal">
          <h2 id="work-title" className="section-head__title">
            {profile.sectionMeta.selectedWorkTitle}
          </h2>
          <p className="section-head__lead">{profile.sectionMeta.selectedWorkLead}</p>
        </div>
        <ol className="chapter-index reveal" style={{ "--i": 1 } as React.CSSProperties}>
          {workCases.map((item, i) => (
            <li key={item.id}>
              <a href={`#case-${item.id}`} className="chapter-index__link">
                <span className="chapter-index__n">{ROMAN[i]}</span>
                <span className="chapter-index__name">{item.shortTitle}</span>
              </a>
            </li>
          ))}
        </ol>
      </header>

      <div className="chapters">
        {workCases.map((item, i) => (
          <Chapter key={item.id} item={item} index={i} />
        ))}
      </div>
    </div>
  </section>
);
