import { gauss, mixSeed, mulberry32 } from "../../lib/random";

/*
 * Plate IV: two simulated cohorts, a biomarker score and a response label.
 * The score is noise plus a cohort shift plus an optional true within-cohort signal.
 * Draws are fixed per seed, so moving a slider moves the same patients instead of resampling them.
 */

export const COHORT_N = 100;

export interface Params {
  rateA: number;
  rateB: number;
  /** Mean score of A minus mean score of B, in SD units. */
  shift: number;
  /** Responder minus non-responder mean within each cohort, in SD units (Cohen's d). */
  signal: number;
}

export const DEFAULTS: Params = { rateA: 0.7, rateB: 0.15, shift: 1.5, signal: 0 };

export interface Draws {
  z: [Float64Array, Float64Array];
  /** Responder order: the first k patients in this permutation respond. */
  order: [Int32Array, Int32Array];
  /** Fixed horizontal jitter for the strip plot, 0 to 1. */
  jitter: [Float64Array, Float64Array];
}

export function makeDraws(seed: number, n = COHORT_N): Draws {
  const rand = mulberry32(mixSeed(seed, 0x9001));
  const one = () => {
    const z = new Float64Array(n);
    const jitter = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      z[i] = gauss(rand);
      jitter[i] = rand();
    }
    const order = new Int32Array(n);
    for (let i = 0; i < n; i++) order[i] = i;
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const t = order[i];
      order[i] = order[j];
      order[j] = t;
    }
    return { z, jitter, order };
  };
  const a = one();
  const b = one();
  return { z: [a.z, b.z], order: [a.order, b.order], jitter: [a.jitter, b.jitter] };
}

export interface Patients {
  score: Float64Array;
  resp: Uint8Array;
  cohort: Uint8Array;
  jitter: Float64Array;
}

export function realize(d: Draws, p: Params): Patients {
  const n = d.z[0].length;
  const out: Patients = {
    score: new Float64Array(2 * n),
    resp: new Uint8Array(2 * n),
    cohort: new Uint8Array(2 * n),
    jitter: new Float64Array(2 * n),
  };
  for (let c = 0; c < 2; c++) {
    const rate = c === 0 ? p.rateA : p.rateB;
    const base = c === 0 ? p.shift / 2 : -p.shift / 2;
    const k = Math.round(rate * n);
    const resp = new Uint8Array(n);
    for (let i = 0; i < k; i++) resp[d.order[c][i]] = 1;
    for (let i = 0; i < n; i++) {
      const j = c * n + i;
      out.resp[j] = resp[i];
      out.cohort[j] = c;
      out.score[j] = base + p.signal * (resp[i] ? 0.5 : -0.5) + d.z[c][i];
      out.jitter[j] = d.jitter[c][i];
    }
  }
  return out;
}

/** Exact Mann-Whitney AUROC over the listed patients (ties count one half). Null if a class is empty. */
export function auroc(score: Float64Array, resp: Uint8Array, idx: number[]): number | null {
  let nPos = 0;
  for (const i of idx) nPos += resp[i];
  const nNeg = idx.length - nPos;
  if (!nPos || !nNeg) return null;
  const sorted = [...idx].sort((a, b) => score[a] - score[b]);
  let rankSum = 0;
  let i = 0;
  while (i < sorted.length) {
    let j = i;
    while (j + 1 < sorted.length && score[sorted[j + 1]] === score[sorted[i]]) j++;
    const avgRank = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) if (resp[sorted[k]]) rankSum += avgRank;
    i = j + 1;
  }
  return (rankSum - (nPos * (nPos + 1)) / 2) / (nPos * nNeg);
}

/** ROC points from the highest threshold down, as [false positive rate, true positive rate]. */
export function rocPoints(score: Float64Array, resp: Uint8Array, idx: number[]): [number, number][] {
  let nPos = 0;
  for (const i of idx) nPos += resp[i];
  const nNeg = idx.length - nPos;
  if (!nPos || !nNeg) return [];
  const sorted = [...idx].sort((a, b) => score[b] - score[a]);
  const pts: [number, number][] = [[0, 0]];
  let tp = 0;
  let fp = 0;
  let i = 0;
  while (i < sorted.length) {
    let j = i;
    while (j + 1 < sorted.length && score[sorted[j + 1]] === score[sorted[i]]) j++;
    for (let k = i; k <= j; k++) {
      if (resp[sorted[k]]) tp++;
      else fp++;
    }
    pts.push([fp / nNeg, tp / nPos]);
    i = j + 1;
  }
  return pts;
}

export interface Readout {
  pooled: number | null;
  withinA: number | null;
  withinB: number | null;
  /** Within-cohort pairs only, weighted by how many pairs each cohort contributes. */
  stratified: number | null;
}

export function readout(pt: Patients): Readout {
  const n = pt.score.length;
  const all: number[] = [];
  const a: number[] = [];
  const b: number[] = [];
  for (let i = 0; i < n; i++) {
    all.push(i);
    (pt.cohort[i] === 0 ? a : b).push(i);
  }
  const wA = auroc(pt.score, pt.resp, a);
  const wB = auroc(pt.score, pt.resp, b);
  const pairs = (idx: number[]) => {
    let pos = 0;
    for (const i of idx) pos += pt.resp[i];
    return pos * (idx.length - pos);
  };
  const pa = wA === null ? 0 : pairs(a);
  const pb = wB === null ? 0 : pairs(b);
  const stratified = pa + pb ? ((wA ?? 0) * pa + (wB ?? 0) * pb) / (pa + pb) : null;
  return { pooled: auroc(pt.score, pt.resp, all), withinA: wA, withinB: wB, stratified };
}

export const cohortIndex = (pt: Patients, c: number) => {
  const out: number[] = [];
  for (let i = 0; i < pt.score.length; i++) if (pt.cohort[i] === c) out.push(i);
  return out;
};

// The pooling example and the interactive plate open on exactly the same illustrative sample.
export const FIRST_SEED = 11;
export const example = realize(makeDraws(FIRST_SEED),DEFAULTS);
export const pooledCurve = rocPoints(example.score,example.resp,Array.from(example.score.keys()));
