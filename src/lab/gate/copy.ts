import type { Hint } from "./sim";

/** Copy for Plate III. */
const pct = (v: number) => (v * 100).toFixed(0);
const pct1 = (v: number) => (v * 100).toFixed(1);
const int = (n: number) => n.toLocaleString("en-US");

export const gateCopy = {
  kicker: "Plate III",
  title: "Gate the plasma cells",
  lede: "A marrow sample of 5,000 cells, each measured for four surface markers. Find the abnormal plasma cells in two gates, the way a flow cytometrist would: first every plasma cell, then the ones that have changed.",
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
  note: "Simulated events, not patient data. Real panels use eight or more markers, partly because normal plasma cells vary more than they do here.",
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

export const gateZh: typeof gateCopy = {
  kicker: "图版 III",
  title: "浆细胞圈门",
  lede: "在 5,000 个模拟细胞中先圈出浆细胞，再找出异常群体。试试自己的边界与参考结果有何不同。",
  stepsLabel: "圈门",
  step1: "CD38 × CD138 · 全部浆细胞",
  step1Body: "点击散点图添加顶点，再点击起点闭合。",
  step2: "CD19 × CD56 · 异常浆细胞",
  step2Body: "这里只显示第一个门内的细胞。观察两个标志物的分布，选出异常群体。",
  step2Locked: "完成第一个门后解锁。",
  stateOpen: (n) => (n ? n + " 个顶点" : "尚未绘制"),
  stateClosed: (v) => pct1(v) + "%",
  toolsLabel: "圈门工具",
  undo: "撤销顶点",
  close: "闭合",
  clear: "清除",
  expert: "使用参考门",
  scoreBtn: "查看得分",
  scoreLabel: "评分",
  yours: "你的结果",
  experts: "参考结果",
  scoreLine: (n, p, r) => `${int(n)} 个细胞，纯度 ${pct(p)}%，回收率 ${pct(r)}%`,
  scoreNone: "请先闭合两个门。",
  hint: {
    empty: "两个门内暂无共同细胞。",
    nk: "混入的细胞主要来自 NK 群体。",
    normal: "选区中包含正常浆细胞。",
    normalNeg: "部分正常浆细胞也会缺失 CD19，两个指标无法将它们完全区分。",
    bLineage: "选区包含 B 细胞谱系。",
    loose: "选区过大，包含碎片和其他骨髓细胞。",
    cut1: "第一个门遗漏了部分异常浆细胞。",
    cd56neg: "仍有部分异常浆细胞没有被选中。",
    cut2: "第二个门遗漏了部分 CD19 阴性细胞。",
    clean: "圈选与参考结果接近。",
  },
  truth: "查看真实类别",
  newSample: "更换样本",
  legend: {
    abn: "异常浆细胞",
    normal: "正常浆细胞",
    nk: "NK 细胞",
    bLin: "B 细胞、前体和浆母细胞",
    other: "其他骨髓细胞与碎片",
    expert: "参考门",
    density: "越亮表示细胞越密集",
    inside: "选区内",
  },
  legendLabel: "图例",
  howTitle: "如何评分？",
  howBody:
    "纯度表示选区内真正异常的浆细胞占比。回收率表示全部异常浆细胞中，最终被选中的比例。参考门为这个模拟模型预设的形状。",
  note: "仅含模拟数据，实际检测更复杂。",
  canvasLabel: "两张模拟骨髓流式散点图",
  plot1Head: "全部细胞",
  plot2Head: "门 1 内",
  plot2Empty: "请先闭合门 1",
  gate1Name: "浆细胞",
  gate2Name: "异常",
  status: (n1, s1, n2, s2) =>
    (n1 === null ? "门 1 未闭合。" : `门 1 选中 ${int(n1)} 个细胞，占全部的 ${pct1(s1)}%。`) +
    (n2 === null ? "门 2 未闭合。" : `门 2 选中 ${int(n2)} 个细胞，占门 1 的 ${pct1(s2)}%。`),
};
