/**
 * Conceptual model for "Clone or state?". Barcoded tumor cells grow in a dish; a drug kills
 * cells that are not resistant. Two hidden worlds differ only in how resistance behaves:
 *
 *  heritable        a daughter can gain resistance at division and keeps it (memory of many
 *                   generations), so resistance sits in particular lineages before any drug.
 *  fast-reversible  any cell slips into a tolerant state and back within hours, so survivors
 *                   are whoever happened to be tolerant, and their daughters forget.
 *
 * Parameters are illustrative, chosen so a single treatment kills a similar share in both worlds.
 * Dynamics use one random stream and cell positions another, so a run without positions (used for
 * the headless check) follows exactly the same history as the drawn one.
 * Positions live in a unit dish (radius 1); the renderer scales them.
 */
import { mulberry32, mixSeed } from "../../lib/random";

export type World = "heritable" | "reversible";

export const LINEAGES = 12;
export const TICK_HOURS = 3;
export const TREAT_TICKS = 24; // 72 h
export const HOLIDAY_TICKS = 56; // 7 days
export const MAIN_K = 1400;
export const SPLIT_K = 700;
export const CULTURE_K = 420;
export const CULTURES = 12;
export const CULTURE_FOUNDERS = 1;
export const CULTURE_GROW_TICKS = 100;

export interface Params {
  g: number; // division probability per tick with free space
  dS: number; // death per tick under drug, sensitive
  dR: number; // death per tick under drug, resistant or tolerant
  growR: number; // division multiplier under drug for heritably resistant cells
  growTol: number; // division multiplier under drug for tolerant cells (persisters cycle slowly)
  mu: number; // heritable: chance a daughter gains resistance at division
  nu: number; // heritable: loss of resistance per tick (slow)
  sOn: number; // reversible: entry into the tolerant state per tick
  sOnDrug: number; // reversible: entry under drug
  sOff: number; // reversible: exit per tick without drug (fast)
  sOffDrug: number; // reversible: exit under drug (the drug holds cells in the state)
}

export const PARAMS: Params = {
  g: 0.09,
  dS: 0.25,
  dR: 0.003,
  growR: 0.3,
  growTol: 0.08,
  mu: 0.0025,
  nu: 0.0005,
  sOn: 0.0165,
  sOnDrug: 0.004,
  sOff: 0.35,
  sOffDrug: 0.01,
};

export const steadyTolerant = (p: Params = PARAMS) => p.sOn / (p.sOn + p.sOff);

export type Ghost = { x: number; y: number; lin: number; t: number };

export class Dish {
  n = 0;
  readonly K: number;
  readonly rc: number;
  readonly spatial: boolean;
  readonly prand: () => number;
  x: Float32Array;
  y: Float32Array;
  lin: Uint8Array;
  res: Uint8Array;
  age: Uint8Array;
  ghosts: Ghost[] = [];
  private head: Int32Array;
  private next: Int32Array;
  private grid: number;
  private cell: number;

  constructor(K: number, spatial = true, posSeed = 1) {
    this.K = K;
    this.spatial = spatial;
    this.prand = mulberry32(posSeed);
    // Cell radius scales so a full dish looks equally packed at any capacity.
    this.rc = 0.022 * Math.sqrt(MAIN_K / K);
    const cap = Math.ceil(K * 1.35) + 64;
    this.x = new Float32Array(cap);
    this.y = new Float32Array(cap);
    this.lin = new Uint8Array(cap);
    this.res = new Uint8Array(cap);
    this.age = new Uint8Array(cap);
    this.cell = this.rc * 2;
    this.grid = Math.ceil(2 / this.cell) + 1;
    this.head = new Int32Array(this.grid * this.grid);
    this.next = new Int32Array(cap);
  }

  add(x: number, y: number, lin: number, res: number, age = 8) {
    if (this.n >= this.x.length) return;
    const i = this.n++;
    this.x[i] = x;
    this.y[i] = y;
    this.lin[i] = lin;
    this.res[i] = res;
    this.age[i] = age;
  }

  remove(i: number) {
    const last = --this.n;
    if (i !== last) {
      this.x[i] = this.x[last];
      this.y[i] = this.y[last];
      this.lin[i] = this.lin[last];
      this.res[i] = this.res[last];
      this.age[i] = this.age[last];
    }
  }

  clone(posSeed = 2): Dish {
    const d = new Dish(this.K, this.spatial, posSeed);
    d.n = this.n;
    d.x.set(this.x.subarray(0, this.n));
    d.y.set(this.y.subarray(0, this.n));
    d.lin.set(this.lin.subarray(0, this.n));
    d.res.set(this.res.subarray(0, this.n));
    d.age.set(this.age.subarray(0, this.n));
    return d;
  }

  /** Pushes overlapping cells apart and keeps everyone inside the rim. */
  relax(iterations = 1) {
    const { rc, cell, grid, head, next } = this;
    const minD = rc * 2;
    const minD2 = minD * minD;
    const lim = 1 - rc;
    for (let it = 0; it < iterations; it++) {
      head.fill(-1);
      for (let i = 0; i < this.n; i++) {
        const gx = Math.min(grid - 1, Math.max(0, Math.floor((this.x[i] + 1) / cell)));
        const gy = Math.min(grid - 1, Math.max(0, Math.floor((this.y[i] + 1) / cell)));
        const k = gy * grid + gx;
        next[i] = head[k];
        head[k] = i;
      }
      for (let i = 0; i < this.n; i++) {
        const gx = Math.min(grid - 1, Math.max(0, Math.floor((this.x[i] + 1) / cell)));
        const gy = Math.min(grid - 1, Math.max(0, Math.floor((this.y[i] + 1) / cell)));
        for (let oy = -1; oy <= 1; oy++) {
          const yy = gy + oy;
          if (yy < 0 || yy >= grid) continue;
          for (let ox = -1; ox <= 1; ox++) {
            const xx = gx + ox;
            if (xx < 0 || xx >= grid) continue;
            for (let j = head[yy * grid + xx]; j !== -1; j = next[j]) {
              if (j <= i) continue;
              const dx = this.x[j] - this.x[i];
              const dy = this.y[j] - this.y[i];
              const d2 = dx * dx + dy * dy;
              if (d2 >= minD2) continue;
              let ux = 1;
              let uy = 0;
              let d = 1e-4;
              if (d2 > 1e-10) {
                d = Math.sqrt(d2);
                ux = dx / d;
                uy = dy / d;
              } else {
                const a = this.prand() * Math.PI * 2;
                ux = Math.cos(a);
                uy = Math.sin(a);
              }
              const push = (minD - d) * 0.25;
              this.x[i] -= ux * push;
              this.y[i] -= uy * push;
              this.x[j] += ux * push;
              this.y[j] += uy * push;
            }
          }
        }
      }
      for (let i = 0; i < this.n; i++) {
        const r = Math.hypot(this.x[i], this.y[i]);
        if (r > lim) {
          this.x[i] *= lim / r;
          this.y[i] *= lim / r;
        }
      }
    }
  }
}

function switchOnly(d: Dish, world: World, drug: boolean, rand: () => number, p: Params) {
  const res = d.res;
  if (world === "reversible") {
    const on = drug ? p.sOnDrug : p.sOn;
    const off = drug ? p.sOffDrug : p.sOff;
    for (let i = 0; i < d.n; i++) {
      if (res[i]) {
        if (rand() < off) res[i] = 0;
      } else if (rand() < on) res[i] = 1;
    }
  } else {
    for (let i = 0; i < d.n; i++) if (res[i] && rand() < p.nu) res[i] = 0;
  }
}

/** Only the resistance states move; used to show the hidden rule after the visitor decides. */
export function switchStates(d: Dish, world: World, rand: () => number, p: Params = PARAMS) {
  switchOnly(d, world, false, rand, p);
}

/** One tick: switching, killing under drug, logistic division, then spacing. */
export function step(d: Dish, world: World, drug: boolean, rand: () => number, p: Params = PARAMS) {
  const res = d.res;
  switchOnly(d, world, drug, rand, p);

  if (drug) {
    for (let i = d.n - 1; i >= 0; i--) {
      if (rand() < (res[i] ? p.dR : p.dS)) {
        if (d.spatial) d.ghosts.push({ x: d.x[i], y: d.y[i], lin: d.lin[i], t: 0 });
        d.remove(i);
      }
    }
  }

  const free = Math.max(0, 1 - d.n / d.K);
  const n0 = d.n;
  for (let i = 0; i < n0; i++) {
    let pg = p.g * free;
    if (drug) pg = res[i] ? pg * (world === "heritable" ? p.growR : p.growTol) : 0;
    if (rand() >= pg) continue;
    let r = res[i];
    if (world === "heritable" && !r && rand() < p.mu) r = 1;
    if (d.spatial) {
      const a = d.prand() * Math.PI * 2;
      const off = d.rc * (0.9 + d.prand() * 0.4);
      const cx = d.x[i];
      const cy = d.y[i];
      d.x[i] = cx - Math.cos(a) * off * 0.5;
      d.y[i] = cy - Math.sin(a) * off * 0.5;
      d.add(cx + Math.cos(a) * off * 0.5, cy + Math.sin(a) * off * 0.5, d.lin[i], r, 0);
    } else {
      d.add(0, 0, d.lin[i], r, 0);
    }
  }

  for (let i = 0; i < d.n; i++) if (d.age[i] < 8) d.age[i]++;
  if (d.spatial) d.relax(1);
}

export function runTicks(d: Dish, world: World, drug: boolean, ticks: number, rand: () => number) {
  for (let t = 0; t < ticks; t++) step(d, world, drug, rand);
}

/** World for a seed; roughly half of all seeds are heritable. */
export function worldFor(seed: number): World {
  return mulberry32(mixSeed(seed, 17))() < 0.5 ? "heritable" : "reversible";
}

function expand(world: World, seed: number, attempt: number, spatial: boolean): Dish {
  const rand = mulberry32(mixSeed(seed, 1000 + attempt));
  const d = new Dish(MAIN_K, spatial, mixSeed(seed, 5000 + attempt));
  const f = steadyTolerant();
  const placed: [number, number][] = [];
  for (let l = 0; l < LINEAGES; l++) {
    let x = 0;
    let y = 0;
    for (let tries = 0; tries < 200; tries++) {
      const a = d.prand() * Math.PI * 2;
      const r = Math.sqrt(d.prand()) * 0.78;
      x = Math.cos(a) * r;
      y = Math.sin(a) * r;
      if (placed.every(([px, py]) => Math.hypot(px - x, py - y) > 0.36)) break;
    }
    placed.push([x, y]);
    d.add(x, y, l, world === "reversible" && rand() < f ? 1 : 0);
  }
  let ticks = 0;
  while (d.n < MAIN_K * 0.96 && ticks < 240) {
    step(d, world, false, rand);
    ticks++;
  }
  if (spatial) d.relax(6);
  d.ghosts = [];
  return d;
}

/**
 * Twelve founders, each with its own barcode, expand to fill the dish. In the heritable world we
 * keep an expansion whose resistant share lands between 2% and 9%, so a treatment leaves a visible
 * handful of survivors; that is a choice of example, not a change to the rule.
 */
export function initialDish(world: World, seed: number, spatial = true): Dish {
  for (let attempt = 0; attempt < 80; attempt++) {
    if (world === "heritable") {
      // Search without positions (fast); the drawn run replays the same history.
      const probe = expand(world, seed, attempt, false);
      const share = resistantCount(probe) / probe.n;
      if (share < 0.02 || share > 0.09) continue;
    }
    return expand(world, seed, attempt, spatial);
  }
  return expand(world, seed, 0, spatial);
}

export function lineageCounts(d: Dish): number[] {
  const c = new Array(LINEAGES).fill(0);
  for (let i = 0; i < d.n; i++) c[d.lin[i]]++;
  return c;
}

export function resistantCount(d: Dish): number {
  let r = 0;
  for (let i = 0; i < d.n; i++) r += d.res[i];
  return r;
}

export function resistantLineages(d: Dish): number {
  const seen = new Set<number>();
  for (let i = 0; i < d.n; i++) if (d.res[i]) seen.add(d.lin[i]);
  return seen.size;
}

/** Share of all cells that sit in the k most common barcodes. */
export function topShare(counts: number[], k = 2): number {
  const total = counts.reduce((a, b) => a + b, 0);
  if (!total) return 0;
  const sorted = [...counts].sort((a, b) => b - a);
  return sorted.slice(0, k).reduce((a, b) => a + b, 0) / total;
}

/** Indices of the k most common barcodes. */
export function topIndices(counts: number[], k = 2): number[] {
  return counts
    .map((v, i) => [v, i] as const)
    .sort((a, b) => b[0] - a[0] || a[1] - b[1])
    .slice(0, k)
    .map(([, i]) => i);
}

/** log2 enrichment of each barcode among survivors relative to before treatment. */
export function enrichment(pre: number[], post: number[]): number[] {
  const tp = pre.reduce((a, b) => a + b, 0) || 1;
  const ts = post.reduce((a, b) => a + b, 0) || 1;
  return pre.map((v, i) => Math.log2((post[i] / ts + 0.01) / (v / tp + 0.01)));
}

export function pearson(a: number[], b: number[]): number {
  const n = a.length;
  const ma = a.reduce((s, v) => s + v, 0) / n;
  const mb = b.reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    num += (a[i] - ma) * (b[i] - mb);
    da += (a[i] - ma) ** 2;
    db += (b[i] - mb) ** 2;
  }
  if (da === 0 || db === 0) return 0;
  return num / Math.sqrt(da * db);
}

export function fanoFactor(xs: number[]): number {
  const n = xs.length;
  const m = xs.reduce((s, v) => s + v, 0) / n;
  if (m === 0) return 0;
  const v = xs.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1);
  return v / m;
}

/** Index of the largest value; ties go to the lower index. */
export function argmax(xs: number[]): number {
  let best = 0;
  for (let i = 1; i < xs.length; i++) if (xs[i] > xs[best]) best = i;
  return best;
}

/** Splits a dish into two sister dishes, each with a random half of every lineage. */
export function splitDish(d: Dish, rand: () => number, posSeed = 3): [Dish, Dish] {
  const a = new Dish(SPLIT_K, d.spatial, mixSeed(posSeed, 1));
  const b = new Dish(SPLIT_K, d.spatial, mixSeed(posSeed, 2));
  for (let i = 0; i < d.n; i++) {
    const target = rand() < 0.5 ? a : b;
    target.add(d.x[i], d.y[i], d.lin[i], d.res[i]);
  }
  if (d.spatial) {
    a.relax(4);
    b.relax(4);
  }
  return [a, b];
}

/** Small cultures for the fluctuation test, each started from a single cell. */
export function seedCultures(world: World, rand: () => number, spatial = true, posSeed = 4): Dish[] {
  const f = steadyTolerant();
  const out: Dish[] = [];
  for (let c = 0; c < CULTURES; c++) {
    const d = new Dish(CULTURE_K, spatial, mixSeed(posSeed, c));
    for (let k = 0; k < CULTURE_FOUNDERS; k++) {
      d.add((d.prand() - 0.5) * 0.2, (d.prand() - 0.5) * 0.2, c % LINEAGES, world === "reversible" && rand() < f ? 1 : 0);
    }
    out.push(d);
  }
  return out;
}
