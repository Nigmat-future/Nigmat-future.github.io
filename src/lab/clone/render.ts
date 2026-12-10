import { LINEAGES, type Dish } from "./sim";

/** Twelve barcode tones: equal OKLCH lightness (0.79), low chroma (0.085), hues 30 degrees apart. */
export const LINEAGE_RGB: [number, number, number][] = [
  [236, 165, 166],
  [232, 170, 139],
  [217, 180, 123],
  [191, 191, 126],
  [160, 200, 147],
  [130, 204, 176],
  [116, 204, 206],
  [126, 198, 230],
  [153, 189, 241],
  [183, 178, 239],
  [210, 170, 222],
  [228, 165, 196],
];

export const lineageCss = (i: number, a = 1) => {
  const [r, g, b] = LINEAGE_RGB[i % LINEAGE_RGB.length];
  return a === 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a})`;
};

const INK = "238,233,223";
const CINNABAR = "228,100,72";

export type BenchView =
  | { kind: "dish"; dish: Dish }
  | { kind: "split"; a: Dish; b: Dish }
  | { kind: "cultures"; dishes: Dish[]; counts: (number | null)[] };

export interface DrawState {
  wash: number; // drug wash 0..1
  reveal: boolean;
  labelA: string;
  labelB: string;
}

const buckets: number[][] = Array.from({ length: LINEAGES }, () => []);

function drawDish(ctx: CanvasRenderingContext2D, d: Dish, cx: number, cy: number, R: number, s: DrawState) {
  // Before layout the canvas can be a pixel wide; there is nothing to draw yet.
  if (!(R > 4)) return;
  // Body and rim, a little glassy.
  const body = ctx.createRadialGradient(cx, cy - R * 0.25, R * 0.05, cx, cy, R);
  body.addColorStop(0, `rgba(${INK},0.05)`);
  body.addColorStop(1, `rgba(${INK},0.015)`);
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  if (s.wash > 0.002) {
    const wash = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R);
    wash.addColorStop(0, `rgba(${CINNABAR},${0.05 * s.wash})`);
    wash.addColorStop(1, `rgba(${CINNABAR},${0.17 * s.wash})`);
    ctx.fillStyle = wash;
    ctx.fill();
  }
  ctx.lineWidth = 1;
  ctx.strokeStyle = `rgba(${INK},0.3)`;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R + Math.max(3, R * 0.025), 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(${INK},0.09)`;
  ctx.stroke();

  const rpx = Math.max(0.9, d.rc * R * 0.92);

  // Cells that just died: a short grey shrink.
  if (d.ghosts.length) {
    ctx.fillStyle = `rgba(${INK},0.32)`;
    for (const g of d.ghosts) {
      const k = 1 - g.t;
      if (k <= 0) continue;
      ctx.globalAlpha = k;
      ctx.beginPath();
      ctx.arc(cx + g.x * R, cy + g.y * R, rpx * (0.4 + 0.6 * k), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  for (const b of buckets) b.length = 0;
  for (let i = 0; i < d.n; i++) buckets[d.lin[i]].push(i);
  for (let l = 0; l < LINEAGES; l++) {
    const list = buckets[l];
    if (!list.length) continue;
    ctx.beginPath();
    for (const i of list) {
      const x = cx + d.x[i] * R;
      const y = cy + d.y[i] * R;
      const r = rpx * (0.55 + 0.45 * Math.min(1, d.age[i] / 8));
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fillStyle = lineageCss(l, s.reveal ? 0.28 : 0.92);
    ctx.fill();
  }

  if (s.reveal) {
    ctx.beginPath();
    for (let i = 0; i < d.n; i++) {
      if (!d.res[i]) continue;
      const x = cx + d.x[i] * R;
      const y = cy + d.y[i] * R;
      ctx.moveTo(x + rpx, y);
      ctx.arc(x, y, rpx, 0, Math.PI * 2);
    }
    ctx.fillStyle = `rgb(${CINNABAR})`;
    ctx.fill();
    ctx.beginPath();
    for (let i = 0; i < d.n; i++) {
      if (!d.res[i]) continue;
      const x = cx + d.x[i] * R;
      const y = cy + d.y[i] * R;
      ctx.moveTo(x + rpx * 2.1, y);
      ctx.arc(x, y, rpx * 2.1, 0, Math.PI * 2);
    }
    ctx.strokeStyle = `rgba(${CINNABAR},0.55)`;
    ctx.stroke();
  }
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, strong = false) {
  ctx.font = `${strong ? 500 : 400} 12px Geist, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = strong ? `rgba(${INK},0.92)` : `rgba(${INK},0.6)`;
  ctx.fillText(text, x, y);
}

export function drawBench(ctx: CanvasRenderingContext2D, w: number, h: number, view: BenchView, s: DrawState) {
  ctx.clearRect(0, 0, w, h);
  if (view.kind === "dish") {
    const R = Math.min(w, h) / 2 - 14;
    drawDish(ctx, view.dish, w / 2, h / 2, R, s);
  } else if (view.kind === "split") {
    const R = Math.min(w / 4 - 14, h / 2 - 30);
    const cy = h / 2 - 10;
    drawDish(ctx, view.a, w * 0.25, cy, R, s);
    drawDish(ctx, view.b, w * 0.75, cy, R, s);
    label(ctx, s.labelA, w * 0.25, cy + R + 12, true);
    label(ctx, s.labelB, w * 0.75, cy + R + 12, true);
  } else {
    const n = view.dishes.length;
    const cols = w >= h * 1.05 ? 4 : 3;
    const rows = Math.ceil(n / cols);
    const cw = w / cols;
    const ch = h / rows;
    const R = Math.min(cw / 2 - 10, (ch - 22) / 2 - 6);
    view.dishes.forEach((d, i) => {
      const cx = cw * (i % cols) + cw / 2;
      const cy = ch * Math.floor(i / cols) + (ch - 22) / 2 + 2;
      drawDish(ctx, d, cx, cy, R, s);
      const c = view.counts[i];
      if (c !== null && c !== undefined) label(ctx, String(c), cx, cy + R + 6, c > 0);
    });
  }
}

/** Advances death animations; returns true while any are still fading. */
export function ageGhosts(dishes: Dish[], dt: number): boolean {
  let any = false;
  for (const d of dishes) {
    if (!d.ghosts.length) continue;
    for (const g of d.ghosts) g.t += dt / 520;
    d.ghosts = d.ghosts.filter((g) => g.t < 1);
    if (d.ghosts.length) any = true;
  }
  return any;
}
