/**
 * Small scroll figures. Each one draws a number that is already on the page (ten repositories,
 * twenty-four cancer types, six NMF states, the publication record, Beijing to London) out of the
 * same soft cells as Plate I, and assembles as the reader scrolls it into place.
 */
import { gauss, mulberry32 } from "../lib/random";

export type FormationSpec =
  | { kind: "ring"; count: number }
  | { kind: "grid"; count: number }
  | { kind: "hex"; count: number }
  | { kind: "trio"; labels: string[] }
  | { kind: "pubs"; years: { year: string; published: number; pending: number }[] }
  | { kind: "arc"; from: string; to: string };

type RGB = [number, number, number];

// Plate I tints, so these read as the same cells.
const IVORY: RGB = [238, 233, 223];
const BONE: RGB = [226, 219, 205];
const ASH: RGB = [214, 214, 208];
const ROSE: RGB = [232, 214, 204];
const CINNABAR: RGB = [228, 100, 72];
const TINTS: RGB[] = [IVORY, BONE, ROSE, ASH];
const INK = "rgb(150,143,134)";
const LINE = "rgb(214,207,196)";

/** How much of the scroll each cell waits before it starts moving. */
const STAGGER = 0.38;

interface Dot {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  /** Arc formations: where along the arc the cell settles, 0 at the origin. */
  s: number;
  d: number;
  curl: number;
  rgb: RGB;
  a: number;
  r: number;
}

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

const spriteCache = new Map<string, HTMLCanvasElement>();
function sprite(rgb: RGB) {
  const key = rgb.join(",");
  let c = spriteCache.get(key);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = 32;
  c.height = 32;
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, `rgba(${key},1)`);
    grad.addColorStop(0.34, `rgba(${key},0.95)`);
    grad.addColorStop(0.58, `rgba(${key},0.3)`);
    grad.addColorStop(1, `rgba(${key},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 32, 32);
  }
  spriteCache.set(key, c);
  return c;
}

type Extras = (ctx: CanvasRenderingContext2D, p: number) => void;

interface Layout {
  dots: Dot[];
  extras: Extras;
  /** Arc formations move cells along this curve instead of in straight lines. */
  arc?: (s: number) => [number, number];
}

function scatter(rand: () => number, W: number, H: number) {
  return [8 + rand() * (W - 16), 8 + rand() * (H - 16)] as const;
}

/** Cells gathered round cluster centres. */
function clusters(
  rand: () => number,
  W: number,
  H: number,
  centres: [number, number][],
  per: number,
  spread: number,
  tint: (k: number) => RGB,
): Dot[] {
  const dots: Dot[] = [];
  centres.forEach(([cx, cy], k) => {
    for (let i = 0; i < per; i++) {
      const [sx, sy] = scatter(rand, W, H);
      dots.push({
        sx,
        sy,
        tx: cx + gauss(rand) * spread,
        ty: cy + gauss(rand) * spread,
        s: 0,
        d: rand() * STAGGER,
        curl: gauss(rand) * 14,
        rgb: tint(k),
        a: 0.55 + rand() * 0.4,
        r: 1 + rand() * 0.6,
      });
    }
  });
  return dots;
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, align: CanvasTextAlign, alpha: number) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = INK;
  ctx.font = "500 10.5px Geist, system-ui, sans-serif";
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.fillText(text, x, y);
}

function layoutFor(spec: FormationSpec, W: number, H: number): Layout {
  const rand = mulberry32(0x5eed + spec.kind.length * 131 + W);
  switch (spec.kind) {
    case "ring": {
      // The audited loop, with one cluster per integrated repository.
      const R = Math.min(H * 0.4, 54);
      const cx = R + 12;
      const cy = H / 2;
      const centres = Array.from({ length: spec.count }, (_, k) => {
        const t = -Math.PI / 2 + (2 * Math.PI * k) / spec.count;
        return [cx + R * Math.cos(t), cy + R * Math.sin(t)] as [number, number];
      });
      return {
        dots: clusters(rand, W, H, centres, 11, 3, (k) => TINTS[k % TINTS.length]),
        extras: (ctx, p) => {
          ctx.globalAlpha = 0.16 * p * p;
          ctx.strokeStyle = LINE;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, R, 0, Math.PI * 2);
          ctx.stroke();
        },
      };
    }
    case "grid": {
      const cols = spec.count <= 12 ? spec.count : Math.ceil(spec.count / 3);
      const rows = Math.ceil(spec.count / cols);
      const gx = Math.min(30, (W - 24) / cols);
      const gy = 30;
      const x0 = 10 + gx / 2;
      const y0 = H / 2 - ((rows - 1) * gy) / 2;
      const centres = Array.from({ length: spec.count }, (_, k) => [x0 + (k % cols) * gx, y0 + Math.floor(k / cols) * gy] as [number, number]);
      return { dots: clusters(rand, W, H, centres, 7, 2.5, (k) => TINTS[(k * 7) % TINTS.length]), extras: () => {} };
    }
    case "hex": {
      const R = Math.min(H * 0.36, 48);
      const cx = R + 18;
      const cy = H / 2;
      const centres = Array.from({ length: spec.count }, (_, k) => {
        const t = -Math.PI / 2 + (2 * Math.PI * k) / spec.count;
        return [cx + R * Math.cos(t), cy + R * Math.sin(t)] as [number, number];
      });
      return { dots: clusters(rand, W, H, centres, 22, 4.8, (k) => TINTS[k % TINTS.length]), extras: () => {} };
    }
    case "trio": {
      const n = spec.labels.length;
      const step = Math.min(112, (W - 20) / n);
      const cy = H / 2 - 10;
      const centres = spec.labels.map((_, i) => [10 + step * (i + 0.5), cy] as [number, number]);
      return {
        dots: clusters(rand, W, H, centres, 36, 6.6, (k) => TINTS[k % TINTS.length]),
        extras: (ctx, p) => {
          spec.labels.forEach((text, i) => label(ctx, text, centres[i][0], cy + 30, "center", clamp01(p * 1.6 - 0.6)));
        },
      };
    }
    case "pubs": {
      // One column per year: filled dots for published work, open rings for work in review or in preparation.
      const dots: Dot[] = [];
      const colGap = 60;
      const x0 = 16;
      const base = H - 36;
      const gap = 22;
      spec.years.forEach((yr, j) => {
        const x = x0 + j * colGap;
        for (let k = 0; k < yr.published + yr.pending; k++) {
          const cy = base - k * gap;
          const open = k >= yr.published;
          for (let i = 0; i < 14; i++) {
            const [sx, sy] = scatter(rand, W, H);
            let tx: number;
            let ty: number;
            if (open) {
              const t = (2 * Math.PI * i) / 14 + rand() * 0.16;
              tx = x + Math.cos(t) * 6.6;
              ty = cy + Math.sin(t) * 6.6;
            } else {
              const t = rand() * Math.PI * 2;
              const rr = Math.sqrt(rand()) * 4.8;
              tx = x + Math.cos(t) * rr;
              ty = cy + Math.sin(t) * rr;
            }
            dots.push({
              sx,
              sy,
              tx,
              ty,
              s: 0,
              d: rand() * STAGGER,
              curl: gauss(rand) * 12,
              rgb: open ? ASH : IVORY,
              a: open ? 0.55 + rand() * 0.25 : 0.7 + rand() * 0.3,
              r: open ? 0.9 + rand() * 0.3 : 1 + rand() * 0.5,
            });
          }
        }
      });
      return {
        dots,
        extras: (ctx, p) => {
          spec.years.forEach((yr, j) => label(ctx, yr.year, x0 + j * colGap, base + 16, "center", clamp01(p * 1.6 - 0.6)));
        },
      };
    }
    case "arc": {
      // Beijing sits east of London, so the journey runs right to left, bowed north as the great circle is.
      const B: [number, number] = [W - 40, H * 0.66];
      const L: [number, number] = [40, H * 0.54];
      const C: [number, number] = [(B[0] + L[0]) / 2, H * 0.02];
      const at = (s: number): [number, number] => {
        const m = 1 - s;
        return [m * m * B[0] + 2 * m * s * C[0] + s * s * L[0], m * m * B[1] + 2 * m * s * C[1] + s * s * L[1]];
      };
      const dots: Dot[] = [];
      const N = 96;
      for (let i = 0; i < N; i++) {
        const s = (i + 0.5) / N;
        dots.push({
          sx: 0,
          sy: 0,
          tx: gauss(rand) * 1.6,
          ty: gauss(rand) * 1.6,
          s,
          d: rand() * STAGGER,
          curl: 0,
          rgb: TINTS[i % TINTS.length],
          a: 0.45 + rand() * 0.45,
          r: 0.9 + rand() * 0.5,
        });
      }
      return {
        dots,
        arc: at,
        extras: (ctx, p) => {
          const a = clamp01(p * 1.6 - 0.6);
          ctx.lineWidth = 1;
          ctx.globalAlpha = 0.5 * Math.min(1, p * 3);
          ctx.strokeStyle = LINE;
          ctx.beginPath();
          ctx.arc(B[0], B[1], 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 0.9 * a;
          ctx.strokeStyle = `rgb(${CINNABAR.join(",")})`;
          ctx.beginPath();
          ctx.arc(L[0], L[1], 4, 0, Math.PI * 2);
          ctx.stroke();
          label(ctx, spec.from, B[0] + 4, B[1] + 12, "right", Math.min(1, p * 3));
          label(ctx, spec.to, L[0] - 4, L[1] + 12, "left", a);
        },
      };
    }
  }
}

export interface Painter {
  resize: (w: number, h: number) => void;
  draw: (p: number) => void;
}

export function createPainter(canvas: HTMLCanvasElement, spec: FormationSpec): Painter {
  const ctx = canvas.getContext("2d");
  let w = 0;
  let h = 0;
  let dpr = 1;
  let layout: Layout | null = null;

  return {
    resize(nw, nh) {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(nw));
      h = Math.max(1, Math.round(nh));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      layout = layoutFor(spec, w, h);
    },
    draw(p) {
      if (!ctx || !layout) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const q of layout.dots) {
        const u = ease(clamp01((p - q.d) / (1 - STAGGER)));
        let x: number;
        let y: number;
        if (layout.arc) {
          // Released at the origin, each cell travels the arc to its own place on it.
          const [ax, ay] = layout.arc(q.s * u);
          x = ax + q.tx * u;
          y = ay + q.ty * u;
        } else {
          x = q.sx + (q.tx - q.sx) * u;
          y = q.sy + (q.ty - q.sy) * u;
          const dx = q.tx - q.sx;
          const dy = q.ty - q.sy;
          const len = Math.hypot(dx, dy) || 1;
          const bend = Math.sin(Math.PI * u) * q.curl;
          x += (-dy / len) * bend;
          y += (dx / len) * bend;
        }
        const fade = layout.arc ? Math.min(1, u * 4) : 0.14 + 0.86 * u;
        if (fade <= 0.01) continue;
        ctx.globalAlpha = q.a * fade;
        const r = q.r;
        ctx.drawImage(sprite(q.rgb), x - r * 2, y - r * 2, r * 4, r * 4);
      }
      layout.extras(ctx, p);
      ctx.globalAlpha = 1;
    },
  };
}
