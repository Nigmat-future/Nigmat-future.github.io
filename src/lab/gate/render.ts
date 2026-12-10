import { POP, type Poly, type Pt } from "./sim";

export const INK = "236,228,214";
export const CINNABAR = "228,100,72";
const FONT = `Geist, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif`;

/* ---------- Layout ---------- */

export interface Box {
  x: number;
  y: number;
  s: number;
}
export interface Layout {
  wide: boolean;
  boxes: [Box | null, Box | null];
  height: number;
}

const PAD_L = 46;
const PAD_B = 42;
const PAD_T = 30;
const PAD_R = 8;
const GAP = 34;

/** Two square plots side by side when there is room, otherwise only the active one. */
export function layoutFor(W: number, active: 0 | 1): Layout {
  if (W >= 560) {
    const s = Math.floor(Math.min((W - 2 * PAD_L - GAP - PAD_R) / 2, 380));
    const used = 2 * (PAD_L + s) + GAP + PAD_R;
    const x0 = Math.max(0, Math.floor((W - used) / 2));
    return {
      wide: true,
      boxes: [
        { x: x0 + PAD_L, y: PAD_T, s },
        { x: x0 + PAD_L + s + GAP + PAD_L, y: PAD_T, s },
      ],
      height: PAD_T + s + PAD_B,
    };
  }
  const s = Math.floor(Math.max(160, Math.min(W - PAD_L - PAD_R, 420)));
  const box = { x: Math.max(PAD_L, Math.floor((W - s - PAD_R + PAD_L) / 2)), y: PAD_T, s };
  return { wide: false, boxes: active === 0 ? [box, null] : [null, box], height: PAD_T + s + PAD_B };
}

export const toScreen = (b: Box, p: Pt): [number, number] => [b.x + p[0] * b.s, b.y + (1 - p[1]) * b.s];
export const toData = (b: Box, x: number, y: number): Pt => {
  const c = (v: number) => (v < -0.02 ? -0.02 : v > 1.02 ? 1.02 : v);
  return [c((x - b.x) / b.s), c(1 - (y - b.y) / b.s)];
};

/* ---------- Points ---------- */

/** 0 abnormal PC, 1 normal PC, 2 NK, 3 B lineage, 4 everything else. */
export function groupOf(pop: number): number {
  if (pop === POP.pcAbn) return 0;
  if (pop === POP.pcNormal) return 1;
  if (pop === POP.nk) return 2;
  if (pop === POP.b || pop === POP.bprec || pop === POP.blast) return 3;
  return 4;
}
export const GROUP_RGB: [number, number, number][] = [
  [228, 100, 72],
  [126, 198, 230],
  [183, 178, 239],
  [160, 200, 147],
  [128, 121, 112],
];

const LEVELS = 8;

/** Local density per listed event, as one of LEVELS steps (log scaled, so sparse islands stay visible next to dense ones). */
export function densityLevels(xs: Float32Array, ys: Float32Array, events: Int32Array): Uint8Array {
  const G = 64;
  let grid = new Float32Array(G * G);
  const cell = new Int32Array(events.length);
  for (let k = 0; k < events.length; k++) {
    const e = events[k];
    const gx = Math.min(G - 1, Math.max(0, Math.floor(xs[e] * G)));
    const gy = Math.min(G - 1, Math.max(0, Math.floor(ys[e] * G)));
    cell[k] = gy * G + gx;
    grid[cell[k]] += 1;
  }
  for (let pass = 0; pass < 2; pass++) {
    const out = new Float32Array(G * G);
    for (let y = 0; y < G; y++) {
      for (let x = 0; x < G; x++) {
        let sum = 0;
        let w = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= G) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            if (xx < 0 || xx >= G) continue;
            sum += grid[yy * G + xx];
            w++;
          }
        }
        out[y * G + x] = sum / w;
      }
    }
    grid = out;
  }
  let max = 0;
  for (let k = 0; k < events.length; k++) if (grid[cell[k]] > max) max = grid[cell[k]];
  const lv = new Uint8Array(events.length);
  if (max <= 0) return lv;
  for (let k = 0; k < events.length; k++) {
    const t = Math.log(1 + (200 * grid[cell[k]]) / max) / Math.log(201);
    lv[k] = Math.min(LEVELS - 1, Math.floor(t * LEVELS));
  }
  return lv;
}

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

function bucketColor(kind: "plain" | "inside" | "truth", group: number, level: number): string {
  const t = (level + 0.5) / LEVELS;
  if (kind === "plain") {
    const [r, g, b] = mix([120, 112, 103], [242, 234, 220], t);
    return `rgba(${r},${g},${b},${(0.55 + 0.4 * t).toFixed(3)})`;
  }
  if (kind === "inside") {
    const [r, g, b] = mix([150, 62, 44], [252, 170, 140], t);
    return `rgba(${r},${g},${b},${(0.66 + 0.34 * t).toFixed(3)})`;
  }
  const base = GROUP_RGB[group];
  const lo = base.map((v) => v * 0.55);
  const [r, g, b] = mix(mix(lo, base, Math.min(1, t * 1.4)), [250, 244, 236], Math.max(0, t - 0.6) * 0.5);
  return `rgba(${r},${g},${b},${(0.55 + 0.45 * t).toFixed(3)})`;
}

/**
 * Paints one plot's events into an offscreen layer. Colors come in a few batches (by group and density level)
 * so thousands of points cost a handful of fills.
 */
export function renderPoints(
  layer: HTMLCanvasElement,
  s: number,
  dpr: number,
  xs: Float32Array,
  ys: Float32Array,
  events: Int32Array,
  levels: Uint8Array,
  inside: Uint8Array | null,
  pops: Uint8Array | null
) {
  const px = Math.round(s * dpr);
  if (layer.width !== px || layer.height !== px) {
    layer.width = px;
    layer.height = px;
  }
  const ctx = layer.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, s, s);
  const r = Math.max(0.85, Math.min(1.15, s / 290));
  const groups = pops ? 5 : 2;
  const buckets: number[][] = Array.from({ length: groups * LEVELS }, () => []);
  for (let k = 0; k < events.length; k++) {
    const e = events[k];
    const g = pops ? groupOf(pops[e]) : inside && inside[e] ? 1 : 0;
    buckets[g * LEVELS + levels[k]].push(e);
  }
  // Draw order: background first, the cells that matter last so they sit on top.
  const order = pops ? [4, 3, 2, 1, 0] : [0, 1];
  for (const g of order) {
    for (let lv = 0; lv < LEVELS; lv++) {
      const list = buckets[g * LEVELS + lv];
      if (!list.length) continue;
      ctx.fillStyle = bucketColor(pops ? "truth" : g === 1 ? "inside" : "plain", g, lv);
      ctx.beginPath();
      for (const e of list) ctx.rect(xs[e] * s - r, (1 - ys[e]) * s - r, 2 * r, 2 * r);
      ctx.fill();
    }
  }
}

/* ---------- Frame, axes, gates ---------- */

const TICKS: [number, string][] = [
  [0.1, "0"],
  [0.36, "10³"],
  [0.6, "10⁴"],
  [0.84, "10⁵"],
];
const MINOR: number[] = [];
for (const d of [0.36, 0.6]) for (let m = 2; m <= 9; m++) MINOR.push(d + 0.24 * Math.log10(m));

function setFont(ctx: CanvasRenderingContext2D, size: number, weight = 400) {
  ctx.font = `${weight} ${size}px ${FONT}`;
}

export interface FrameOpts {
  xLabel: string;
  yLabel: string;
  head: string;
  count: string;
  active: boolean;
  locked: boolean;
}

export function drawFrame(ctx: CanvasRenderingContext2D, b: Box, o: FrameOpts) {
  ctx.fillStyle = `rgba(${INK},0.022)`;
  ctx.fillRect(b.x, b.y, b.s, b.s);
  ctx.lineWidth = 1;
  ctx.strokeStyle = `rgba(${INK},${o.active ? 0.3 : 0.15})`;
  ctx.strokeRect(Math.round(b.x) + 0.5, Math.round(b.y) + 0.5, Math.round(b.s) - 1, Math.round(b.s) - 1);

  const bottom = b.y + b.s;
  ctx.strokeStyle = `rgba(${INK},0.22)`;
  ctx.beginPath();
  for (const v of MINOR) {
    const x = Math.round(b.x + v * b.s) + 0.5;
    ctx.moveTo(x, bottom);
    ctx.lineTo(x, bottom + 2.5);
    const y = Math.round(b.y + (1 - v) * b.s) + 0.5;
    ctx.moveTo(b.x, y);
    ctx.lineTo(b.x - 2.5, y);
  }
  ctx.stroke();
  ctx.strokeStyle = `rgba(${INK},0.4)`;
  ctx.beginPath();
  for (const [v] of TICKS) {
    const x = Math.round(b.x + v * b.s) + 0.5;
    ctx.moveTo(x, bottom);
    ctx.lineTo(x, bottom + 4.5);
    const y = Math.round(b.y + (1 - v) * b.s) + 0.5;
    ctx.moveTo(b.x, y);
    ctx.lineTo(b.x - 4.5, y);
  }
  ctx.stroke();

  setFont(ctx, 10.5);
  ctx.fillStyle = `rgba(${INK},0.5)`;
  ctx.textBaseline = "top";
  ctx.textAlign = "center";
  for (const [v, label] of TICKS) ctx.fillText(label, b.x + v * b.s, bottom + 7);
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (const [v, label] of TICKS) ctx.fillText(label, b.x - 7, b.y + (1 - v) * b.s);

  setFont(ctx, 11.5, 500);
  ctx.fillStyle = `rgba(${INK},${o.locked ? 0.4 : 0.78})`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(o.xLabel, b.x + b.s / 2, bottom + 34);
  ctx.save();
  ctx.translate(b.x - 33, b.y + b.s / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(o.yLabel, 0, 0);
  ctx.restore();

  // Header: which population this plot shows, and how many cells.
  setFont(ctx, 11.5, 500);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  let hx = b.x;
  if (o.active) {
    ctx.fillStyle = `rgb(${CINNABAR})`;
    ctx.beginPath();
    ctx.arc(b.x + 3, b.y - 14, 3, 0, Math.PI * 2);
    ctx.fill();
    hx += 12;
  }
  ctx.fillStyle = `rgba(${INK},${o.active ? 0.92 : 0.5})`;
  ctx.fillText(o.head, hx, b.y - 10);
  setFont(ctx, 11);
  ctx.textAlign = "right";
  ctx.fillStyle = `rgba(${INK},0.5)`;
  ctx.fillText(o.count, b.x + b.s, b.y - 10);
}

export function drawEmpty(ctx: CanvasRenderingContext2D, b: Box, text: string) {
  setFont(ctx, 12.5);
  ctx.fillStyle = `rgba(${INK},0.42)`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, b.x + b.s / 2, b.y + b.s / 2);
}

function clipBox(ctx: CanvasRenderingContext2D, b: Box) {
  ctx.beginPath();
  ctx.rect(b.x, b.y, b.s, b.s);
  ctx.clip();
}

export function drawExpert(ctx: CanvasRenderingContext2D, b: Box, poly: Poly) {
  ctx.save();
  clipBox(ctx, b);
  ctx.setLineDash([3, 3]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = `rgba(${INK},0.62)`;
  ctx.beginPath();
  poly.forEach((p, i) => {
    const [x, y] = toScreen(b, p);
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

export interface GateDraw {
  pts: readonly Pt[];
  closed: boolean;
  hover: Pt | null;
  nearFirst: boolean;
  handles: boolean;
  label: string | null;
  value: string | null;
}

export function drawGate(ctx: CanvasRenderingContext2D, b: Box, g: GateDraw) {
  if (!g.pts.length) return;
  const pts = g.pts.map((p) => toScreen(b, p));
  ctx.save();
  clipBox(ctx, b);
  ctx.lineJoin = "round";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (g.closed) {
    ctx.closePath();
    ctx.fillStyle = `rgba(${CINNABAR},0.08)`;
    ctx.fill();
  }
  ctx.strokeStyle = `rgba(${CINNABAR},0.95)`;
  ctx.stroke();
  if (!g.closed && g.hover) {
    const [hx, hy] = toScreen(b, g.hover);
    const [lx, ly] = pts[pts.length - 1];
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = `rgba(${CINNABAR},0.7)`;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    if (pts.length >= 2 && !g.nearFirst) {
      ctx.strokeStyle = `rgba(${CINNABAR},0.28)`;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(pts[0][0], pts[0][1]);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  ctx.restore();

  if (!g.closed || g.handles) {
    ctx.lineWidth = 1.2;
    pts.forEach(([x, y], i) => {
      if (i === 0 && !g.closed) {
        ctx.beginPath();
        ctx.arc(x, y, g.nearFirst ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = g.nearFirst ? `rgba(${CINNABAR},0.3)` : "rgb(24,20,17)";
        ctx.fill();
        ctx.strokeStyle = `rgb(${CINNABAR})`;
        ctx.stroke();
        return;
      }
      ctx.fillStyle = "rgb(24,20,17)";
      ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
      ctx.strokeStyle = `rgb(${CINNABAR})`;
      ctx.strokeRect(x - 2.5, y - 2.5, 5, 5);
    });
  }

  if (g.closed && g.label) {
    let minX = Infinity;
    let minY = Infinity;
    for (const [x, y] of pts) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
    }
    setFont(ctx, 11, 500);
    const name = g.label;
    const value = g.value ?? "";
    const wName = ctx.measureText(name + " ").width;
    const wVal = ctx.measureText(value).width;
    const w = wName + wVal + 10;
    const x = Math.min(Math.max(b.x + 4, minX + 4), b.x + b.s - w - 4);
    const y = Math.min(Math.max(b.y + 4, minY - 22), b.y + b.s - 22);
    ctx.fillStyle = "rgba(20,17,14,0.78)";
    ctx.fillRect(x, y, w, 18);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = `rgba(${INK},0.66)`;
    ctx.fillText(name, x + 5, y + 9.5);
    ctx.fillStyle = `rgba(${INK},0.96)`;
    ctx.fillText(value, x + 5 + wName, y + 9.5);
  }
}

/** Index of the vertex within `radius` px of (x, y), or -1. */
export function nearVertex(b: Box, pts: readonly Pt[], x: number, y: number, radius: number): number {
  let best = -1;
  let bestD = radius * radius;
  pts.forEach((p, i) => {
    const [px, py] = toScreen(b, p);
    const d = (px - x) ** 2 + (py - y) ** 2;
    if (d <= bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
}
