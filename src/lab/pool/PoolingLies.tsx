import React, { useMemo, useState } from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import type { Localized } from "../../data/profile";
import { useWidth } from "../../lib/useWidth";
import { poolCopy as C } from "./copy";
import * as S from "./sim";

const freshSeed = () => 1 + Math.floor(Math.random() * 2147483000);
/** The first view is a typical draw (pooled near 0.70, within-cohort near 0.50); Resample draws at random. */
const FIRST_SEED = 11;
const MINUS = "−";
const signed = (v: number) => (v > 0 ? `+${v.toFixed(1)}` : v < 0 ? `${MINUS}${Math.abs(v).toFixed(1)}` : "0");
const aucText = (v: number | null, na: string) => (v === null ? na : v.toFixed(2));

type Key = keyof S.Params;
interface Ctl {
  key: Key;
  label: Localized;
  min: number;
  max: number;
  step: number;
  show: (v: number) => string;
}

/* ---------- Figure geometry ---------- */

interface Geo {
  W: number;
  H: number;
  strip: { x: number; y: number; w: number; h: number };
  roc: { x: number; y: number; s: number };
}

function geometry(W: number): Geo {
  if (W >= 560) {
    const s = Math.min(270, Math.floor(W * 0.38));
    const roc = { x: W - s - 6, y: 34, s };
    const strip = { x: 44, y: 34, w: roc.x - 62 - 44, h: s };
    return { W, H: 34 + s + 48, strip, roc };
  }
  const strip = { x: 40, y: 34, w: W - 44, h: 210 };
  const s = Math.min(W - 52, 300);
  const roc = { x: 44, y: strip.y + strip.h + 78, s };
  return { W, H: roc.y + s + 46, strip, roc };
}

const COLS = [0.13, 0.37, 0.63, 0.87];
const YMAX = 4;

const PoolingLies: React.FC = () => {
  const { t } = useLanguage();
  const [seed, setSeed] = useState(FIRST_SEED);
  const [p, setP] = useState<S.Params>(S.DEFAULTS);
  const draws = useMemo(() => S.makeDraws(seed), [seed]);
  const pts = useMemo(() => S.realize(draws, p), [draws, p]);
  const r = useMemo(() => S.readout(pts), [pts]);
  const curves = useMemo(() => {
    const all = [...Array(pts.score.length).keys()];
    return {
      pooled: S.rocPoints(pts.score, pts.resp, all),
      a: S.rocPoints(pts.score, pts.resp, S.cohortIndex(pts, 0)),
      b: S.rocPoints(pts.score, pts.resp, S.cohortIndex(pts, 1)),
    };
  }, [pts]);
  const [figRef, W] = useWidth<HTMLDivElement>(640);
  const g = geometry(W);
  const na = t(C.undefinedAuc);

  const ctls: Ctl[] = [
    { key: "rateA", label: C.rateA, min: 0.05, max: 0.95, step: 0.05, show: (v) => `${Math.round(v * 100)}%` },
    { key: "rateB", label: C.rateB, min: 0.05, max: 0.95, step: 0.05, show: (v) => `${Math.round(v * 100)}%` },
    { key: "shift", label: C.shift, min: -2.5, max: 2.5, step: 0.1, show: (v) => `${signed(v)} ${t(C.sdUnit)}` },
    { key: "signal", label: C.signal, min: 0, max: 2, step: 0.1, show: (v) => `${v.toFixed(1)} ${t(C.sdUnit)}` },
  ];

  /* strip plot */
  const sx = (col: number, jitter: number) => g.strip.x + g.strip.w * COLS[col] + (jitter - 0.5) * g.strip.w * 0.15;
  const sy = (v: number) => {
    const c = Math.max(-YMAX, Math.min(YMAX, v));
    return g.strip.y + ((YMAX - c) / (2 * YMAX)) * g.strip.h;
  };
  const colOf = (i: number) => pts.cohort[i] * 2 + pts.resp[i];
  const means = [0, 1, 2, 3].map((col) => {
    let sum = 0;
    let n = 0;
    for (let i = 0; i < pts.score.length; i++) {
      if (colOf(i) === col) {
        sum += pts.score[i];
        n++;
      }
    }
    return n ? sum / n : null;
  });

  /* ROC */
  const rx = (v: number) => g.roc.x + v * g.roc.s;
  const ry = (v: number) => g.roc.y + (1 - v) * g.roc.s;
  const path = (list: [number, number][]) =>
    list.map(([x, y], i) => `${i ? "L" : "M"}${rx(x).toFixed(1)} ${ry(y).toFixed(1)}`).join("");

  const gapText = r.pooled !== null && r.stratified !== null ? C.gap(r.pooled, r.stratified) : null;

  return (
    <div className="lab-plate" data-plate="pool">
      <div className="lab-plate__col lab-plate__col--text">
        <div className="lab-plate__intro">
          <p className="lab-plate__kicker">{t(C.kicker)}</p>
          <h3 id="plate-pool-title" className="lab-plate__title">
            {t(C.title)}
          </h3>
          <p className="lab-plate__lede">{t(C.lede)}</p>
        </div>

        <div className="lab-plate__controls">
          <p className="lab-plate__label">{t(C.controlsLabel)}</p>
          <div className="pool-ctls">
            {ctls.map((c) => {
              const v = p[c.key];
              const id = `pool-${c.key}`;
              return (
                <div key={c.key} className="pool-ctl">
                  <div className="pool-ctl__top">
                    <label htmlFor={id}>{t(c.label)}</label>
                    <output htmlFor={id} className="pool-ctl__value num">
                      {c.show(v)}
                    </output>
                  </div>
                  <input
                    id={id}
                    type="range"
                    className="pool-range"
                    min={c.min}
                    max={c.max}
                    step={c.step}
                    value={v}
                    aria-valuetext={c.show(v)}
                    style={{ "--p": `${((v - c.min) / (c.max - c.min)) * 100}%` } as React.CSSProperties}
                    onChange={(e) => {
                      const next = Number(e.currentTarget.value);
                      setP((old) => ({ ...old, [c.key]: next }));
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div className="verdict__after">
            <button type="button" className="chip chip--solid" onClick={() => setSeed(freshSeed())}>
              {t(C.resample)}
            </button>
            <button type="button" className="chip" onClick={() => setP(S.DEFAULTS)}>
              {t(C.reset)}
            </button>
          </div>
        </div>

        <div className="lab-plate__decide">
          <details className="howto">
            <summary>{t(C.howTitle)}</summary>
            <p>{t(C.howBody)}</p>
          </details>
          <p className="lab-plate__note">{t(C.note)}</p>
        </div>
      </div>

      <div className="lab-plate__col lab-plate__col--bench">
        <div ref={figRef} className="bench__stage pool-stage">
          <svg
            className="pool-fig"
            viewBox={`0 0 ${g.W} ${g.H}`}
            width={g.W}
            height={g.H}
            role="img"
            aria-label={t(C.figLabel(aucText(r.pooled, na), aucText(r.withinA, na), aucText(r.withinB, na)))}
          >
            {/* Strip plot */}
            <g>
              {[-2, 0, 2].map((v) => (
                <g key={v}>
                  <line x1={g.strip.x} x2={g.strip.x + g.strip.w} y1={sy(v)} y2={sy(v)} className={v === 0 ? "pool-fig__zero" : "pool-fig__grid"} />
                  <text x={g.strip.x - 8} y={sy(v)} className="pool-fig__tick" textAnchor="end" dominantBaseline="middle">
                    {v === 0 ? "0" : v > 0 ? `${v}` : `${MINUS}${Math.abs(v)}`}
                  </text>
                </g>
              ))}
              <text
                className="pool-fig__axis"
                textAnchor="middle"
                transform={`translate(${g.strip.x - 30} ${g.strip.y + g.strip.h / 2}) rotate(-90)`}
              >
                {t(C.scoreAxis)}
              </text>
              {[0, 1].map((c) => (
                <text
                  key={c}
                  x={g.strip.x + g.strip.w * ((COLS[c * 2] + COLS[c * 2 + 1]) / 2)}
                  y={g.strip.y - 14}
                  className="pool-fig__head"
                  textAnchor="middle"
                >
                  {t(c === 0 ? C.stripA : C.stripB)}
                </text>
              ))}
              {COLS.map((cx, col) => (
                <text
                  key={col}
                  x={g.strip.x + g.strip.w * cx}
                  y={g.strip.y + g.strip.h + 20}
                  className="pool-fig__tick"
                  textAnchor="middle"
                >
                  {t(col % 2 ? C.resp : C.noResp)}
                </text>
              ))}
              {Array.from({ length: pts.score.length }, (_, i) => (
                <circle
                  key={i}
                  r={3.1}
                  className={pts.resp[i] ? "pool-dot pool-dot--resp" : "pool-dot"}
                  style={{ transform: `translate(${sx(colOf(i), pts.jitter[i]).toFixed(1)}px, ${sy(pts.score[i]).toFixed(1)}px)` }}
                />
              ))}
              {means.map((m, col) =>
                m === null ? null : (
                  <line
                    key={col}
                    x1={g.strip.x + g.strip.w * (COLS[col] - 0.09)}
                    x2={g.strip.x + g.strip.w * (COLS[col] + 0.09)}
                    y1={sy(m)}
                    y2={sy(m)}
                    className={col % 2 ? "pool-fig__mean pool-fig__mean--resp" : "pool-fig__mean"}
                  />
                )
              )}
            </g>

            {/* ROC */}
            <g>
              <rect x={g.roc.x} y={g.roc.y} width={g.roc.s} height={g.roc.s} className="pool-fig__frame" />
              <line x1={rx(0)} y1={ry(0)} x2={rx(1)} y2={ry(1)} className="pool-fig__diag" />
              {[0, 0.5, 1].map((v) => (
                <g key={v}>
                  <text x={rx(v)} y={g.roc.y + g.roc.s + 16} className="pool-fig__tick" textAnchor="middle">
                    {v}
                  </text>
                  <text x={g.roc.x - 8} y={ry(v)} className="pool-fig__tick" textAnchor="end" dominantBaseline="middle">
                    {v}
                  </text>
                </g>
              ))}
              <text x={g.roc.x + g.roc.s / 2} y={g.roc.y + g.roc.s + 36} className="pool-fig__axis" textAnchor="middle">
                {t(C.fpr)}
              </text>
              <text
                className="pool-fig__axis"
                textAnchor="middle"
                transform={`translate(${g.roc.x - 32} ${g.roc.y + g.roc.s / 2}) rotate(-90)`}
              >
                {t(C.tpr)}
              </text>
              <path d={path(curves.a)} className="pool-fig__curve pool-fig__curve--a" />
              <path d={path(curves.b)} className="pool-fig__curve pool-fig__curve--b" />
              <path d={path(curves.pooled)} className="pool-fig__curve pool-fig__curve--pooled" />
            </g>
          </svg>
        </div>

        <div className="bench__results">
          <dl className="pool-readout">
            <div className="pool-readout__item pool-readout__item--pooled">
              <dt>
                <span className="pool-key pool-key--pooled" aria-hidden="true" />
                {t(C.pooled)}
              </dt>
              <dd className="num">{aucText(r.pooled, na)}</dd>
            </div>
            <div className="pool-readout__item">
              <dt>
                <span className="pool-key pool-key--a" aria-hidden="true" />
                {t(C.withinA)}
              </dt>
              <dd className="num">{aucText(r.withinA, na)}</dd>
            </div>
            <div className="pool-readout__item">
              <dt>
                <span className="pool-key pool-key--b" aria-hidden="true" />
                {t(C.withinB)}
              </dt>
              <dd className="num">{aucText(r.withinB, na)}</dd>
            </div>
            <div className="pool-readout__item">
              <dt>{t(C.stratified)}</dt>
              <dd className="num">{aucText(r.stratified, na)}</dd>
            </div>
          </dl>
          <p className="pool-gap" aria-live="polite">
            {gapText ? t(gapText) : ""}
          </p>
          <ul className="gate-legend pool-legend">
            <li className="gate-legend__key" style={{ "--c": "rgb(228,100,72)" } as React.CSSProperties}>
              {t(C.keyResp)}
            </li>
            <li className="gate-legend__key" style={{ "--c": "rgb(236,228,214)" } as React.CSSProperties}>
              {t(C.keyNon)}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PoolingLies;
