/** Copy for Plate IV. Neutral on purpose: no study, no claim, only the arithmetic. */
const auc = (v: number) => v.toFixed(2);

export const poolCopy = {
  kicker: "Plate IV",
  title: "When pooling lies",
  lede: "Two simulated cohorts of 100 patients each. Every patient has a biomarker score and a response label, and nothing links the two unless you turn up the true signal. Pool the cohorts anyway and the score can look predictive.",
  controlsLabel: "Settings",
  rateA: "Response rate, cohort A",
  rateB: "Response rate, cohort B",
  shift: "Score shift, A minus B",
  signal: "True signal within each cohort",
  sdUnit: "SD",
  resample: "Resample patients",
  reset: "Back to the trap",
  readoutLabel: "AUROC",
  pooled: "Pooled",
  withinA: "Within A",
  withinB: "Within B",
  stratified: "Within-cohort pairs only",
  undefinedAuc: "n/a",
  gap: (pooled: number, within: number): string => {
    const d = pooled - within;
    const size = Math.abs(d).toFixed(2);
    if (Math.abs(d) < 0.06) {
      return `Pooled and within-cohort AUROC agree here (${auc(pooled)} and ${auc(within)}).`;
    }
    return d > 0
      ? `Pooling adds ${size} to the AUROC. That part comes from which cohort a patient is in, not from the patient.`
      : `Pooling takes ${size} off the AUROC. The cohort difference now works against the score.`;
  },
  stripA: "Cohort A",
  stripB: "Cohort B",
  noResp: "no response",
  resp: "response",
  scoreAxis: "Score",
  fpr: "False positive rate",
  tpr: "True positive rate",
  keyResp: "Responder",
  keyNon: "Non-responder",
  howTitle: "Why pooling inflates it",
  howBody:
    "AUROC is the chance that a random responder scores above a random non-responder. Pooled, many of those pairs mix cohorts: a responder from A against a non-responder from B. If A both scores higher and responds more often, those pairs reward the score for knowing the cohort. Comparing patients only within their own cohort removes that shortcut. With the true signal at zero, the within-cohort value stays near 0.5 while the pooled one climbs; with few responders in a cohort, any single within-cohort value is noisy, so resample a few times.",
  note: "Simulated patients, not study data. The score is noise plus whatever shift and signal the settings add.",
  figLabel: (pooled: string, a: string, b: string): string =>
    `Strip plot of scores by cohort and response, and ROC curves: pooled AUROC ${pooled}, within cohort A ${a}, within cohort B ${b}.`,
};

export const poolZh: typeof poolCopy = {
  kicker: "图版 IV",
  title: "合并队列的陷阱",
  lede: "两个队列各有 100 名模拟患者。默认情况下，每组内的评分与响应无关。合并后看似有效的预测来自哪里？",
  controlsLabel: "参数",
  rateA: "A 组响应率",
  rateB: "B 组响应率",
  shift: "平均评分差（A 减 B）",
  signal: "组内真实信号",
  sdUnit: "SD",
  resample: "重新抽样",
  reset: "恢复初始示例",
  readoutLabel: "AUROC",
  pooled: "合并",
  withinA: "A 组",
  withinB: "B 组",
  stratified: "仅比较组内配对",
  undefinedAuc: "无法计算",
  gap: (pooled, within) =>
    Math.abs(pooled - within) < 0.06
      ? `合并与组内 AUROC 接近（${auc(pooled)} 和 ${auc(within)}）。`
      : `合并后 AUROC ${pooled > within ? "增加" : "降低"}了 ${auc(Math.abs(pooled - within))}。组间差异改变了整体评分表现。`,
  stripA: "A 组",
  stripB: "B 组",
  noResp: "未响应",
  resp: "响应",
  scoreAxis: "评分",
  fpr: "假阳性率",
  tpr: "真阳性率",
  keyResp: "响应者",
  keyNon: "未响应者",
  howTitle: "合并为什么会抬高结果？",
  howBody:
    "AUROC 衡量随机选出的响应者得分高于未响应者的概率，平分时按一半计算。若 A 组整体评分与响应率都较高，跨组配对可能让评分看起来有预测力。只做组内配对能去掉这条捷径。将真实信号设为零，多次重新抽样，观察结果如何波动。",
  note: "全部为模拟数据，与真实研究队列无关。",
  figLabel: (p, a, b) => `模拟散点和 ROC 曲线，合并 AUROC 为 ${p}，A 组为 ${a}，B 组为 ${b}。`,
};
