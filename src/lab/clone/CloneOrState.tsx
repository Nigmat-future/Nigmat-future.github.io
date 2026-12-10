import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import { cloneCopy as C } from "./copy";
import type { Localized } from "../../data/profile";
import { mixSeed, mulberry32 } from "../../lib/random";
import { useWidth } from "../../lib/useWidth";
import * as S from "./sim";
import { ageGhosts, drawBench, lineageCss, type BenchView } from "./render";

type Note = { id: number; text: Localized };
type Readout =
  | { kind: "share"; pre: number[]; post: number[] | null }
  | { kind: "enrich"; a: number[]; b: number[] }
  | { kind: "strip"; counts: number[]; fano: number };

interface Job {
  dishes: S.Dish[];
  drug: boolean;
  ticks: number;
  done: number;
  tickMs: number;
  acc: number;
  resolve: () => void;
}

const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const freshSeed = () => 1 + Math.floor(Math.random() * 2147483000);
const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));


function dishesOf(view: BenchView | null): S.Dish[] {
  if (!view) return [];
  if (view.kind === "dish") return [view.dish];
  if (view.kind === "split") return [view.a, view.b];
  return view.dishes;
}

/* ---------- Readout charts (decorative; the notebook carries the numbers) ---------- */

const ShareBars: React.FC<{ pre: number[]; post: number[] | null; W: number; t: (v: Localized) => string }> = ({
  pre,
  post,
  W,
  t,
}) => {
  const tp = pre.reduce((a, b) => a + b, 0) || 1;
  const ts = post ? post.reduce((a, b) => a + b, 0) || 1 : 1;
  const sp = pre.map((v) => v / tp);
  const ss = post ? post.map((v) => v / ts) : null;
  const max = Math.max(0.2, ...sp, ...(ss ?? []));
  const H = 70;
  const gw = W / pre.length;
  return (
    <figure className="readout-fig">
      <svg viewBox={`0 0 ${W} ${H + 14}`} className="readout-fig__svg" aria-hidden="true">
        <line x1="0" x2={W} y1={H} y2={H} className="readout-fig__base" />
        {sp.map((v, i) => {
          const x = i * gw + gw * 0.16;
          const bw = ss ? gw * 0.3 : gw * 0.6;
          const h = (v / max) * (H - 4);
          return (
            <g key={i}>
              <rect x={x} y={H - h} width={bw} height={h} className="readout-fig__pre" />
              {ss && (
                <rect
                  x={x + bw + gw * 0.06}
                  y={H - (ss[i] / max) * (H - 4)}
                  width={bw}
                  height={(ss[i] / max) * (H - 4)}
                  fill={lineageCss(i)}
                />
              )}
              <circle cx={i * gw + gw / 2} cy={H + 8} r="3.2" fill={lineageCss(i)} />
            </g>
          );
        })}
      </svg>
      <figcaption className="readout-fig__cap">
        {ss ? (
          <>
            <span className="key key--pre">{t(C.barsBefore)}</span>
            <span className="key key--post">{t(C.barsAfter)}</span>
          </>
        ) : (
          <span>{t(C.barsNow)}</span>
        )}
      </figcaption>
    </figure>
  );
};

const EnrichRows: React.FC<{ a: number[]; b: number[]; W: number; t: (v: Localized) => string; labels: [string, string] }> = ({
  a,
  b,
  W,
  t,
  labels,
}) => {
  const rowH = 36;
  const lead = 54;
  const gw = (W - lead) / a.length;
  const clamp = (v: number) => Math.max(-4, Math.min(4, v));
  const row = (vals: number[], y: number, name: string) => {
    const top = S.argmax(vals);
    return (
      <g>
        <text x="0" y={y + 4} className="readout-fig__label">
          {name}
        </text>
        <line x1={lead} x2={W} y1={y} y2={y} className="readout-fig__base" />
        {vals.map((v, i) => {
          const h = (Math.abs(clamp(v)) / 4) * (rowH / 2 - 2);
          const x = lead + i * gw + gw * 0.22;
          return (
            <rect
              key={i}
              x={x}
              y={v >= 0 ? y - h : y}
              width={gw * 0.56}
              height={Math.max(0.8, h)}
              fill={lineageCss(i, v >= 0 ? 1 : 0.35)}
              className={i === top && v > 0.5 ? "readout-fig__top" : undefined}
            />
          );
        })}
      </g>
    );
  };
  return (
    <figure className="readout-fig">
      <svg viewBox={`0 0 ${W} ${rowH * 2 + 6}`} className="readout-fig__svg" aria-hidden="true">
        {row(a, rowH / 2 + 1, labels[0])}
        {row(b, rowH * 1.5 + 4, labels[1])}
      </svg>
      <figcaption className="readout-fig__cap">
        <span>{t(C.enrichTitle)}</span>
      </figcaption>
    </figure>
  );
};

const CultureStrip: React.FC<{ counts: number[]; fano: number; W: number; t: (v: Localized) => string }> = ({
  counts,
  fano,
  W,
  t,
}) => {
  const H = 64;
  const max = Math.max(10, ...counts);
  const stack = new Map<number, number>();
  return (
    <figure className="readout-fig">
      <svg viewBox={`0 0 ${W} ${H + 16}`} className="readout-fig__svg" aria-hidden="true">
        <line x1="8" x2={W - 8} y1={H} y2={H} className="readout-fig__base" />
        {counts.map((c, i) => {
          const bin = Math.round((c / max) * 60);
          const k = stack.get(bin) ?? 0;
          stack.set(bin, k + 1);
          return <circle key={i} cx={8 + (c / max) * (W - 16)} cy={H - 7 - k * 11} r="4.4" fill={lineageCss(i % 12)} />;
        })}
        <text x="8" y={H + 14} className="readout-fig__tick">
          0
        </text>
        <text x={W - 8} y={H + 14} className="readout-fig__tick" textAnchor="end">
          {max}
        </text>
      </svg>
      <figcaption className="readout-fig__cap">
        <span>{t(C.stripTitle)}</span>
        <span className="readout-fig__stat num">
          {t(C.fanoLabel)} = {fano.toFixed(1)}
        </span>
      </figcaption>
    </figure>
  );
};

/* ---------- Plate ---------- */

const CloneOrState: React.FC = () => {
  const { lang, t } = useLanguage();
  const [seed, setSeed] = useState(freshSeed);
  const world = useMemo(() => S.worldFor(seed), [seed]);
  const [viewKind, setViewKind] = useState<BenchView["kind"]>("dish");
  const [busy, setBusy] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [readout, setReadout] = useState<Readout | null>(null);
  const [guess, setGuess] = useState<S.World | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<BenchView | null>(null);
  const baseRef = useRef<S.Dish | null>(null);
  const worldRef = useRef(world);
  const randRef = useRef<() => number>(Math.random);
  const exp = useRef(0);
  const treatCount = useRef(0);
  const holidayFlag = useRef(false);
  const noteId = useRef(0);
  const sizeRef = useRef({ w: 1, h: 1, dpr: 1 });
  const labelsRef = useRef({ a: "A", b: "B" });
  const revealRef = useRef(false);
  const reduced = useRef(prefersReduced());
  const firstStepRef = useRef<HTMLButtonElement>(null);
  const newWorldRef = useRef<HTMLButtonElement>(null);
  const focusAfter = useRef<"newWorld" | "firstStep" | null>(null);
  const [readoutRef, readoutW] = useWidth<HTMLDivElement>();
  const eng = useRef({
    jobs: [] as Job[],
    raf: 0,
    running: false,
    last: 0,
    visible: true,
    wash: 0,
    washTarget: 0,
    flicker: 0,
    flickerAcc: 0,
  });

  worldRef.current = world;
  labelsRef.current = { a: t(C.dishA), b: t(C.dishB) };
  revealRef.current = guess !== null;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const view = viewRef.current;
    if (!canvas || !view) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { w, h, dpr } = sizeRef.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBench(ctx, w, h, view, {
      wash: eng.current.wash,
      reveal: revealRef.current,
      labelA: labelsRef.current.a,
      labelB: labelsRef.current.b,
    });
  }, []);

  const frame = useCallback(
    (now: number) => {
      const e = eng.current;
      const dt = Math.min(64, e.last ? now - e.last : 16);
      e.last = now;
      for (const job of e.jobs) {
        job.acc += dt;
        let steps = 0;
        while (job.acc >= job.tickMs && job.done < job.ticks && steps < 4) {
          for (const d of job.dishes) S.step(d, worldRef.current, job.drug, randRef.current);
          job.done++;
          job.acc -= job.tickMs;
          steps++;
        }
        if (job.done >= job.ticks) job.resolve();
      }
      e.jobs = e.jobs.filter((j) => j.done < j.ticks);
      e.wash += (e.washTarget - e.wash) * Math.min(1, dt / 240);
      const fading = ageGhosts(dishesOf(viewRef.current), dt);
      if (e.flicker > 0) {
        e.flicker -= dt;
        e.flickerAcc += dt;
        while (e.flickerAcc > 150) {
          for (const d of dishesOf(viewRef.current)) S.switchStates(d, worldRef.current, randRef.current);
          e.flickerAcc -= 150;
        }
      }
      draw();
      const more = e.jobs.length > 0 || fading || Math.abs(e.wash - e.washTarget) > 0.01 || e.flicker > 0;
      if (more && e.visible && !document.hidden) {
        e.raf = requestAnimationFrame(frame);
      } else {
        e.running = false;
        if (!more) e.wash = e.washTarget;
      }
    },
    [draw]
  );

  const kick = useCallback(() => {
    const e = eng.current;
    if (e.running || !e.visible) return;
    e.running = true;
    e.last = 0;
    e.raf = requestAnimationFrame(frame);
  }, [frame]);

  const runJob = useCallback(
    (dishes: S.Dish[], drug: boolean, ticks: number, tickMs: number) =>
      new Promise<void>((resolve) => {
        if (reduced.current) {
          for (let i = 0; i < ticks; i++) for (const d of dishes) S.step(d, worldRef.current, drug, randRef.current);
          for (const d of dishes) d.ghosts = [];
          resolve();
          return;
        }
        eng.current.jobs.push({ dishes, drug, ticks, done: 0, tickMs, acc: 0, resolve });
        kick();
      }),
    [kick]
  );

  const setWash = useCallback(
    (v: number) => {
      eng.current.washTarget = v;
      if (reduced.current) eng.current.wash = v;
      else kick();
    },
    [kick]
  );

  const nextRand = () => mulberry32(mixSeed(seed, ++exp.current));
  // One entry per experiment, newest first, so the latest result sits at the top of the notebook.
  const addNote = (...parts: Localized[]) => {
    const text: Localized = { en: parts.map((p) => p.en).join(" "), zh: parts.map((p) => p.zh).join("") };
    setNotes((list) => [{ id: ++noteId.current, text }, ...list].slice(0, 6));
  };

  // A new world: grow the founding dish.
  useEffect(() => {
    const base = S.initialDish(world, seed, true);
    baseRef.current = base;
    const main = base.clone(mixSeed(seed, 77));
    viewRef.current = { kind: "dish", dish: main };
    exp.current = 0;
    treatCount.current = 0;
    holidayFlag.current = false;
    eng.current.flicker = 0;
    eng.current.jobs = [];
    eng.current.wash = 0;
    eng.current.washTarget = 0;
    setViewKind("dish");
    setNotes([]);
    setGuess(null);
    setReadout({ kind: "share", pre: S.lineageCounts(main), post: null });
    revealRef.current = false;
    draw();
  }, [seed, world, draw]);

  // Canvas size follows the stage.
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const resize = () => {
      const r = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { w: Math.max(1, r.width), h: Math.max(1, r.height), dpr };
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      draw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [draw]);

  // Pause off screen and in hidden tabs.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const io = new IntersectionObserver(([entry]) => {
      eng.current.visible = entry.isIntersecting;
      if (entry.isIntersecting) kick();
    });
    io.observe(root);
    const onVis = () => {
      if (!document.hidden) kick();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      cancelAnimationFrame(eng.current.raf);
      eng.current.running = false;
    };
  }, [kick]);

  // The verdict swaps its buttons; move focus to the next control instead of dropping it to <body>.
  useEffect(() => {
    const target = focusAfter.current;
    if (!target) return;
    focusAfter.current = null;
    if (target === "newWorld") newWorldRef.current?.focus();
    else firstStepRef.current?.focus();
  }, [guess, seed]);

  // Labels inside the canvas follow the language.
  useEffect(() => {
    draw();
  }, [lang, guess, draw]);

  const ensureDishView = () => {
    if (viewRef.current?.kind === "dish") return viewRef.current.dish;
    const main = baseRef.current!.clone(mixSeed(seed, 400 + exp.current));
    viewRef.current = { kind: "dish", dish: main };
    treatCount.current = 0;
    holidayFlag.current = false;
    setViewKind("dish");
    return main;
  };

  const treat = async () => {
    if (busy) return;
    const d = ensureDishView();
    setBusy(true);
    randRef.current = nextRand();
    const pre = S.lineageCounts(d);
    const n0 = d.n;
    setWash(1);
    await runJob([d], true, S.TREAT_TICKS, 55);
    setWash(0);
    treatCount.current += 1;
    const post = S.lineageCounts(d);
    const killed = n0 ? Math.max(0, 1 - d.n / n0) : 0;
    const parts = [C.noteTreat(treatCount.current, killed, d.n, holidayFlag.current)];
    if (d.n > 0) {
      const top = S.topIndices(post, 2);
      const after = (post[top[0]] + post[top[1]]) / d.n;
      const before = (pre[top[0]] + pre[top[1]]) / Math.max(1, n0);
      parts.push(C.noteBarcodes(after, before));
    }
    addNote(...parts);
    holidayFlag.current = false;
    setReadout({ kind: "share", pre, post });
    draw();
    setBusy(false);
  };

  const holiday = async () => {
    if (busy) return;
    const d = ensureDishView();
    setBusy(true);
    randRef.current = nextRand();
    await runJob([d], false, S.HOLIDAY_TICKS, 38);
    if (treatCount.current > 0) holidayFlag.current = true;
    addNote(C.noteHoliday(d.n));
    setReadout({ kind: "share", pre: S.lineageCounts(d), post: null });
    draw();
    setBusy(false);
  };

  const split = async () => {
    if (busy || !baseRef.current) return;
    setBusy(true);
    randRef.current = nextRand();
    const [a, b] = S.splitDish(baseRef.current.clone(mixSeed(seed, 500 + exp.current)), randRef.current, mixSeed(seed, 600 + exp.current));
    viewRef.current = { kind: "split", a, b };
    setViewKind("split");
    draw();
    const preA = S.lineageCounts(a);
    const preB = S.lineageCounts(b);
    if (!reduced.current) await wait(450);
    setWash(1);
    await runJob([a, b], true, S.TREAT_TICKS, 55);
    setWash(0);
    if (a.n === 0 || b.n === 0) {
      addNote(C.noteSplitEmpty);
    } else {
      const eA = S.enrichment(preA, S.lineageCounts(a));
      const eB = S.enrichment(preB, S.lineageCounts(b));
      addNote(C.noteSplit(S.argmax(eA) === S.argmax(eB), S.pearson(eA, eB)));
      setReadout({ kind: "enrich", a: eA, b: eB });
    }
    draw();
    setBusy(false);
  };

  const fluct = async () => {
    if (busy) return;
    setBusy(true);
    randRef.current = nextRand();
    const dishes = S.seedCultures(worldRef.current, randRef.current, true, mixSeed(seed, 700 + exp.current));
    const view: BenchView = { kind: "cultures", dishes, counts: dishes.map(() => null) };
    viewRef.current = view;
    setViewKind("cultures");
    draw();
    await runJob(dishes, false, S.CULTURE_GROW_TICKS, 20);
    setWash(1);
    await runJob(dishes, true, S.TREAT_TICKS, 45);
    setWash(0);
    const counts = dishes.map((d) => d.n);
    view.counts = counts;
    const fano = S.fanoFactor(counts);
    addNote(C.noteFluct(counts, fano));
    setReadout({ kind: "strip", counts, fano });
    draw();
    setBusy(false);
  };

  const fresh = () => {
    if (busy || !baseRef.current) return;
    const main = baseRef.current.clone(mixSeed(seed, 800 + ++exp.current));
    viewRef.current = { kind: "dish", dish: main };
    treatCount.current = 0;
    holidayFlag.current = false;
    setViewKind("dish");
    setReadout({ kind: "share", pre: S.lineageCounts(main), post: null });
    draw();
  };

  const call = (w: S.World) => {
    if (guess || busy) return;
    focusAfter.current = "newWorld";
    setGuess(w);
    revealRef.current = true;
    setScore((s) => ({ right: s.right + (w === world ? 1 : 0), total: s.total + 1 }));
    if (world === "reversible" && !reduced.current) {
      randRef.current = nextRand();
      eng.current.flicker = 6500;
      kick();
    }
    draw();
  };

  const newWorld = () => {
    if (busy) return;
    focusAfter.current = "firstStep";
    setSeed(freshSeed());
  };

  const revealText =
    guess === null
      ? null
      : world === "heritable"
        ? C.revealHeritable(baseRef.current ? S.resistantLineages(baseRef.current) : 1)
        : C.revealReversible;

  const steps = [
    { key: "treat", label: C.treat, run: treat },
    { key: "holiday", label: C.holiday, run: holiday },
    { key: "split", label: C.split, run: split },
    { key: "fluct", label: C.fluct, run: fluct },
    { key: "fresh", label: C.fresh, run: fresh },
  ];

  return (
    <div ref={rootRef} className="lab-plate" data-plate="clone">
      <div className="lab-plate__col lab-plate__col--text">
        <div className="lab-plate__intro">
          <p className="lab-plate__kicker">{t(C.kicker)}</p>
          <h3 id="plate-clone-title" className="lab-plate__title">
            {t(C.title)}
          </h3>
          <p className="lab-plate__lede">{t(C.lede)}</p>
        </div>

        <div className="lab-plate__controls">
        <p className="lab-plate__label" id="clone-protocol">
          {t(C.protocolLabel)}
        </p>
        <ol className="protocol" aria-labelledby="clone-protocol">
          {steps.map((s, i) => (
            <li key={s.key}>
              <button
                type="button"
                ref={i === 0 ? firstStepRef : undefined}
                className="protocol__btn"
                onClick={s.run}
                aria-disabled={busy}
              >
                <span className="protocol__n num">{String(i + 1).padStart(2, "0")}</span>
                <span className="protocol__label">{t(s.label)}</span>
              </button>
            </li>
          ))}
        </ol>
        </div>

        <div className="lab-plate__decide">
        <div className="verdict" role="group" aria-label={t(C.callLabel)} aria-live="polite">
          {guess === null ? (
            <>
              <p className="lab-plate__label">{t(C.callLabel)}</p>
              <div className="verdict__choices">
                <button type="button" className="chip" onClick={() => call("heritable")} aria-disabled={busy}>
                  {t(C.heritable)}
                </button>
                <button type="button" className="chip" onClick={() => call("reversible")} aria-disabled={busy}>
                  {t(C.reversible)}
                </button>
              </div>
            </>
          ) : (
            <div className="verdict__result">
              <p>
                <strong className={guess === world ? "verdict__right" : "verdict__wrong"}>
                  {t(guess === world ? C.right : C.wrong)}
                </strong>
                {lang === "zh" ? "" : " "}
                {revealText && t(revealText)}
              </p>
              <div className="verdict__after">
                <button
                  type="button"
                  ref={newWorldRef}
                  className="chip chip--solid"
                  onClick={newWorld}
                  aria-disabled={busy}
                >
                  {t(C.newWorld)}
                </button>
                <span className="verdict__score num">{t(C.score(score.right, score.total))}</span>
              </div>
            </div>
          )}
        </div>

        <details className="howto">
          <summary>{t(C.howTitle)}</summary>
          <p>{t(C.howBody)}</p>
        </details>
        <p className="lab-plate__note">{t(C.note)}</p>
        </div>
      </div>

      <div className="lab-plate__col lab-plate__col--bench">
        <div ref={stageRef} className="bench__stage" data-view={viewKind}>
          <canvas ref={canvasRef} className="bench__canvas" role="img" aria-label={t(C.canvasLabel)} />
        </div>
        <div className="bench__results">
        <div ref={readoutRef} className="bench__readout">
          {readout?.kind === "share" && <ShareBars pre={readout.pre} post={readout.post} W={readoutW} t={t} />}
          {readout?.kind === "enrich" && (
            <EnrichRows a={readout.a} b={readout.b} W={readoutW} t={t} labels={[t(C.dishA), t(C.dishB)]} />
          )}
          {readout?.kind === "strip" && (
            <CultureStrip counts={readout.counts} fano={readout.fano} W={readoutW} t={t} />
          )}
        </div>
        <div className="notebook">
          <p className="lab-plate__label">{t(C.notebookLabel)}</p>
          <ol className="notebook__list" aria-live="polite" aria-relevant="additions">
            {notes.length === 0 ? (
              <li className="notebook__empty">{t(C.notebookEmpty)}</li>
            ) : (
              notes.map((n) => <li key={n.id}>{t(n.text)}</li>)
            )}
          </ol>
        </div>
        </div>
      </div>
    </div>
  );
};

export default CloneOrState;
