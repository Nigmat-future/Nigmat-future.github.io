import React, { useRef, useState } from "react";
import { profile } from "../data/profile";
import { cellStates, FOCUS_STATE, markerGenes, plateCopy } from "../data/atlas";
import { CellField, type Embedding } from "../components/CellField";
import { ArrowRight, ArrowUpRight } from "../components/Icons";

const VIEWS: { id: Embedding; label: string }[] = [
  { id: "umap", label: "UMAP" },
  { id: "pca", label: "PCA" },
];

export const Hero: React.FC = () => {
  const [pinned, setPinned] = useState<string | null>(null);
  const [legendHover, setLegendHover] = useState<string | null>(null);
  const [fieldHover, setFieldHover] = useState<string | null>(null);
  const [embedding, setEmbedding] = useState<Embedding>("umap");
  const [colorBy, setColorBy] = useState<string>("states");
  const readoutRef = useRef<HTMLSpanElement>(null);
  const lassoRef = useRef<HTMLSpanElement>(null);

  const legendFocus = legendHover ?? pinned;
  const active = legendFocus ?? fieldHover;
  const gene = markerGenes.find((g) => g.id === colorBy) ?? null;

  return (
    <section id="top" className="hero" aria-labelledby="hero-name">
      <div className="hero__plate">
        <CellField
          focusId={legendFocus}
          onHoverChange={setFieldHover}
          readoutRef={readoutRef}
          lassoRef={lassoRef}
          embedding={embedding}
          colorBy={colorBy}
        />
      </div>

      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__affil hero-in" style={{ "--i": 0 } as React.CSSProperties}>
            {profile.hero.affiliation}
          </p>
          <h1 id="hero-name" className="hero__name hero-in" style={{ "--i": 1 } as React.CSSProperties}>
            {profile.name}
          </h1>
          <p className="hero__headline hero-in" style={{ "--i": 2 } as React.CSSProperties}>
            {profile.hero.headline}
          </p>
          <p className="hero__lead hero-in" style={{ "--i": 3 } as React.CSSProperties}>
            {profile.hero.lead}
          </p>
          <div className="hero__actions hero-in" style={{ "--i": 4 } as React.CSSProperties}>
            <a className="button button--solid" href="#work">
              {profile.hero.primaryAction}
              <ArrowRight />
            </a>
            <a className="button button--ghost" href="#publications">
              {profile.hero.secondaryAction}
            </a>
            <a
              className="text-link hero__gh"
              href={`${import.meta.env.BASE_URL}${profile.cvFile}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {profile.hero.cvAction}
              <ArrowUpRight />
            </a>
            <a
              className="text-link hero__gh"
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
              <ArrowUpRight />
            </a>
          </div>
        </div>

        <figure className="plate hero-in" style={{ "--i": 6 } as React.CSSProperties}>
          <figcaption className="plate__caption">
            <span className="plate__title">{profile.hero.plateTitle}</span>
            {profile.hero.plateCaption}
          </figcaption>
          {/* Sits on the title line; in the DOM after the caption so the caption is read first. */}
          <div className="plate__views" role="group" aria-label={plateCopy.views}>
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                className="plate__view"
                aria-pressed={embedding === v.id}
                onClick={() => setEmbedding(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
          {/* Controls come before the legend so that on phones, where the figure sits above the copy,
              they stay within a short scroll of the cells they change. */}
          <div className="plate__color" role="group" aria-labelledby="plate-color-label">
            <span id="plate-color-label" className="plate__color-label">
              {plateCopy.color}
            </span>
            <button
              type="button"
              className="plate__chip"
              aria-pressed={colorBy === "states"}
              onClick={() => setColorBy("states")}
            >
              {plateCopy.states}
            </button>
            {markerGenes.map((g) => (
              <button
                key={g.id}
                type="button"
                className="plate__chip plate__chip--gene"
                aria-pressed={colorBy === g.id}
                onClick={() => setColorBy(g.id)}
              >
                {g.id}
              </button>
            ))}
          </div>
          <ul className="legend" aria-label="Cell state legend">
            {cellStates.map((state) => (
              <li key={state.id}>
                <button
                  type="button"
                  className="legend__item"
                  aria-pressed={pinned === state.id}
                  data-active={active === state.id ? "true" : "false"}
                  data-focus={state.id === FOCUS_STATE ? "true" : "false"}
                  onMouseEnter={() => setLegendHover(state.id)}
                  onMouseLeave={() => setLegendHover(null)}
                  onFocus={() => setLegendHover(state.id)}
                  onBlur={() => setLegendHover(null)}
                  onClick={() => setPinned((p) => (p === state.id ? null : state.id))}
                >
                  <span className="legend__dot" aria-hidden="true" />
                  {state.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="plate__status">
            <span ref={readoutRef} className="plate__readout num" data-on="false" aria-hidden="true" />
            <span ref={lassoRef} className="plate__lasso" data-on="false" aria-live="polite" />
            {gene ? (
              <span key={gene.id} className="plate__gene">
                {gene.note}
              </span>
            ) : (
              <>
                <span className="plate__hint plate__hint--fine">{profile.hero.plateHint}</span>
                <span className="plate__hint plate__hint--coarse">{profile.hero.plateHintTouch}</span>
              </>
            )}
          </p>
        </figure>
      </div>
    </section>
  );
};
