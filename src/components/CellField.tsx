import React, { useEffect, useRef } from "react";
import { cellStates, CINNABAR, FOCUS_STATE, markerGenes, pcaLayout, plateCopy } from "../data/atlas";
import type { Lang } from "../i18n/LanguageContext";

export type Embedding = "umap" | "pca";

interface CellFieldProps {
  lang: Lang;
  /** State highlighted from outside, such as the legend. Wins over the pointer. */
  focusId: string | null;
  /** Reports the state under the pointer so the legend can follow. */
  onHoverChange?: (id: string | null) => void;
  /** Element that receives the live coordinate readout. */
  readoutRef?: React.RefObject<HTMLSpanElement>;
  /** Element that receives the lasso summary. */
  lassoRef?: React.RefObject<HTMLSpanElement>;
  embedding: Embedding;
  /** "states" or a marker gene id. */
  colorBy: string;
}

type Pt = {
  s: number;
  tx: number;
  ty: number;
  px: number;
  py: number;
  ox: number;
  oy: number;
  size: number;
  alpha: number;
  ph: number;
  ph2: number;
  amp: number;
  sp: number;
  delay: number;
};

const ENTRANCE_S = 2.1;
const LENS_R = 84;
const PICK_R = 26;
const MORPH_MS = 1150;
const FADE_MS = 420;
const GENE_LEVELS = 7;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rand: () => number) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function buildPoints(): Pt[] {
  const rand = mulberry32(20261210);
  const pts: Pt[] = [];
  cellStates.forEach((state, si) => {
    const totalW = state.parts.reduce((a, p) => a + p.w, 0);
    const counts = state.parts.map((p) => Math.floor((state.count * p.w) / totalW));
    counts[0] += state.count - counts.reduce((a, b) => a + b, 0);
    state.parts.forEach((part, pi) => {
      for (let i = 0; i < counts[pi]; i++) {
        let x: number;
        let y: number;
        if (part.kind === "blob") {
          const gx = gauss(rand) * part.sx;
          const gy = gauss(rand) * part.sy;
          const r = (part.rot * Math.PI) / 180;
          x = part.x + gx * Math.cos(r) - gy * Math.sin(r);
          y = part.y + gx * Math.sin(r) + gy * Math.cos(r);
        } else {
          const t = rand();
          const mt = 1 - t;
          const [x0, y0] = part.p0;
          const [x1, y1] = part.p1;
          const [x2, y2] = part.p2;
          const bx = mt * mt * x0 + 2 * mt * t * x1 + t * t * x2;
          const by = mt * mt * y0 + 2 * mt * t * y1 + t * t * y2;
          const dx = 2 * mt * (x1 - x0) + 2 * t * (x2 - x1);
          const dy = 2 * mt * (y1 - y0) + 2 * t * (y2 - y1);
          const len = Math.hypot(dx, dy) || 1;
          const width = part.thick * (1 - part.taper * t);
          const off = gauss(rand) * width;
          const along = gauss(rand) * width * 0.4;
          x = bx + (-dy / len) * off + (dx / len) * along;
          y = by + (dx / len) * off + (dy / len) * along;
        }
        pts.push({
          s: si,
          tx: x,
          ty: y,
          px: x,
          py: y,
          ox: gauss(rand) * 0.6,
          oy: gauss(rand) * 0.6,
          size: 1.05 + rand() * 0.95 + (rand() < 0.035 ? 0.7 : 0),
          alpha: 0.38 + rand() * 0.52,
          ph: rand() * Math.PI * 2,
          ph2: rand() * Math.PI * 2,
          amp: 0.5 + rand() * 1.5,
          sp: 0.5 + rand() * 0.9,
          delay: si * 0.05 + rand() * 0.4,
        });
      }
    });
  });

  // PCA view: each state keeps its internal shape (so neighbours stay neighbours through the morph),
  // rescaled into the ellipse the PCA layout gives it.
  const prand = mulberry32(20261211);
  cellStates.forEach((state, si) => {
    const own = pts.filter((p) => p.s === si);
    const mx = own.reduce((a, p) => a + p.tx, 0) / own.length;
    const my = own.reduce((a, p) => a + p.ty, 0) / own.length;
    const sdx = Math.sqrt(own.reduce((a, p) => a + (p.tx - mx) ** 2, 0) / own.length) || 1;
    const sdy = Math.sqrt(own.reduce((a, p) => a + (p.ty - my) ** 2, 0) / own.length) || 1;
    const L = pcaLayout[state.id];
    const r = (L.rot * Math.PI) / 180;
    for (const p of own) {
      const u = (p.tx - mx) / sdx;
      const v = (p.ty - my) / sdy;
      const a = u * L.sx;
      const b = v * L.sy;
      p.px = L.x + a * Math.cos(r) - b * Math.sin(r) + gauss(prand) * 0.018;
      p.py = L.y + a * Math.sin(r) + b * Math.cos(r) + gauss(prand) * 0.018;
    }
  });
  return pts;
}

/** Simulated expression per gene, with dropout, as level 0 (not detected) to GENE_LEVELS - 1. */
function buildExpression(pts: Pt[]) {
  const rand = mulberry32(20261212);
  const out = new Map<string, { value: Float32Array; level: Uint8Array; order: Int32Array }>();
  for (const g of markerGenes) {
    const value = new Float32Array(pts.length);
    const level = new Uint8Array(pts.length);
    pts.forEach((p, i) => {
      const id = cellStates[p.s].id;
      const mean = g.mean[id] ?? 0.04;
      const detect = g.detect[id] ?? 0.03;
      let v = rand() < detect ? mean + gauss(rand) * 0.16 : 0;
      if (g.ambient && rand() < 0.35) v += g.ambient * rand() * 1.5;
      v = Math.max(0, Math.min(1, v));
      value[i] = v;
      level[i] = v <= 0.03 ? 0 : 1 + Math.min(GENE_LEVELS - 2, Math.floor(v * (GENE_LEVELS - 1)));
    });
    // Expressing cells are drawn last so they sit on top, as feature plots usually do.
    const order = Int32Array.from(pts.keys()).sort((a, b) => value[a] - value[b]);
    out.set(g.id, { value, level, order });
  }
  return out;
}

function makeSprite(rgb: [number, number, number]) {
  const c = document.createElement("canvas");
  const size = 48;
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  const [r, gg, b] = rgb;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(${r},${gg},${b},1)`);
  grad.addColorStop(0.32, `rgba(${r},${gg},${b},0.96)`);
  grad.addColorStop(0.55, `rgba(${r},${gg},${b},0.32)`);
  grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

/** Dim ash for undetected cells, then up through cinnabar to a pale hot tip. */
function rampColor(level: number): [number, number, number] {
  if (level === 0) return [104, 97, 90];
  const t = (level - 1) / (GENE_LEVELS - 2);
  const lo = [150, 84, 66];
  const mid = [222, 104, 76];
  const hi = [252, 172, 140];
  const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k)) as [number, number, number];
  return t < 0.6 ? mix(lo, mid, t / 0.6) : mix(mid, hi, (t - 0.6) / 0.4);
}

function easeOutQuart(x: number) {
  return 1 - Math.pow(1 - x, 4);
}
function easeInOutCubic(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function formatCoord(v: number) {
  const s = Math.abs(v).toFixed(2);
  return v < 0 ? `−${s}` : ` ${s}`;
}

function inPoly(x: number, y: number, poly: [number, number][]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export const CellField: React.FC<CellFieldProps> = ({
  lang,
  focusId,
  onHoverChange,
  readoutRef,
  lassoRef,
  embedding,
  colorBy,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const labelNameRef = useRef<HTMLSpanElement>(null);
  const labelCountRef = useRef<HTMLSpanElement>(null);
  const focusRef = useRef<string | null>(focusId);
  const langRef = useRef<Lang>(lang);
  const hoverCbRef = useRef(onHoverChange);
  const kickRef = useRef<() => void>(() => {});
  const relayoutRef = useRef<() => void>(() => {});
  const embedRef = useRef<(e: Embedding) => void>(() => {});
  const colorRef = useRef<(c: string) => void>(() => {});
  const summaryRef = useRef<() => void>(() => {});
  const initial = useRef({ embedding, colorBy });

  focusRef.current = focusId;
  langRef.current = lang;
  hoverCbRef.current = onHoverChange;

  useEffect(() => {
    kickRef.current();
  }, [focusId]);

  // Copy width changes with the language, so the free region for the plot moves.
  useEffect(() => {
    relayoutRef.current();
    summaryRef.current();
  }, [lang]);

  useEffect(() => {
    embedRef.current(embedding);
  }, [embedding]);

  useEffect(() => {
    colorRef.current(colorBy);
  }, [colorBy]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fineMQ = window.matchMedia("(pointer: fine)");
    const pts = buildPoints();
    const n = pts.length;
    const expression = buildExpression(pts);
    const sx = new Float32Array(n);
    const sy = new Float32Array(n);
    const dxs = new Float32Array(n);
    const dys = new Float32Array(n);
    const vis = new Float32Array(n);
    const byState = cellStates.map((_, si) => Int32Array.from(pts.flatMap((p, i) => (p.s === si ? [i] : []))));
    const sprites = cellStates.map((s) => makeSprite(s.tint));
    const focusIndex = cellStates.findIndex((s) => s.id === FOCUS_STATE);
    const focusSprite = makeSprite(CINNABAR);
    const ramp = Array.from({ length: GENE_LEVELS }, (_, lv) => makeSprite(rampColor(lv)));
    const emph = cellStates.map((_, i) => (i === focusIndex ? 1 : 0.8));
    const emphG = cellStates.map(() => 1);
    const boost = cellStates.map(() => 0);

    // Anchor each state's label on a real point near its centroid.
    const anchors = cellStates.map((_, si) => {
      let mx = 0;
      let my = 0;
      let c = 0;
      for (const p of pts) if (p.s === si) { mx += p.tx; my += p.ty; c++; }
      mx /= c || 1;
      my /= c || 1;
      let best = -1;
      let bestD = Infinity;
      pts.forEach((p, i) => {
        if (p.s !== si) return;
        const d = (p.tx - mx) ** 2 + (p.ty - my) ** 2;
        if (d < bestD) { bestD = d; best = i; }
      });
      return best;
    });

    let w = 0;
    let h = 0;
    let dpr = 1;
    let box = { cx: 0, cy: 0, kx: 1, ky: 1, left: 0 };
    let raf = 0;
    let running = false;
    let visible = true;
    let start = performance.now();
    let entranceDone = reduced;
    let labelAlpha = 0;
    const pointer = { x: 0, y: 0, active: false, touch: false, overPlot: false, lens: 0 };
    let hovered: number | null = null;
    let touchTimer = 0;

    const embed = {
      target: initial.current.embedding,
      mix: initial.current.embedding === "pca" ? 1 : 0,
      from: 0,
      to: 0,
      t0: 0,
      animating: false,
    };
    const color = { cur: initial.current.colorBy, prev: initial.current.colorBy, fade: 1, t0: 0 };
    const lasso = {
      drawing: false,
      path: [] as [number, number][],
      sel: null as Uint8Array | null,
      poly: null as [number, number][] | null,
      k: 0,
    };

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (w >= 960) {
        // Figure fills the free region: right of the copy, above the caption.
        const hero = canvas.closest(".hero");
        const plate = hero?.querySelector<HTMLElement>(".plate");
        const textEls = hero
          ? Array.from(hero.querySelectorAll<HTMLElement>(".hero__name, .hero__headline, .hero__lead"))
          : [];
        let textRight = w * 0.45;
        for (const el of textEls) {
          const range = document.createRange();
          range.selectNodeContents(el);
          const r = range.getBoundingClientRect();
          if (r.width > 0) textRight = Math.max(textRight, r.right - rect.left);
        }
        const left = Math.min(textRight + 56, w * 0.6);
        let right = w * 0.97;
        let bottom = Math.max(360, h - Math.max(300, h * 0.35));
        const inner = plate?.offsetParent as HTMLElement | null;
        if (plate && inner) {
          // Offsets ignore the entrance transform, so this is the caption's resting place.
          const plateTop = inner.offsetTop + plate.offsetTop;
          const plateRight = inner.offsetLeft + plate.offsetLeft + plate.offsetWidth;
          right = Math.min(w - 24, plateRight + Math.min(140, (w - plateRight) * 0.5));
          // Keep clear of the caption; the floor only bites on short windows.
          bottom = Math.max(360, plateTop - 40);
        }
        const top = 92;
        const halfW = (right - left) / 2;
        const halfH = (bottom - top) / 2;
        const ky = halfH * 0.94;
        const kx = Math.min(halfW * 0.94, ky * 1.4);
        box = { cx: left + halfW, cy: top + halfH, kx, ky, left };
      } else {
        const k = Math.min((w * 0.94) / 2, (h * 0.86) / 2);
        box = { cx: w / 2, cy: h * 0.5, kx: k * 0.95, ky: k * 0.86, left: 0 };
      }
    };

    const inPlot = (x: number, y: number) =>
      Math.abs(x - box.cx) <= box.kx * 1.15 && Math.abs(y - box.cy) <= box.ky * 1.15;

    const stateAt = (x: number, y: number): number | null => {
      let best = -1;
      let bestD = PICK_R * PICK_R;
      for (let i = 0; i < n; i++) {
        const dx = sx[i] - x;
        const dy = sy[i] - y;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = i; }
      }
      return best >= 0 ? pts[best].s : null;
    };

    const setHovered = (next: number | null) => {
      if (next === hovered) return;
      hovered = next;
      hoverCbRef.current?.(next === null ? null : cellStates[next].id);
    };

    const updateReadout = () => {
      const el = readoutRef?.current;
      if (!el) return;
      // Coordinates only mean something over the plot, not over the copy or the caption.
      if (!pointer.active || pointer.touch || !pointer.overPlot || lasso.sel || lasso.drawing) {
        el.dataset.on = "false";
        return;
      }
      const ux = ((pointer.x - box.cx) / box.kx) * 10;
      const uy = (-(pointer.y - box.cy) / box.ky) * 10;
      const axis = embed.target === "pca" ? "PC" : "UMAP";
      el.textContent = `${axis} 1 ${formatCoord(ux)}   ${axis} 2 ${formatCoord(uy)}`;
      el.dataset.on = "true";
    };

    /* ---------- Lasso ---------- */

    const writeSummary = () => {
      const el = lassoRef?.current;
      if (!el) return;
      const sel = lasso.sel;
      if (!sel) {
        // Empty it as well, so a screen reader does not find a stale summary later.
        el.textContent = "";
        el.dataset.on = "false";
        return;
      }
      const L = langRef.current;
      const ex = expression.get(color.cur);
      const counts = cellStates.map(() => 0);
      let total = 0;
      for (let i = 0; i < n; i++) if (sel[i]) { counts[pts[i].s]++; total++; }
      // Two states at most, one when a gene line follows, so the summary stays within two lines.
      const top = counts
        .map((c, si) => ({ si, share: c / total }))
        .sort((a, b) => b.share - a.share)
        .filter((x, k) => k === 0 || x.share >= 0.08)
        .slice(0, ex ? 1 : 2);
      const parts = top
        .map((x) => `${cellStates[x.si].label[L]} ${Math.round(x.share * 100)}%`)
        .join(L === "zh" ? "，" : ", ");
      let gene = "";
      if (ex) {
        let si = 0;
        let so = 0;
        let ni = 0;
        for (let i = 0; i < n; i++) {
          if (sel[i]) { si += ex.value[i]; ni++; } else so += ex.value[i];
        }
        gene = plateCopy.geneInside(color.cur, (si / Math.max(1, ni)).toFixed(2), (so / Math.max(1, n - ni)).toFixed(2))[L];
      }
      el.textContent = plateCopy.lassoed(total, parts, gene)[L];
      el.dataset.on = "true";
    };
    summaryRef.current = writeSummary;

    const clearLasso = () => {
      if (!lasso.sel && !lasso.drawing) return;
      lasso.sel = null;
      lasso.poly = null;
      lasso.drawing = false;
      writeSummary();
      updateReadout();
      redraw();
    };

    const finishLasso = () => {
      lasso.drawing = false;
      document.documentElement.classList.remove("is-lassoing");
      const path = lasso.path;
      let area = 0;
      for (let i = 0, j = path.length - 1; i < path.length; j = i++) area += path[j][0] * path[i][1] - path[i][0] * path[j][1];
      area = Math.abs(area) / 2;
      if (path.length < 6 || area < 500) {
        // A click, not a lasso: clear any selection.
        lasso.path = [];
        clearLasso();
        return;
      }
      const sel = new Uint8Array(n);
      let count = 0;
      for (let i = 0; i < n; i++) if (inPoly(sx[i], sy[i], path)) { sel[i] = 1; count++; }
      if (!count) {
        lasso.path = [];
        clearLasso();
        return;
      }
      lasso.sel = sel;
      lasso.poly = path;
      lasso.path = [];
      writeSummary();
      updateReadout();
      redraw();
    };

    /* ---------- Frame ---------- */

    const frame = (now: number) => {
      const t = (now - start) / 1000;
      const external = focusRef.current;
      const extIndex = external ? cellStates.findIndex((s) => s.id === external) : -1;
      const focus = extIndex >= 0 ? extIndex : hovered;

      if (!entranceDone && t > ENTRANCE_S + 0.8) entranceDone = true;

      const k = reduced ? 1 : 0.12;
      for (let i = 0; i < cellStates.length; i++) {
        let target: number;
        if (focus === null) target = i === focusIndex ? 1 : 0.8;
        else if (i === focus) target = 1;
        else target = i === focusIndex ? 0.5 : 0.24;
        emph[i] += (target - emph[i]) * k;
        emphG[i] += ((focus === null || focus === i ? 1 : 0.3) - emphG[i]) * k;
        boost[i] += ((focus === i ? 1 : 0) - boost[i]) * k;
      }
      pointer.lens += ((pointer.active && !pointer.touch && !lasso.drawing ? 1 : 0) - pointer.lens) * (reduced ? 1 : 0.1);
      lasso.k += ((lasso.sel ? 1 : 0) - lasso.k) * (reduced ? 1 : 0.16);

      if (embed.animating) {
        const u = Math.min(1, (now - embed.t0) / MORPH_MS);
        embed.mix = embed.from + (embed.to - embed.from) * easeInOutCubic(u);
        if (u >= 1) {
          embed.animating = false;
          placement.state = -1;
        }
      }
      if (color.fade < 1) color.fade = Math.min(1, (now - color.t0) / FADE_MS);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Positions: entrance, embedding, drift; then the lens only for drawing.
      const m = embed.mix;
      for (let i = 0; i < n; i++) {
        const p = pts[i];
        let prog = 1;
        if (!reduced) prog = Math.min(1, Math.max(0, (t - p.delay) / ENTRANCE_S));
        const ease = easeOutQuart(prog);
        const bx = p.tx + (p.px - p.tx) * m;
        const by = p.ty + (p.py - p.ty) * m;
        const nx = p.ox + (bx - p.ox) * ease;
        const ny = p.oy + (by - p.oy) * ease;
        let x = box.cx + nx * box.kx;
        let y = box.cy + ny * box.ky;
        if (!reduced) {
          x += Math.sin(t * 0.55 * p.sp + p.ph) * p.amp;
          y += Math.cos(t * 0.47 * p.sp + p.ph2) * p.amp;
        }
        sx[i] = x;
        sy[i] = y;
        if (pointer.lens > 0.01) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LENS_R * LENS_R) {
            const d = Math.sqrt(d2) || 1;
            const f = 1 - d / LENS_R;
            const push = f * f * 18 * pointer.lens;
            x += (dx / d) * push;
            y += (dy / d) * push;
          }
        }
        dxs[i] = x;
        dys[i] = y;
        vis[i] = Math.min(1, prog * 2.2);
      }

      const selDim = (i: number) => (lasso.k > 0.001 && lasso.sel ? 1 - lasso.k * (lasso.sel[i] ? 0 : 0.8) : 1);

      const drawStates = (mul: number) => {
        const drawState = (si: number) => {
          const sprite = si === focusIndex ? focusSprite : sprites[si];
          const e = emph[si];
          const grow = 1 + 0.35 * boost[si];
          const list = byState[si];
          for (let k2 = 0; k2 < list.length; k2++) {
            const i = list[k2];
            const p = pts[i];
            ctx.globalAlpha = p.alpha * e * vis[i] * mul * selDim(i);
            const r = p.size * grow;
            ctx.drawImage(sprite, dxs[i] - r * 2, dys[i] - r * 2, r * 4, r * 4);
          }
        };
        for (let si = 0; si < cellStates.length; si++) {
          if (si !== focusIndex && si !== focus) drawState(si);
        }
        if (focus !== null && focus !== focusIndex) drawState(focusIndex);
        drawState(focus ?? focusIndex);
      };

      const drawGene = (id: string, mul: number) => {
        const ex = expression.get(id);
        if (!ex) return;
        for (let k2 = 0; k2 < n; k2++) {
          const i = ex.order[k2];
          const p = pts[i];
          const lv = ex.level[i];
          const base = lv === 0 ? 0.3 : 0.5 + (0.5 * lv) / (GENE_LEVELS - 1);
          ctx.globalAlpha = Math.min(1, base * (0.75 + p.alpha * 0.3)) * emphG[p.s] * vis[i] * mul * selDim(i);
          const r = p.size * (1 + 0.35 * boost[p.s]) * (lv === 0 ? 0.85 : 1);
          ctx.drawImage(ramp[lv], dxs[i] - r * 2, dys[i] - r * 2, r * 4, r * 4);
        }
      };

      const drawMode = (mode: string, mul: number) => {
        if (mul <= 0.001) return;
        if (mode === "states") drawStates(mul);
        else drawGene(mode, mul);
      };
      if (color.fade < 1) drawMode(color.prev, 1 - color.fade);
      drawMode(color.cur, color.fade);

      // Lasso: the path while drawing, then the closed outline until the view changes.
      const path = lasso.drawing ? lasso.path : lasso.poly;
      if (path && path.length > 1) {
        ctx.globalAlpha = lasso.drawing ? 0.9 : 0.55 * lasso.k;
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = lasso.drawing ? "rgb(228,100,72)" : "rgb(238,233,223)";
        ctx.setLineDash(lasso.drawing ? [] : [3, 4]);
        ctx.beginPath();
        path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        if (!lasso.drawing) ctx.closePath();
        ctx.stroke();
        if (lasso.drawing && path.length > 2) {
          ctx.setLineDash([3, 4]);
          ctx.globalAlpha = 0.45;
          ctx.beginPath();
          ctx.moveTo(path[path.length - 1][0], path[path.length - 1][1]);
          ctx.lineTo(path[0][0], path[0][1]);
          ctx.stroke();
          ctx.globalAlpha = 0.06;
          ctx.fillStyle = "rgb(228,100,72)";
          ctx.beginPath();
          path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
          ctx.closePath();
          ctx.fill();
        }
        ctx.setLineDash([]);
      }

      // Axis key, bottom left of the plot.
      const axisAlpha = reduced ? 1 : Math.min(1, Math.max(0, (t - 0.9) / 1.2));
      if (axisAlpha > 0) {
        const ox = Math.max(26, box.cx - box.kx * 0.98);
        const oy = Math.min(h - 26, box.cy + box.ky * 0.98);
        const len = 38;
        // The labels swap at the midpoint of the morph and dip while they do.
        const swap = Math.abs(m - 0.5) * 2;
        const axis = m > 0.5 ? "PC" : "UMAP";
        ctx.globalAlpha = 0.55 * axisAlpha;
        ctx.strokeStyle = "rgb(214,207,196)";
        ctx.fillStyle = "rgb(214,207,196)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ox, oy - len);
        ctx.lineTo(ox, oy);
        ctx.lineTo(ox + len, oy);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ox + len + 4, oy);
        ctx.lineTo(ox + len - 2, oy - 3);
        ctx.lineTo(ox + len - 2, oy + 3);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(ox, oy - len - 4);
        ctx.lineTo(ox - 3, oy - len + 2);
        ctx.lineTo(ox + 3, oy - len + 2);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 0.55 * axisAlpha * (embed.animating ? swap : 1);
        ctx.font = "500 10px Geist, system-ui, sans-serif";
        ctx.textBaseline = "top";
        ctx.fillText(`${axis} 1`, ox, oy + 7);
        ctx.save();
        ctx.translate(ox - 7, oy);
        ctx.rotate(-Math.PI / 2);
        ctx.textBaseline = "bottom";
        ctx.fillText(`${axis} 2`, 0, 0);
        ctx.restore();
      }

      // Color key for a gene, bottom right of the plot, as a feature plot carries one.
      const drawKey = (id: string, a: number) => {
        if (a <= 0.01 || !expression.has(id)) return;
        const x1 = Math.min(w - 26, box.cx + box.kx * 0.98);
        const y = Math.min(h - 26, box.cy + box.ky * 0.98);
        const bw = 72;
        const grad = ctx.createLinearGradient(x1 - bw, 0, x1, 0);
        for (let lv = 0; lv < GENE_LEVELS; lv++) {
          const [r, g, b] = rampColor(lv);
          grad.addColorStop(lv / (GENE_LEVELS - 1), `rgb(${r},${g},${b})`);
        }
        ctx.globalAlpha = 0.9 * a * axisAlpha;
        ctx.fillStyle = grad;
        ctx.fillRect(x1 - bw, y - 2, bw, 4);
        ctx.globalAlpha = 0.7 * a * axisAlpha;
        ctx.fillStyle = "rgb(214,207,196)";
        ctx.font = "italic 400 13px Newsreader, Georgia, serif";
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        ctx.fillText(id, x1, y - 7);
        ctx.font = "500 10px Geist, system-ui, sans-serif";
        ctx.textBaseline = "top";
        ctx.textAlign = "left";
        ctx.fillText(langRef.current === "zh" ? "低" : "low", x1 - bw, y + 7);
        ctx.textAlign = "right";
        ctx.fillText(langRef.current === "zh" ? "高" : "high", x1, y + 7);
        ctx.textAlign = "left";
      };
      if (color.fade < 1) drawKey(color.prev, 1 - color.fade);
      drawKey(color.cur, color.fade);

      // Annotation: ring on the population plus a leader to the DOM label.
      // The resting label belongs to the state view; a feature plot stays unlabelled until pointed at.
      const resting = entranceDone && !lasso.sel && color.cur === "states" ? focusIndex : null;
      const labelState = lasso.drawing ? null : focus ?? resting;
      const targetLabel = labelState === null ? 0 : 1;
      labelAlpha += (targetLabel - labelAlpha) * (reduced ? 1 : 0.14);
      const label = labelRef.current;
      if (label && labelState !== null) {
        const st = cellStates[labelState];
        const name = st.label[langRef.current];
        const count = langRef.current === "zh"
          ? `${st.count.toLocaleString("en-US")} 个细胞`
          : `${st.count.toLocaleString("en-US")} cells`;
        let textChanged = false;
        if (labelNameRef.current && labelNameRef.current.textContent !== name) {
          labelNameRef.current.textContent = name;
          textChanged = true;
        }
        if (labelCountRef.current && labelCountRef.current.textContent !== count) {
          labelCountRef.current.textContent = count;
          textChanged = true;
        }
        const ai = anchors[labelState];
        const axp = sx[ai];
        const ayp = sy[ai];
        const lw = label.offsetWidth || 170;
        const lh = label.offsetHeight || 44;
        if (placement.state !== labelState || textChanged || placement.w !== w) {
          placement = choosePlacement(labelState, axp, ayp, lw, lh);
        }
        const lx = axp + placement.ox;
        const ly = ayp + placement.oy;
        const right = placement.ox > 0;
        const ex = right ? lx : lx + lw;
        const ey = Math.min(ly + lh - 10, Math.max(ly + 10, ayp));
        const ang = Math.atan2(ey - ayp, ex - axp);
        ctx.globalAlpha = 0.85 * labelAlpha;
        ctx.strokeStyle = labelState === focusIndex ? "rgb(228,100,72)" : "rgb(238,233,223)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(axp, ayp, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(axp + Math.cos(ang) * 9, ayp + Math.sin(ang) * 9);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        label.style.transform = `translate3d(${Math.round(lx)}px, ${Math.round(ly)}px, 0)`;
        label.style.opacity = String(labelAlpha);
        label.dataset.focus = labelState === focusIndex ? "true" : "false";
      } else if (label) {
        label.style.opacity = String(labelAlpha);
      }
      ctx.globalAlpha = 1;
    };

    // Put the label where it covers the fewest cells and stays on the canvas.
    let placement = { state: -1, w: 0, ox: 34, oy: -60 };
    const choosePlacement = (si: number, ax: number, ay: number, lw: number, lh: number) => {
      const gap = 34;
      const cands = [
        { ox: gap, oy: -gap - lh },
        { ox: -gap - lw, oy: -gap - lh },
        { ox: gap, oy: gap },
        { ox: -gap - lw, oy: gap },
        { ox: gap + 12, oy: -lh / 2 },
        { ox: -gap - 12 - lw, oy: -lh / 2 },
      ];
      let best = cands[0];
      let bestScore = Infinity;
      for (const c of cands) {
        const x0 = ax + c.ox - 8;
        const y0 = ay + c.oy - 8;
        const x1 = x0 + lw + 16;
        const y1 = y0 + lh + 16;
        let score = 0;
        if (x0 < 8 || y0 < 8 || x1 > w - 8 || y1 > h - 8) score += 10000;
        if (w >= 960 && x0 < box.left) score += 2000;
        for (let i = 0; i < n; i++) {
          if (sx[i] > x0 && sx[i] < x1 && sy[i] > y0 && sy[i] < y1) score += pts[i].s === si ? 3 : 1;
        }
        if (score < bestScore) {
          bestScore = score;
          best = c;
        }
      }
      return { state: si, w, ox: best.ox, oy: best.oy };
    };

    const loop = (now: number) => {
      frame(now);
      if (running) raf = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (running || reduced) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stopLoop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    const redraw = () => {
      if (reduced) frame(performance.now());
    };
    kickRef.current = () => {
      if (reduced) frame(performance.now());
    };
    relayoutRef.current = () => {
      // Wait a frame so the new language has been laid out before measuring.
      requestAnimationFrame(() => {
        layout();
        placement.state = -1;
        if (reduced || !running) frame(performance.now());
      });
    };
    embedRef.current = (next) => {
      if (next === embed.target) return;
      embed.target = next;
      lasso.poly = null;
      const to = next === "pca" ? 1 : 0;
      if (reduced) {
        embed.mix = to;
        embed.animating = false;
        placement.state = -1;
      } else {
        embed.from = embed.mix;
        embed.to = to;
        embed.t0 = performance.now();
        embed.animating = true;
      }
      updateReadout();
      if (reduced || !running) frame(performance.now());
    };
    colorRef.current = (next) => {
      if (next === color.cur) return;
      color.prev = color.cur;
      color.cur = next;
      color.t0 = performance.now();
      color.fade = reduced ? 1 : 0;
      writeSummary();
      if (reduced || !running) frame(performance.now());
    };

    const local = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top, rect };
    };

    const onMove = (e: PointerEvent) => {
      const { x, y, rect } = local(e);
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      if (e.pointerType === "touch") return;
      if (lasso.drawing && e.buttons === 0) {
        // The button came up outside the window, where no pointerup reaches us.
        finishLasso();
      }
      if (lasso.drawing) {
        const last = lasso.path[lasso.path.length - 1];
        if (!last || Math.hypot(x - last[0], y - last[1]) > 3) lasso.path.push([x, y]);
        pointer.x = x;
        pointer.y = y;
        redraw();
        return;
      }
      pointer.touch = false;
      pointer.active = inside;
      pointer.x = x;
      pointer.y = y;
      pointer.overPlot = inside && e.target === canvas && inPlot(x, y);
      setHovered(inside ? stateAt(x, y) : null);
      canvas.style.cursor = fineMQ.matches && pointer.overPlot ? "crosshair" : "";
      updateReadout();
      redraw();
    };
    const onDown = (e: PointerEvent) => {
      const { x, y, rect } = local(e);
      if (e.pointerType !== "touch") {
        // Lasso: fine pointers only, starting on the plot itself rather than on the copy or controls.
        if (e.button !== 0 || !fineMQ.matches || e.target !== canvas) return;
        if (!inPlot(x, y)) {
          clearLasso();
          return;
        }
        lasso.drawing = true;
        lasso.path = [[x, y]];
        lasso.poly = null;
        document.documentElement.classList.add("is-lassoing");
        setHovered(null);
        updateReadout();
        redraw();
        return;
      }
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      pointer.touch = true;
      pointer.active = true;
      pointer.x = x;
      pointer.y = y;
      setHovered(stateAt(x, y));
      updateReadout();
      window.clearTimeout(touchTimer);
      touchTimer = window.setTimeout(() => {
        pointer.active = false;
        setHovered(null);
        redraw();
      }, 2600);
      redraw();
    };
    const onUp = () => {
      if (lasso.drawing) finishLasso();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") clearLasso();
    };
    const onLeave = () => {
      pointer.active = false;
      setHovered(null);
      updateReadout();
      redraw();
    };

    layout();
    if (reduced) frame(performance.now());

    const ro = new ResizeObserver(() => {
      layout();
      if (reduced || !running) frame(performance.now());
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !document.hidden) startLoop();
        else stopLoop();
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    const onVis = () => {
      if (document.hidden) stopLoop();
      else if (visible) startLoop();
    };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("keydown", onKey);
    document.documentElement.addEventListener("pointerleave", onLeave);

    // Fonts change the copy width; the CJK serif only arrives after a language switch.
    const onFontsLoaded = () => {
      layout();
      placement.state = -1;
      if (reduced || !running) frame(performance.now());
    };
    document.fonts?.ready.then(onFontsLoaded);
    document.fonts?.addEventListener?.("loadingdone", onFontsLoaded);

    start = performance.now();
    startLoop();

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      window.clearTimeout(touchTimer);
      document.documentElement.classList.remove("is-lassoing");
      document.removeEventListener("visibilitychange", onVis);
      document.fonts?.removeEventListener?.("loadingdone", onFontsLoaded);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [readoutRef, lassoRef]);

  return (
    <div className="cell-field" aria-hidden="true">
      <canvas ref={canvasRef} className="cell-field__canvas" />
      <div ref={labelRef} className="cell-field__label" style={{ opacity: 0 }}>
        <span ref={labelNameRef} className="cell-field__label-name" />
        <span ref={labelCountRef} className="cell-field__label-count num" />
      </div>
    </div>
  );
};
