import type { Localized } from "../../data/profile";
import type { Hint } from "./sim";

/** Copy for Plate III. */
const pct = (v: number) => (v * 100).toFixed(0);
const pct1 = (v: number) => (v * 100).toFixed(1);
const int = (n: number) => n.toLocaleString("en-US");

export const gateCopy = {
  kicker: { en: "Plate III", zh: "图版 III" } as Localized,
  title: { en: "Gate the plasma cells", zh: "圈出浆细胞" } as Localized,
  lede: {
    en: "A marrow sample of 5,000 cells, each measured for four surface markers. Find the abnormal plasma cells in two gates, the way a flow cytometrist would: first every plasma cell, then the ones that have changed.",
    zh: "一份骨髓样本，5,000 个细胞，每个细胞测了四个表面标志物。像流式分析那样分两步设门：先圈出所有浆细胞，再从中找出发生了改变的那一群。",
  } as Localized,
  stepsLabel: { en: "Gates", zh: "设门" } as Localized,
  step1: { en: "CD38 × CD138: every plasma cell", zh: "CD38 × CD138：全部浆细胞" } as Localized,
  step1Body: {
    en: "Plasma cells are bright for both markers. Click around them to place corners, then click the first corner to close the gate.",
    zh: "浆细胞两个标志物都很亮。在它们周围点击放下顶点，再点回第一个顶点，门就闭合了。",
  } as Localized,
  step2: { en: "CD19 × CD56: the abnormal ones", zh: "CD19 × CD56：异常的那一群" } as Localized,
  step2Body: {
    en: "Only cells inside the first gate appear here. Most normal plasma cells keep CD19 and lack CD56. Abnormal ones lose CD19, and often gain CD56.",
    zh: "这里只显示第一个门里的细胞。正常浆细胞大多保留 CD19、不表达 CD56；异常浆细胞丢失 CD19，而且常常获得 CD56。",
  } as Localized,
  step2Locked: { en: "Close the first gate to open this plot.", zh: "先闭合第一个门，这张图才会出现细胞。" } as Localized,
  stateOpen: (corners: number): Localized => ({
    en: corners === 0 ? "not drawn" : `${corners} ${corners === 1 ? "corner" : "corners"}`,
    zh: corners === 0 ? "未画" : `${corners} 个顶点`,
  }),
  stateClosed: (share: number): Localized => ({ en: `${pct1(share)}%`, zh: `${pct1(share)}%` }),
  toolsLabel: { en: "Gate tools", zh: "设门工具" } as Localized,
  undo: { en: "Undo corner", zh: "撤销顶点" } as Localized,
  close: { en: "Close gate", zh: "闭合" } as Localized,
  clear: { en: "Clear", zh: "清除" } as Localized,
  expert: { en: "Use expert gate", zh: "用专家的门" } as Localized,
  scoreBtn: { en: "Score my gates", zh: "给我的门打分" } as Localized,
  scoreLabel: { en: "Score", zh: "得分" } as Localized,
  yours: { en: "Your gates", zh: "你的门" } as Localized,
  experts: { en: "Expert gates", zh: "专家的门" } as Localized,
  scoreLine: (count: number, purity: number, recovery: number): Localized => ({
    en: `${int(count)} cells, purity ${pct(purity)}%, recovery ${pct(recovery)}%`,
    zh: `${int(count)} 个细胞，纯度 ${pct(purity)}%，回收率 ${pct(recovery)}%`,
  }),
  scoreNone: { en: "Close both gates to score them.", zh: "两个门都闭合后才能计分。" } as Localized,
  hint: {
    empty: { en: "Your two gates share no cells yet.", zh: "两个门目前没有共同的细胞。" },
    nk: {
      en: "Most impurities are NK cells. They carry CD38 and bright CD56, like many abnormal plasma cells, but no CD138, so a tighter first gate keeps them out.",
      zh: "混进来的主要是 NK 细胞。它们和很多异常浆细胞一样表达 CD38、CD56 很亮，但不表达 CD138；把第一个门收紧就能挡住它们。",
    },
    normal: {
      en: "Normal plasma cells got into your final gate. Most of them keep CD19, so keep the second gate on the CD19-negative side.",
      zh: "最后的门里混进了正常浆细胞。它们大多保留 CD19，所以第二个门只留在 CD19 阴性那一侧。",
    },
    normalNeg: {
      en: "The normal plasma cells left in your gate are the minority that lost CD19. Two markers cannot separate them; real panels add more.",
      zh: "门里剩下的正常浆细胞，属于少数也丢失了 CD19 的那一部分。只靠两个标志物分不开它们，真实的检测面板会再加标志物。",
    },
    bLineage: {
      en: "B-lineage cells got through. B-cell precursors and plasmablasts carry CD19, so they sit on the right of the second plot.",
      zh: "B 系细胞混了进来。B 前体细胞和浆母细胞表达 CD19，在第二张图里位于右侧。",
    },
    loose: {
      en: "Your gates are loose: debris and other marrow cells got in.",
      zh: "门画得太松，碎片和其他骨髓细胞混了进来。",
    },
    cut1: {
      en: "Your first gate cut off abnormal plasma cells. They often carry less CD38 than normal plasma cells, so the plasma cell island reaches further left than its brightest part.",
      zh: "第一个门切掉了一部分异常浆细胞。异常浆细胞的 CD38 往往比正常浆细胞暗，所以浆细胞这片岛比它最亮的部分更靠左。",
    },
    cd56neg: {
      en: "You missed abnormal plasma cells that lost CD19 without gaining CD56. A gate on CD19 loss alone catches them.",
      zh: "你漏掉了丢失 CD19、但没有获得 CD56 的异常浆细胞。只按 CD19 丢失来设门，就能把它们一起圈进来。",
    },
    cut2: {
      en: "Your second gate cut off part of the CD19-negative cells.",
      zh: "第二个门切掉了一部分 CD19 阴性的细胞。",
    },
    clean: { en: "Clean gates, close to the expert's.", zh: "门设得很干净，和专家的接近。" },
  } as Record<Hint | "normalNeg", Localized>,
  truth: { en: "Show true identities", zh: "显示真实身份" } as Localized,
  newSample: { en: "New sample", zh: "换一份样本" } as Localized,
  legend: {
    abn: { en: "Abnormal plasma cells", zh: "异常浆细胞" },
    normal: { en: "Normal plasma cells", zh: "正常浆细胞" },
    nk: { en: "NK cells", zh: "NK 细胞" },
    bLin: { en: "B cells, precursors, plasmablasts", zh: "B 细胞、前体与浆母细胞" },
    other: { en: "Other marrow cells and debris", zh: "其他骨髓细胞与碎片" },
    expert: { en: "Expert gate", zh: "专家的门" },
    density: { en: "Brighter where cells are denser", zh: "越亮表示细胞越密" },
    inside: { en: "Inside your gate", zh: "在你的门内" },
  } as Record<"abn" | "normal" | "nk" | "bLin" | "other" | "expert" | "density" | "inside", Localized>,
  legendLabel: { en: "Plot key", zh: "图例" } as Localized,
  howTitle: { en: "How the score works", zh: "怎么计分" } as Localized,
  howBody: {
    en: "Purity is the share of cells in your final gate that are truly abnormal plasma cells. Recovery is the share of all abnormal plasma cells in the sample that made it through both gates. The expert gates are fixed shapes drawn for this model: plasma cells bright for CD38 and CD138, then every cell that lost CD19, whatever its CD56.",
    zh: "纯度：最终门里真正是异常浆细胞的比例。回收率：样本里全部异常浆细胞中，有多少穿过了两个门。专家的门是为这个模型预先画好的固定形状：先圈 CD38 和 CD138 都亮的浆细胞，再圈出所有丢失 CD19 的细胞，不管 CD56 如何。",
  } as Localized,
  note: {
    en: "Simulated events, not patient data. Real panels use eight or more markers, partly because normal plasma cells vary more than they do here.",
    zh: "模拟数据，不是病人样本。真实的检测面板会用八个以上的标志物，部分原因是正常浆细胞远比这里画的多样。",
  } as Localized,
  canvasLabel: {
    en: "Two flow cytometry plots of simulated marrow cells: CD38 against CD138 for all cells, and CD19 against CD56 for the cells inside the first gate.",
    zh: "两张模拟骨髓细胞的流式散点图：全部细胞的 CD38 对 CD138，以及第一个门内细胞的 CD19 对 CD56。",
  } as Localized,
  plot1Head: { en: "All cells", zh: "全部细胞" } as Localized,
  plot2Head: { en: "Inside gate 1", zh: "门 1 之内" } as Localized,
  plot2Empty: { en: "Close gate 1 first", zh: "先闭合门 1" } as Localized,
  gate1Name: { en: "Plasma cells", zh: "浆细胞" } as Localized,
  gate2Name: { en: "Abnormal", zh: "异常" } as Localized,
  status: (g1: number | null, g1Share: number, g2: number | null, g2Share: number): Localized => ({
    en: [
      g1 === null ? "Gate 1 open." : `Gate 1: ${int(g1)} cells, ${pct1(g1Share)}% of all.`,
      g2 === null ? "Gate 2 open." : `Gate 2: ${int(g2)} cells, ${pct1(g2Share)}% of gate 1.`,
    ].join(" "),
    zh: [
      g1 === null ? "门 1 未闭合。" : `门 1：${int(g1)} 个细胞，占全部的 ${pct1(g1Share)}%。`,
      g2 === null ? "门 2 未闭合。" : `门 2：${int(g2)} 个细胞，占门 1 的 ${pct1(g2Share)}%。`,
    ].join(""),
  }),
};
