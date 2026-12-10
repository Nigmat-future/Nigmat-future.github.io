import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import { gateCopy as G } from "./copy";
import * as S from "./sim";
import {
  GROUP_RGB,
  densityLevels,
  drawEmpty,
  drawExpert,
  drawFrame,
  drawGate,
  layoutFor,
  nearVertex,
  renderPoints,
  toData,
  toScreen,
  type Layout,
} from "./render";

type Gate = { pts: S.Pt[]; closed: boolean };
type K = 0 | 1;

const EMPTY: Gate = { pts: [], closed: false };
const freshSeed = () => 1 + Math.floor(Math.random() * 2147483000);
const media = (q: string) => typeof window !== "undefined" && window.matchMedia(q).matches;
const fmt = (n: number) => n.toLocaleString("en-US");
const pct1 = (v: number) => (v * 100).toFixed(1);

const LEGEND: ["abn" | "normal" | "nk" | "bLin" | "other", number][] = [
  ["abn", 0],
  ["normal", 1],
  ["nk", 2],
  ["bLin", 3],
  ["other", 4],
];

const GatePlasma: React.FC = () => {
  const { lang, t } = useLanguage();
  const [seed, setSeed] = useState(freshSeed);
  const sample = useMemo(() => S.makeSample(seed), [seed]);
  const [gate1, setGate1] = useState<Gate>(EMPTY);
  const [gate2, setGate2] = useState<Gate>(EMPTY);
  const [active, setActive] = useState<K>(0);
  const [scored, setScored] = useState(false);
  const [truth, setTruth] = useState(false);

  const m1 = useMemo(() => (gate1.closed ? S.gateMask(sample.cd38, sample.cd138, gate1.pts) : null), [sample, gate1]);
  const m2 = useMemo(
    () => (m1 && gate2.closed ? S.gateMask(sample.cd19, sample.cd56, gate2.pts, m1) : null),
    [sample, m1, gate2]
  );
  const n1 = m1 ? S.countMask(m1) : null;
  const n2 = m2 ? S.countMask(m2) : null;
  const expertScore = useMemo(() => S.scoreGates(sample, S.EXPERT_1, S.EXPERT_2), [sample]);
  const userScore = useMemo(() => (m1 && m2 ? S.scoreMasks(sample, m1, m2) : null), [sample, m1, m2]);
  const hints = userScore ? S.hintsFor(userScore) : [];

  // Events shown in each plot, with their local density.
  const all = useMemo(() => {
    const a = new Int32Array(sample.n);
    for (let i = 0; i < sample.n; i++) a[i] = i;
    return a;
  }, [sample]);
  const lv1 = useMemo(() => densityLevels(sample.cd38, sample.cd138, all), [sample, all]);
  const ev2 = useMemo(() => {
    if (!m1) return null;
    const list: number[] = [];
    for (let i = 0; i < m1.length; i++) if (m1[i]) list.push(i);
    return Int32Array.from(list);
  }, [m1]);
  const lv2 = useMemo(() => (ev2 ? densityLevels(sample.cd19, sample.cd56, ev2) : null), [sample, ev2]);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layers = useRef<[HTMLCanvasElement | null, HTMLCanvasElement | null]>([null, null]);
  const layoutRef = useRef<Layout | null>(null);
  const sizeRef = useRef({ w: 1, h: 1, dpr: 1 });
  const hoverRef = useRef<{ k: K; pt: S.Pt; nearFirst: boolean } | null>(null);
  const dragRef = useRef<{ k: K; idx: number; pts: S.Pt[] } | null>(null);
  const fadeRef = useRef(1);
  const fadeRaf = useRef(0);
  const drawRaf = useRef(0);
  const hadEv2 = useRef(false);
  const reduced = useRef(media("(prefers-reduced-motion: reduce)"));
  const fine = useRef(media("(pointer: fine)"));
  const step1Ref = useRef<HTMLButtonElement>(null);
  const truthRef = useRef<HTMLButtonElement>(null);
  const focusAfter = useRef<"truth" | "step1" | null>(null);

  // The canvas draws outside React's render, so it reads the latest state from here.
  const st = useRef({ gate1, gate2, active, truth, m1, n1, n2, n: sample.n, labels: { head1: "", head2: "", empty: "", g1: "", g2: "" } });
  st.current = {
    gate1,
    gate2,
    active,
    truth,
    m1,
    n1,
    n2,
    n: sample.n,
    labels: {
      head1: t(G.plot1Head),
      head2: t(G.plot2Head),
      empty: t(G.plot2Empty),
      g1: t(G.gate1Name),
      g2: t(G.gate2Name),
    },
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const L = layoutRef.current;
    if (!canvas || !L) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { w, h, dpr } = sizeRef.current;
    const c = st.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (const k of [0, 1] as const) {
      const b = L.boxes[k];
      if (!b) continue;
      const locked = k === 1 && !c.m1;
      const gate = k === 0 ? c.gate1 : c.gate2;
      drawFrame(ctx, b, {
        xLabel: k === 0 ? "CD38" : "CD19",
        yLabel: k === 0 ? "CD138" : "CD56",
        head: k === 0 ? c.labels.head1 : c.labels.head2,
        count: k === 0 ? fmt(c.n) : c.n1 !== null ? fmt(c.n1) : "",
        active: c.active === k,
        locked,
      });
      if (locked) {
        drawEmpty(ctx, b, c.labels.empty);
      } else {
        const layer = layers.current[k];
        if (layer && layer.width > 0) {
          ctx.globalAlpha = k === 1 ? fadeRef.current : 1;
          ctx.drawImage(layer, b.x, b.y, b.s, b.s);
          ctx.globalAlpha = 1;
        }
        if (c.truth) drawExpert(ctx, b, k === 0 ? S.EXPERT_1 : S.EXPERT_2);
      }
      const drag = dragRef.current?.k === k ? dragRef.current : null;
      const hover = hoverRef.current?.k === k ? hoverRef.current : null;
      const share = k === 0 ? (c.n1 !== null ? c.n1 / c.n : null) : c.n2 !== null && c.n1 ? c.n2 / c.n1 : null;
      drawGate(ctx, b, {
        pts: drag ? drag.pts : gate.pts,
        closed: gate.closed,
        hover: hover && !gate.closed ? hover.pt : null,
        nearFirst: !!hover?.nearFirst,
        handles: fine.current && c.active === k,
        label: share !== null && !drag ? (k === 0 ? c.labels.g1 : c.labels.g2) : null,
        value: share !== null ? `${pct1(share)}%` : null,
      });
    }
  }, []);

  const requestDraw = useCallback(() => {
    if (drawRaf.current) return;
    drawRaf.current = requestAnimationFrame(() => {
      drawRaf.current = 0;
      draw();
    });
  }, [draw]);

  const rebuild = useCallback(() => {
    const L = layoutRef.current;
    if (!L) return;
    const box = L.boxes[0] ?? L.boxes[1];
    if (!box) return;
    const { dpr } = sizeRef.current;
    if (!layers.current[0]) layers.current[0] = document.createElement("canvas");
    if (!layers.current[1]) layers.current[1] = document.createElement("canvas");
    const pops = truth ? sample.pop : null;
    renderPoints(layers.current[0], box.s, dpr, sample.cd38, sample.cd138, all, lv1, truth ? null : m1, pops);
    if (ev2 && lv2) renderPoints(layers.current[1], box.s, dpr, sample.cd19, sample.cd56, ev2, lv2, truth ? null : m2, pops);
  }, [sample, all, lv1, ev2, lv2, m1, m2, truth]);
  const rebuildRef = useRef(rebuild);
  rebuildRef.current = rebuild;

  // Size: the layout decides the stage height, the canvas follows.
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const apply = () => {
      const W = Math.max(200, stage.clientWidth);
      const L = layoutFor(W, st.current.active);
      layoutRef.current = L;
      if (Math.abs(stage.getBoundingClientRect().height - L.height) > 0.5) stage.style.height = `${L.height}px`;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { w: W, h: L.height, dpr };
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(L.height * dpr);
      rebuildRef.current();
      draw();
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(stage);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(drawRaf.current);
      cancelAnimationFrame(fadeRaf.current);
      drawRaf.current = 0;
    };
  }, [draw]);

  // On a narrow stage only the active plot shows.
  useEffect(() => {
    const L = layoutRef.current;
    if (!L || L.wide) return;
    layoutRef.current = layoutFor(sizeRef.current.w, active);
    draw();
  }, [active, draw]);

  // Data changed: repaint the point layers; the second plot fades in when its cells first arrive.
  useEffect(() => {
    rebuild();
    const arriving = !!ev2 && !hadEv2.current;
    hadEv2.current = !!ev2;
    cancelAnimationFrame(fadeRaf.current);
    if (arriving && !reduced.current) {
      const t0 = performance.now();
      fadeRef.current = 0;
      const tick = (now: number) => {
        fadeRef.current = Math.min(1, (now - t0) / 380);
        draw();
        if (fadeRef.current < 1) fadeRaf.current = requestAnimationFrame(tick);
      };
      fadeRaf.current = requestAnimationFrame(tick);
    } else {
      fadeRef.current = 1;
      draw();
    }
  }, [rebuild, ev2, draw]);

  useEffect(() => {
    draw();
  }, [gate1, gate2, active, lang, draw]);

  // Buttons that unmount hand focus to the next control.
  useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    (target === "truth" ? truthRef : step1Ref).current?.focus();
  }, [scored, seed]);

  /* ---------- Gate actions ---------- */

  const gateOf = (k: K) => (k === 0 ? st.current.gate1 : st.current.gate2);
  const setGateK = (k: K, g: Gate) => (k === 0 ? setGate1(g) : setGate2(g));

  const closeGate = (k: K) => {
    const g = gateOf(k);
    if (g.closed || g.pts.length < 3) return;
    setGateK(k, { pts: g.pts, closed: true });
    hoverRef.current = null;
    if (k === 0 && !st.current.gate2.closed) setActive(1);
  };
  const undo = () => {
    const g = gateOf(active);
    if (g.closed || !g.pts.length) return;
    setGateK(active, { pts: g.pts.slice(0, -1), closed: false });
  };
  const clear = () => {
    if (!gateOf(active).pts.length) return;
    setGateK(active, EMPTY);
  };
  const applyExpert = () => {
    if (active === 1 && !m1) return;
    setGateK(active, { pts: (active === 0 ? S.EXPERT_1 : S.EXPERT_2).map((p) => [p[0], p[1]] as S.Pt), closed: true });
    if (active === 0 && !gate2.closed) setActive(1);
  };
  const activate = (k: K) => {
    if (k === 1 && !m1) return;
    setActive(k);
  };
  const score = () => {
    if (!userScore) return;
    focusAfter.current = "truth";
    setScored(true);
  };
  const newSample = () => {
    focusAfter.current = "step1";
    setSeed(freshSeed());
    setGate1(EMPTY);
    setGate2(EMPTY);
    setActive(0);
    setScored(false);
    setTruth(false);
  };

  /* ---------- Pointer ---------- */

  const local = (e: React.PointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };
  const hitPlot = (x: number, y: number): K | null => {
    const L = layoutRef.current;
    if (!L) return null;
    for (const k of [0, 1] as const) {
      const b = L.boxes[k];
      if (b && x >= b.x - 8 && x <= b.x + b.s + 8 && y >= b.y - 8 && y <= b.y + b.s + 8) return k;
    }
    return null;
  };
  const setCursor = (c: string) => {
    const cv = canvasRef.current;
    if (cv && cv.style.cursor !== c) cv.style.cursor = c;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const [x, y] = local(e);
    const k = hitPlot(x, y);
    if (k === null || (k === 1 && !st.current.m1)) return;
    const b = layoutRef.current!.boxes[k]!;
    if (k !== st.current.active) setActive(k);
    const g = gateOf(k);
    const touch = e.pointerType === "touch";
    if (!g.closed) {
      if (g.pts.length >= 3) {
        const [fx, fy] = toScreen(b, g.pts[0]);
        if (Math.hypot(fx - x, fy - y) <= (touch ? 22 : 11)) {
          closeGate(k);
          return;
        }
      }
      setGateK(k, { pts: [...g.pts, toData(b, x, y)], closed: false });
      return;
    }
    // Closed gates can be reshaped by dragging a corner, with a mouse or pen only (touch keeps scrolling the page).
    if (!touch && k === st.current.active) {
      const idx = nearVertex(b, g.pts, x, y, 9);
      if (idx >= 0) {
        dragRef.current = { k, idx, pts: g.pts.slice() };
        e.currentTarget.setPointerCapture(e.pointerId);
        e.preventDefault();
        setCursor("grabbing");
        requestDraw();
      }
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const L = layoutRef.current;
    if (!L) return;
    const [x, y] = local(e);
    const drag = dragRef.current;
    if (drag) {
      drag.pts[drag.idx] = toData(L.boxes[drag.k]!, x, y);
      requestDraw();
      return;
    }
    if (e.pointerType === "touch") return;
    const k = hitPlot(x, y);
    if (k === null || (k === 1 && !st.current.m1)) {
      setCursor("default");
      if (hoverRef.current) {
        hoverRef.current = null;
        requestDraw();
      }
      return;
    }
    const b = L.boxes[k]!;
    const g = gateOf(k);
    if (!g.closed) {
      let nearFirst = false;
      if (g.pts.length >= 3) {
        const [fx, fy] = toScreen(b, g.pts[0]);
        nearFirst = Math.hypot(fx - x, fy - y) <= 11;
      }
      hoverRef.current = { k, pt: toData(b, x, y), nearFirst };
      setCursor(nearFirst ? "pointer" : "crosshair");
    } else {
      hoverRef.current = null;
      if (k !== st.current.active) setCursor("pointer");
      else setCursor(nearVertex(b, g.pts, x, y, 9) >= 0 ? "grab" : "default");
    }
    requestDraw();
  };

  const endDrag = (commit: boolean) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    setCursor("grab");
    if (commit) setGateK(drag.k, { pts: drag.pts, closed: true });
    requestDraw();
  };

  const onPointerLeave = () => {
    if (dragRef.current) return;
    if (hoverRef.current) {
      hoverRef.current = null;
      requestDraw();
    }
  };

  /* ---------- Markup ---------- */

  const g = active === 0 ? gate1 : gate2;
  const canUndo = !g.closed && g.pts.length > 0;
  const canClose = !g.closed && g.pts.length >= 3;
  const canClear = g.pts.length > 0;
  const canExpert = active === 0 || !!m1;
  const status = G.status(n1, n1 !== null ? n1 / sample.n : 0, n2, n2 !== null && n1 ? n2 / n1 : 0);

  const steps: { k: K; title: typeof G.step1; body: typeof G.step1Body; gate: Gate; share: number | null }[] = [
    { k: 0, title: G.step1, body: G.step1Body, gate: gate1, share: n1 !== null ? n1 / sample.n : null },
    { k: 1, title: G.step2, body: m1 ? G.step2Body : G.step2Locked, gate: gate2, share: n2 !== null && n1 ? n2 / n1 : null },
  ];

  return (
    <div className="lab-plate" data-plate="gate">
      <div className="lab-plate__col lab-plate__col--text">
        <div className="lab-plate__intro">
          <p className="lab-plate__kicker">{t(G.kicker)}</p>
          <h3 id="plate-gate-title" className="lab-plate__title">
            {t(G.title)}
          </h3>
          <p className="lab-plate__lede">{t(G.lede)}</p>
        </div>

        <div className="lab-plate__controls">
          <p className="lab-plate__label" id="gate-steps-label">
            {t(G.stepsLabel)}
          </p>
          <ol className="gate-steps" aria-labelledby="gate-steps-label">
            {steps.map((s) => (
              <li key={s.k} className="gate-step">
                <button
                  type="button"
                  ref={s.k === 0 ? step1Ref : undefined}
                  className="gate-step__head"
                  aria-pressed={active === s.k}
                  aria-disabled={s.k === 1 && !m1}
                  onClick={() => activate(s.k)}
                >
                  <span className="gate-step__n num">{`0${s.k + 1}`}</span>
                  <span className="gate-step__title">{t(s.title)}</span>
                  <span className="gate-step__state num">
                    {s.gate.closed && s.share !== null ? t(G.stateClosed(s.share)) : t(G.stateOpen(s.gate.pts.length))}
                  </span>
                </button>
                {active === s.k && <p className="gate-step__body">{t(s.body)}</p>}
              </li>
            ))}
          </ol>
          <div className="gate-tools" role="group" aria-label={t(G.toolsLabel)}>
            <button type="button" className="chip chip--sm" onClick={undo} aria-disabled={!canUndo}>
              {t(G.undo)}
            </button>
            <button type="button" className="chip chip--sm" onClick={() => closeGate(active)} aria-disabled={!canClose}>
              {t(G.close)}
            </button>
            <button type="button" className="chip chip--sm" onClick={clear} aria-disabled={!canClear}>
              {t(G.clear)}
            </button>
            <button type="button" className="chip chip--sm" onClick={applyExpert} aria-disabled={!canExpert}>
              {t(G.expert)}
            </button>
          </div>
        </div>

        <div className="lab-plate__decide">
          <details className="howto">
            <summary>{t(G.howTitle)}</summary>
            <p>{t(G.howBody)}</p>
          </details>
          <p className="lab-plate__note">{t(G.note)}</p>
        </div>
      </div>

      <div className="lab-plate__col lab-plate__col--bench">
        <div ref={stageRef} className="bench__stage gate-stage">
          <canvas
            ref={canvasRef}
            className="bench__canvas gate-canvas"
            role="img"
            aria-label={t(G.canvasLabel)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={() => endDrag(true)}
            onPointerCancel={() => endDrag(false)}
            onPointerLeave={onPointerLeave}
          />
        </div>
        <div className="bench__results">
          <p className="gate-status num" aria-live="polite">
            {t(status)}
          </p>
          <ul className="gate-legend" aria-label={t(G.legendLabel)}>
            {truth ? (
              <>
                {LEGEND.map(([key, gi]) => (
                  <li
                    key={key}
                    className="gate-legend__key"
                    style={{ "--c": `rgb(${GROUP_RGB[gi].join(",")})` } as React.CSSProperties}
                  >
                    {t(G.legend[key])}
                  </li>
                ))}
                <li className="gate-legend__key gate-legend__key--expert">{t(G.legend.expert)}</li>
              </>
            ) : (
              <>
                <li className="gate-legend__key gate-legend__key--density">{t(G.legend.density)}</li>
                <li className="gate-legend__key" style={{ "--c": "rgb(228,100,72)" } as React.CSSProperties}>
                  {t(G.legend.inside)}
                </li>
              </>
            )}
          </ul>
          <div className="gate-score" aria-live="polite">
            {scored ? (
              <>
                <p className="lab-plate__label">{t(G.scoreLabel)}</p>
                <dl className="gate-score__rows">
                  <div className="gate-score__row">
                    <dt>{t(G.yours)}</dt>
                    <dd className="num">
                      {userScore ? t(G.scoreLine(userScore.count, userScore.purity, userScore.recovery)) : t(G.scoreNone)}
                    </dd>
                  </div>
                  <div className="gate-score__row">
                    <dt>{t(G.experts)}</dt>
                    <dd className="num">{t(G.scoreLine(expertScore.count, expertScore.purity, expertScore.recovery))}</dd>
                  </div>
                </dl>
                {userScore && (
                  <ul className="gate-score__hints">
                    {hints.map((h) => (
                      <li key={h}>{t(G.hint[h])}</li>
                    ))}
                  </ul>
                )}
                <div className="verdict__after">
                  <button type="button" ref={truthRef} className="chip" aria-pressed={truth} onClick={() => setTruth((v) => !v)}>
                    {t(G.truth)}
                  </button>
                  <button type="button" className="chip chip--solid" onClick={newSample}>
                    {t(G.newSample)}
                  </button>
                </div>
              </>
            ) : (
              <div className="verdict__after">
                <button type="button" className="chip chip--solid" onClick={score} aria-disabled={!userScore}>
                  {t(G.scoreBtn)}
                </button>
                {!userScore && <span className="verdict__score">{t(G.scoreNone)}</span>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GatePlasma;
