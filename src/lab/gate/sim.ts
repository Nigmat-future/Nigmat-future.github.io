import { gauss, mixSeed, mulberry32 } from "../../lib/random";

/*
 * Plate III: simulated bone-marrow events for a two-gate plasma cell exercise.
 * Every value is already in display units (0 to 1 on a logicle-like axis), so nothing is transformed at draw time.
 * The populations are a teaching sketch, not fitted to any sample.
 */

export const POP = {
  myeloid: 0,
  erythroid: 1,
  t: 2,
  nk: 3,
  b: 4,
  bprec: 5,
  blast: 6,
  pcNormal: 7,
  pcAbn: 8,
  debris: 9,
} as const;
export const POP_COUNT = 10;
export const N_EVENTS = 5000;

type Mk = readonly [mean: number, sd: number];
interface Def {
  cd38: Mk;
  cd138: Mk;
  cd19: Mk;
  cd56: Mk;
  /** Second CD56 mode and the chance of drawing from it. */
  alt56?: Mk;
  altP?: number;
  /** Second CD19 mode and its chance. */
  alt19?: Mk;
  alt19P?: number;
}

const DEFS: Def[] = [
  /* myeloid   */ { cd38: [0.3, 0.065], cd138: [0.12, 0.045], cd19: [0.12, 0.05], cd56: [0.13, 0.05] },
  /* erythroid */ { cd38: [0.13, 0.05], cd138: [0.11, 0.045], cd19: [0.11, 0.045], cd56: [0.12, 0.05] },
  /* T cells   */ { cd38: [0.4, 0.07], cd138: [0.12, 0.045], cd19: [0.11, 0.045], cd56: [0.13, 0.05], alt56: [0.55, 0.08], altP: 0.1 },
  /* NK cells  */ { cd38: [0.64, 0.06], cd138: [0.2, 0.08], cd19: [0.1, 0.045], cd56: [0.74, 0.07] },
  /* B cells   */ { cd38: [0.46, 0.06], cd138: [0.13, 0.045], cd19: [0.63, 0.06], cd56: [0.12, 0.05] },
  /* B precursors */ { cd38: [0.75, 0.05], cd138: [0.18, 0.07], cd19: [0.6, 0.06], cd56: [0.12, 0.05] },
  /* plasmablasts */ { cd38: [0.81, 0.05], cd138: [0.45, 0.09], cd19: [0.56, 0.07], cd56: [0.13, 0.05] },
  /* normal PC: most keep CD19, a minority do not */
  { cd38: [0.87, 0.035], cd138: [0.7, 0.07], cd19: [0.55, 0.07], cd56: [0.14, 0.05], alt19: [0.14, 0.05], alt19P: 0.15 },
  /* abnormal PC: CD38 dimmer than normal, CD19 lost, CD56 gained in most (altP set per sample) */
  { cd38: [0.67, 0.07], cd138: [0.79, 0.065], cd19: [0.12, 0.05], cd56: [0.68, 0.08], alt56: [0.15, 0.05] },
  /* debris: drawn uniformly below */ { cd38: [0, 0], cd138: [0, 0], cd19: [0, 0], cd56: [0, 0] },
];

export interface Sample {
  n: number;
  cd38: Float32Array;
  cd138: Float32Array;
  cd19: Float32Array;
  cd56: Float32Array;
  pop: Uint8Array;
  abnTotal: number;
  pcTotal: number;
}

const clamp = (v: number) => (v < 0.004 ? 0.004 : v > 0.996 ? 0.996 : v);

export function makeSample(seed: number, n = N_EVENTS): Sample {
  const rand = mulberry32(mixSeed(seed, 0x6a7e));
  const fAbn = 0.035 + rand() * 0.055;
  const fNorm = 0.008 + rand() * 0.008;
  const p56 = 0.6 + rand() * 0.25;
  const jit = () => 0.85 + rand() * 0.3;
  const fr = [0.48 * jit(), 0.16 * jit(), 0.12 * jit(), 0.035 * jit(), 0.03 * jit(), 0.02 * jit(), 0.006 * jit(), fNorm, fAbn, 0.03 * jit()];
  const sum = fr.reduce((a, b) => a + b, 0);
  const counts = fr.map((f) => Math.round((f / sum) * n));
  counts[POP.myeloid] += n - counts.reduce((a, b) => a + b, 0);

  const labels: number[] = [];
  counts.forEach((c, p) => {
    for (let k = 0; k < c; k++) labels.push(p);
  });
  for (let i = labels.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [labels[i], labels[j]] = [labels[j], labels[i]];
  }

  const s: Sample = {
    n,
    cd38: new Float32Array(n),
    cd138: new Float32Array(n),
    cd19: new Float32Array(n),
    cd56: new Float32Array(n),
    pop: new Uint8Array(n),
    abnTotal: counts[POP.pcAbn],
    pcTotal: counts[POP.pcAbn] + counts[POP.pcNormal],
  };
  for (let i = 0; i < n; i++) {
    const p = labels[i];
    s.pop[i] = p;
    if (p === POP.debris) {
      s.cd38[i] = clamp(rand() * 0.7);
      s.cd138[i] = clamp(rand() * 0.55);
      s.cd19[i] = clamp(rand() * 0.6);
      s.cd56[i] = clamp(rand() * 0.6);
      continue;
    }
    const d = DEFS[p];
    // A shared brightness term tilts each cloud a little, as cell size does in real data.
    const z0 = gauss(rand);
    const v = (m: Mk) => clamp(m[0] + m[1] * (0.3 * z0 + 0.954 * gauss(rand)));
    s.cd38[i] = v(d.cd38);
    s.cd138[i] = v(d.cd138);
    s.cd19[i] = v(d.alt19 && rand() < (d.alt19P ?? 0) ? d.alt19 : d.cd19);
    const altP = p === POP.pcAbn ? 1 - p56 : d.altP ?? 0;
    s.cd56[i] = v(d.alt56 && rand() < altP ? d.alt56 : d.cd56);
  }
  return s;
}

/* ---------- Gates ---------- */

export type Pt = readonly [number, number];
export type Poly = readonly Pt[];

/** Plasma cells on CD38 x CD138: both bright, leaving out CD138-dim plasmablasts below. */
export const EXPERT_1: Poly = [
  [0.48, 0.6],
  [0.5, 1.01],
  [1.01, 1.01],
  [1.01, 0.52],
  [0.72, 0.56],
];
/** Abnormal plasma cells on CD19 x CD56: CD19 lost, whatever CD56 does. */
export const EXPERT_2: Poly = [
  [-0.01, -0.01],
  [0.33, -0.01],
  [0.33, 1.01],
  [-0.01, 1.01],
];

export function inPoly(x: number, y: number, poly: Poly): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** 1 for events inside the polygon (and inside the parent gate, when given). */
export function gateMask(xs: Float32Array, ys: Float32Array, poly: Poly | null, parent?: Uint8Array | null): Uint8Array {
  const m = new Uint8Array(xs.length);
  if (!poly || poly.length < 3) return m;
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const [x, y] of poly) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  for (let i = 0; i < xs.length; i++) {
    if (parent && !parent[i]) continue;
    const x = xs[i];
    const y = ys[i];
    if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    if (inPoly(x, y, poly)) m[i] = 1;
  }
  return m;
}

export const countMask = (m: Uint8Array) => {
  let c = 0;
  for (let i = 0; i < m.length; i++) c += m[i];
  return c;
};

/* ---------- Scoring ---------- */

export interface Score {
  count: number;
  abnIn: number;
  abnTotal: number;
  purity: number;
  recovery: number;
  /** Non-target events inside the final gate, by kind. */
  nk: number;
  normal: number;
  /** Normal plasma cells in the final gate that lack CD19 (two markers cannot tell them apart). */
  normalNeg19: number;
  bLineage: number;
  other: number;
  /** Abnormal plasma cells lost at gate 1, and at gate 2 (with how many of those were CD56-negative). */
  missed1: number;
  missed2: number;
  missed2Neg56: number;
}

export const CD56_POS = 0.42;
export const CD19_NEG = 0.33;

export function scoreMasks(s: Sample, m1: Uint8Array, m2: Uint8Array): Score {
  const sc: Score = {
    count: 0,
    abnIn: 0,
    abnTotal: s.abnTotal,
    purity: 0,
    recovery: 0,
    nk: 0,
    normal: 0,
    normalNeg19: 0,
    bLineage: 0,
    other: 0,
    missed1: 0,
    missed2: 0,
    missed2Neg56: 0,
  };
  for (let i = 0; i < s.n; i++) {
    const p = s.pop[i];
    const fin = m1[i] && m2[i];
    if (p === POP.pcAbn) {
      if (fin) sc.abnIn++;
      else if (!m1[i]) sc.missed1++;
      else {
        sc.missed2++;
        if (s.cd56[i] < CD56_POS) sc.missed2Neg56++;
      }
    }
    if (!fin) continue;
    sc.count++;
    if (p === POP.pcAbn) continue;
    if (p === POP.nk) sc.nk++;
    else if (p === POP.pcNormal) {
      sc.normal++;
      if (s.cd19[i] < CD19_NEG) sc.normalNeg19++;
    }
    else if (p === POP.b || p === POP.bprec || p === POP.blast) sc.bLineage++;
    else sc.other++;
  }
  sc.purity = sc.count ? sc.abnIn / sc.count : 0;
  sc.recovery = sc.abnTotal ? sc.abnIn / sc.abnTotal : 0;
  return sc;
}

export function scoreGates(s: Sample, g1: Poly | null, g2: Poly | null): Score {
  const m1 = gateMask(s.cd38, s.cd138, g1);
  const m2 = gateMask(s.cd19, s.cd56, g2, m1);
  return scoreMasks(s, m1, m2);
}

export type Hint = "empty" | "nk" | "normal" | "normalNeg" | "bLineage" | "loose" | "cut1" | "cd56neg" | "cut2" | "clean";

export const PURITY_OK = 0.92;
export const RECOVERY_OK = 0.88;

/** What went wrong, read off the measured impurities and losses rather than the gate shapes; the larger loss comes first. */
export function hintsFor(sc: Score): Hint[] {
  if (sc.count === 0) return ["empty"];
  let purityHint: Hint | null = null;
  let recoveryHint: Hint | null = null;
  if (sc.purity < PURITY_OK) {
    const groups: [Hint, number][] = [
      ["nk", sc.nk],
      [sc.normalNeg19 > 0.5 * sc.normal ? "normalNeg" : "normal", sc.normal],
      ["bLineage", sc.bLineage],
      ["loose", sc.other],
    ];
    groups.sort((a, b) => b[1] - a[1]);
    purityHint = groups[0][0];
  }
  if (sc.recovery < RECOVERY_OK) {
    if (sc.missed1 >= sc.missed2) recoveryHint = "cut1";
    else if (sc.missed2Neg56 > 0.5 * sc.missed2) recoveryHint = "cd56neg";
    else recoveryHint = "cut2";
  }
  const out: Hint[] = [];
  if (purityHint && recoveryHint) {
    if (1 - sc.recovery > 1 - sc.purity) out.push(recoveryHint, purityHint);
    else out.push(purityHint, recoveryHint);
  } else if (purityHint) out.push(purityHint);
  else if (recoveryHint) out.push(recoveryHint);
  if (!out.length) out.push("clean");
  return out;
}
