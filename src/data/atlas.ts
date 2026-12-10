import type { Localized } from "./profile";

/**
 * Hand-placed layout for the hero plate. It imitates the shape of a UMAP from a
 * myeloma marrow niche; every point is simulated and the caption says so.
 * Coordinates are normalized to [-1, 1] with y pointing down.
 */

export type Blob = {
  kind: "blob";
  x: number;
  y: number;
  sx: number;
  sy: number;
  rot: number; // degrees
  w: number; // share of the state's cells
};

export type Arc = {
  kind: "arc";
  p0: [number, number];
  p1: [number, number];
  p2: [number, number];
  thick: number;
  taper: number; // 0 keeps the width, 1 pinches the far end
  w: number;
};

export interface CellState {
  id: string;
  label: Localized;
  count: number;
  tint: [number, number, number];
  parts: (Blob | Arc)[];
}

const IVORY: [number, number, number] = [238, 233, 223];
const BONE: [number, number, number] = [226, 219, 205];
const ASH: [number, number, number] = [214, 214, 208];
const ROSE: [number, number, number] = [232, 214, 204];

export const CINNABAR: [number, number, number] = [228, 100, 72];

/** The population the page is about: CD8+ T cells restored by CD73 blockade. */
export const FOCUS_STATE = "cd8act";

export const cellStates: CellState[] = [
  {
    id: "plasma",
    label: { en: "Malignant plasma cells", zh: "恶性浆细胞" },
    count: 1270,
    tint: IVORY,
    parts: [
      { kind: "blob", x: 0.33, y: -0.1, sx: 0.17, sy: 0.115, rot: 24, w: 0.46 },
      { kind: "blob", x: 0.52, y: 0.06, sx: 0.12, sy: 0.095, rot: -12, w: 0.34 },
      { kind: "blob", x: 0.24, y: 0.1, sx: 0.075, sy: 0.065, rot: 0, w: 0.2 },
    ],
  },
  {
    id: "ery",
    label: { en: "Erythroid progenitors", zh: "红系祖细胞" },
    count: 600,
    tint: ROSE,
    parts: [
      { kind: "arc", p0: [-0.9, -0.02], p1: [-0.5, 0.2], p2: [-0.62, 0.8], thick: 0.055, taper: 0.55, w: 0.82 },
      { kind: "blob", x: -0.88, y: -0.04, sx: 0.06, sy: 0.05, rot: 0, w: 0.18 },
    ],
  },
  {
    id: "cd4",
    label: { en: "CD4⁺ T cells", zh: "CD4⁺ T 细胞" },
    count: 420,
    tint: ASH,
    parts: [
      { kind: "blob", x: -0.6, y: -0.34, sx: 0.11, sy: 0.075, rot: -18, w: 1 },
    ],
  },
  {
    id: "cd8act",
    label: { en: "CD8⁺ T cells, activated", zh: "活化 CD8⁺ T 细胞" },
    count: 430,
    tint: CINNABAR,
    parts: [
      { kind: "arc", p0: [-0.47, -0.45], p1: [-0.3, -0.66], p2: [-0.1, -0.62], thick: 0.05, taper: 0.1, w: 0.75 },
      { kind: "blob", x: -0.42, y: -0.48, sx: 0.06, sy: 0.05, rot: 0, w: 0.25 },
    ],
  },
  {
    id: "cd8ex",
    label: { en: "CD8⁺ T cells, exhausted", zh: "耗竭 CD8⁺ T 细胞" },
    count: 300,
    tint: ASH,
    parts: [
      { kind: "arc", p0: [-0.08, -0.62], p1: [0.04, -0.62], p2: [0.16, -0.76], thick: 0.04, taper: 0.2, w: 0.6 },
      { kind: "blob", x: 0.19, y: -0.78, sx: 0.06, sy: 0.045, rot: 20, w: 0.4 },
    ],
  },
  {
    id: "nk",
    label: { en: "NK cells", zh: "NK 细胞" },
    count: 240,
    tint: ASH,
    parts: [{ kind: "blob", x: -0.56, y: -0.76, sx: 0.07, sy: 0.05, rot: 12, w: 1 }],
  },
  {
    id: "bcell",
    label: { en: "B cells", zh: "B 细胞" },
    count: 280,
    tint: BONE,
    parts: [{ kind: "blob", x: 0.76, y: -0.5, sx: 0.075, sy: 0.06, rot: -30, w: 1 }],
  },
  {
    id: "mono",
    label: { en: "Monocytes", zh: "单核细胞" },
    count: 360,
    tint: BONE,
    parts: [{ kind: "blob", x: -0.16, y: 0.5, sx: 0.085, sy: 0.07, rot: 10, w: 1 }],
  },
  {
    id: "macro",
    label: { en: "Macrophages", zh: "巨噬细胞" },
    count: 300,
    tint: BONE,
    parts: [
      { kind: "arc", p0: [-0.08, 0.56], p1: [0.06, 0.74], p2: [0.22, 0.7], thick: 0.045, taper: 0, w: 0.7 },
      { kind: "blob", x: 0.25, y: 0.69, sx: 0.05, sy: 0.04, rot: 0, w: 0.3 },
    ],
  },
];

export const TOTAL_CELLS = cellStates.reduce((sum, s) => sum + s.count, 0);

/* ---------- Plate I views ---------- */

/**
 * Where each state sits in a PCA view of the same cells (normalized space, y down).
 * PCA is linear, so the T and NK states pile on top of each other here; the UMAP pulls them apart.
 */
export const pcaLayout: Record<string, { x: number; y: number; sx: number; sy: number; rot: number }> = {
  plasma: { x: 0.5, y: 0.02, sx: 0.17, sy: 0.15, rot: 15 },
  ery: { x: -0.58, y: 0.38, sx: 0.1, sy: 0.22, rot: -28 },
  cd4: { x: -0.06, y: -0.4, sx: 0.11, sy: 0.08, rot: 0 },
  cd8act: { x: 0.02, y: -0.47, sx: 0.1, sy: 0.08, rot: 10 },
  cd8ex: { x: 0.1, y: -0.5, sx: 0.09, sy: 0.07, rot: 10 },
  nk: { x: -0.06, y: -0.56, sx: 0.08, sy: 0.06, rot: 0 },
  bcell: { x: 0.36, y: -0.32, sx: 0.08, sy: 0.07, rot: 0 },
  mono: { x: -0.3, y: 0.06, sx: 0.1, sy: 0.09, rot: 0 },
  macro: { x: -0.17, y: 0.2, sx: 0.11, sy: 0.09, rot: 20 },
};

/** Textbook marker genes. Expression is simulated per state, with scRNA-style dropout. */
export interface MarkerGene {
  id: string;
  note: Localized;
  /** Mean scaled expression where detected, by state id (0 to 1). */
  mean: Record<string, number>;
  /** Share of cells with any detected expression, by state id. */
  detect: Record<string, number>;
  /** Low background in every cell, as ambient RNA gives in real marrow data. */
  ambient?: number;
}

export const markerGenes: MarkerGene[] = [
  {
    id: "SDC1",
    note: { en: "SDC1 encodes CD138, the classic plasma cell marker.", zh: "SDC1 编码 CD138，经典的浆细胞标志物。" },
    mean: { plasma: 0.82 },
    detect: { plasma: 0.95 },
  },
  {
    id: "GZMB",
    note: { en: "GZMB is granzyme B, carried by cytotoxic T and NK cells.", zh: "GZMB 即颗粒酶 B，见于细胞毒性 T 细胞与 NK 细胞。" },
    mean: { cd8act: 0.75, nk: 0.88, cd8ex: 0.45, cd4: 0.1 },
    detect: { cd8act: 0.88, nk: 0.95, cd8ex: 0.6, cd4: 0.06 },
  },
  {
    id: "PDCD1",
    note: { en: "PDCD1 encodes PD-1, high on exhausted T cells.", zh: "PDCD1 编码 PD-1，在耗竭 T 细胞上高表达。" },
    mean: { cd8ex: 0.78, cd8act: 0.32, cd4: 0.18 },
    detect: { cd8ex: 0.85, cd8act: 0.4, cd4: 0.2 },
  },
  {
    id: "CD14",
    note: { en: "CD14 marks classical monocytes.", zh: "CD14 标记经典单核细胞。" },
    mean: { mono: 0.85, macro: 0.45 },
    detect: { mono: 0.95, macro: 0.65 },
  },
  {
    id: "HBB",
    note: { en: "HBB encodes β-globin; the faint signal everywhere is ambient RNA.", zh: "HBB 编码 β 珠蛋白；其他细胞里的微弱信号来自游离 RNA。" },
    mean: { ery: 0.95 },
    detect: { ery: 0.99 },
    ambient: 0.12,
  },
];

export const plateCopy = {
  views: { en: "Embedding", zh: "嵌入方式" } as Localized,
  color: { en: "Color", zh: "着色" } as Localized,
  states: { en: "States", zh: "状态" } as Localized,
  lassoed: (n: number, parts: string, gene: string): Localized => ({
    en: `${n.toLocaleString("en-US")} cells lassoed: ${parts}.${gene}`,
    zh: `圈选 ${n.toLocaleString("en-US")} 个细胞：${parts}。${gene}`,
  }),
  // No-break spaces keep each number with its word when the line wraps.
  geneInside: (id: string, inside: string, outside: string): Localized => ({
    en: ` ${id} mean ${inside} inside, ${outside} outside.`,
    zh: `${id} 平均表达：圈内 ${inside}，圈外 ${outside}。`,
  }),
};
