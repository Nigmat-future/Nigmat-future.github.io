import type { Hint } from "./sim";

/** Copy for Plate III. */
const pct = (v: number) => (v * 100).toFixed(0);
const pct1 = (v: number) => (v * 100).toFixed(1);
const int = (n: number) => n.toLocaleString("en-US");

export const gateCopy = {
  kicker: "Plate III",
  title: "Gate the plasma cells",
  lede:
    "A marrow sample of 5,000 cells, each measured for four surface markers. Find the abnormal plasma cells in two gates, the way a flow cytometrist would: first every plasma cell, then the ones that have changed.",
  stepsLabel: "Gates",
  step1: "CD38 × CD138: every plasma cell",
  step1Body:
    "Plasma cells are bright for both markers. Click around them to place corners, then click the first corner to close the gate.",
  step2: "CD19 × CD56: the abnormal ones",
  step2Body:
    "Only cells inside the first gate appear here. Most normal plasma cells keep CD19 and lack CD56. Abnormal ones lose CD19, and often gain CD56.",
  step2Locked: "Close the first gate to open this plot.",
  stateOpen: (corners: number): string =>
    corners === 0 ? "not drawn" : `${corners} ${corners === 1 ? "corner" : "corners"}`,
  stateClosed: (share: number): string => `${pct1(share)}%`,
  toolsLabel: "Gate tools",
  undo: "Undo corner",
  close: "Close gate",
  clear: "Clear",
  expert: "Use expert gate",
  scoreBtn: "Score my gates",
  scoreLabel: "Score",
  yours: "Your gates",
  experts: "Expert gates",
  scoreLine: (count: number, purity: number, recovery: number): string =>
    `${int(count)} cells, purity ${pct(purity)}%, recovery ${pct(recovery)}%`,
  scoreNone: "Close both gates to score them.",
  hint: {
    empty: "Your two gates share no cells yet.",
    nk: "Most impurities are NK cells. They carry CD38 and bright CD56, like many abnormal plasma cells, but no CD138, so a tighter first gate keeps them out.",
    normal:
      "Normal plasma cells got into your final gate. Most of them keep CD19, so keep the second gate on the CD19-negative side.",
    normalNeg:
      "The normal plasma cells left in your gate are the minority that lost CD19. Two markers cannot separate them; real panels add more.",
    bLineage:
      "B-lineage cells got through. B-cell precursors and plasmablasts carry CD19, so they sit on the right of the second plot.",
    loose: "Your gates are loose: debris and other marrow cells got in.",
    cut1: "Your first gate cut off abnormal plasma cells. They often carry less CD38 than normal plasma cells, so the plasma cell island reaches further left than its brightest part.",
    cd56neg:
      "You missed abnormal plasma cells that lost CD19 without gaining CD56. A gate on CD19 loss alone catches them.",
    cut2: "Your second gate cut off part of the CD19-negative cells.",
    clean: "Clean gates, close to the expert's.",
  } as Record<Hint | "normalNeg", string>,
  truth: "Show true identities",
  newSample: "New sample",
  legend: {
    abn: "Abnormal plasma cells",
    normal: "Normal plasma cells",
    nk: "NK cells",
    bLin: "B cells, precursors, plasmablasts",
    other: "Other marrow cells and debris",
    expert: "Expert gate",
    density: "Brighter where cells are denser",
    inside: "Inside your gate",
  } as Record<"abn" | "normal" | "nk" | "bLin" | "other" | "expert" | "density" | "inside", string>,
  legendLabel: "Plot key",
  howTitle: "How the score works",
  howBody:
    "Purity is the share of cells in your final gate that are truly abnormal plasma cells. Recovery is the share of all abnormal plasma cells in the sample that made it through both gates. The expert gates are fixed shapes drawn for this model: plasma cells bright for CD38 and CD138, then every cell that lost CD19, whatever its CD56.",
  note:
    "Simulated events, not patient data. Real panels use eight or more markers, partly because normal plasma cells vary more than they do here.",
  canvasLabel:
    "Two flow cytometry plots of simulated marrow cells: CD38 against CD138 for all cells, and CD19 against CD56 for the cells inside the first gate.",
  plot1Head: "All cells",
  plot2Head: "Inside gate 1",
  plot2Empty: "Close gate 1 first",
  gate1Name: "Plasma cells",
  gate2Name: "Abnormal",
  status: (g1: number | null, g1Share: number, g2: number | null, g2Share: number): string =>
    [
      g1 === null ? "Gate 1 open." : `Gate 1: ${int(g1)} cells, ${pct1(g1Share)}% of all.`,
      g2 === null ? "Gate 2 open." : `Gate 2: ${int(g2)} cells, ${pct1(g2Share)}% of gate 1.`,
    ].join(" "),
};
