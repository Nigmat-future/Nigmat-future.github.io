import type { Localized } from "../../data/profile";

/** Copy for Plate IV. Neutral on purpose: no study, no claim, only the arithmetic. */
const auc = (v: number) => v.toFixed(2);

export const poolCopy = {
  kicker: { en: "Plate IV", zh: "图版 IV" } as Localized,
  title: { en: "When pooling lies", zh: "合并的 AUROC 会骗人" } as Localized,
  lede: {
    en: "Two simulated cohorts of 100 patients each. Every patient has a biomarker score and a response label, and nothing links the two unless you turn up the true signal. Pool the cohorts anyway and the score can look predictive.",
    zh: "两个模拟队列，各 100 名患者。每人有一个生物标志物分数和一个是否响应的标签；除非你调高真实信号，两者之间没有任何联系。可一旦把两个队列合并，这个分数照样可能显得很有预测力。",
  } as Localized,
  controlsLabel: { en: "Settings", zh: "设置" } as Localized,
  rateA: { en: "Response rate, cohort A", zh: "队列 A 响应率" } as Localized,
  rateB: { en: "Response rate, cohort B", zh: "队列 B 响应率" } as Localized,
  shift: { en: "Score shift, A minus B", zh: "分数偏移（A 减 B）" } as Localized,
  signal: { en: "True signal within each cohort", zh: "队列内的真实信号" } as Localized,
  sdUnit: { en: "SD", zh: "SD" } as Localized,
  resample: { en: "Resample patients", zh: "重新抽样" } as Localized,
  reset: { en: "Back to the trap", zh: "恢复默认" } as Localized,
  readoutLabel: { en: "AUROC", zh: "AUROC" } as Localized,
  pooled: { en: "Pooled", zh: "合并" } as Localized,
  withinA: { en: "Within A", zh: "队列 A 内" } as Localized,
  withinB: { en: "Within B", zh: "队列 B 内" } as Localized,
  stratified: { en: "Within-cohort pairs only", zh: "只比较同队列内的配对" } as Localized,
  undefinedAuc: { en: "n/a", zh: "无" } as Localized,
  gap: (pooled: number, within: number): Localized => {
    const d = pooled - within;
    const size = Math.abs(d).toFixed(2);
    if (Math.abs(d) < 0.06)
      return {
        en: `Pooled and within-cohort AUROC agree here (${auc(pooled)} and ${auc(within)}).`,
        zh: `这里合并 AUROC 与队列内 AUROC 基本一致（${auc(pooled)} 与 ${auc(within)}）。`,
      };
    return d > 0
      ? {
          en: `Pooling adds ${size} to the AUROC. That part comes from which cohort a patient is in, not from the patient.`,
          zh: `合并让 AUROC 凭空多出 ${size}。这部分来自患者属于哪个队列，而不是患者本身。`,
        }
      : {
          en: `Pooling takes ${size} off the AUROC. The cohort difference now works against the score.`,
          zh: `合并让 AUROC 少了 ${size}。队列之间的差异这次站到了分数的反面。`,
        };
  },
  stripA: { en: "Cohort A", zh: "队列 A" } as Localized,
  stripB: { en: "Cohort B", zh: "队列 B" } as Localized,
  noResp: { en: "no response", zh: "未响应" } as Localized,
  resp: { en: "response", zh: "响应" } as Localized,
  scoreAxis: { en: "Score", zh: "分数" } as Localized,
  fpr: { en: "False positive rate", zh: "假阳性率" } as Localized,
  tpr: { en: "True positive rate", zh: "真阳性率" } as Localized,
  keyResp: { en: "Responder", zh: "响应者" } as Localized,
  keyNon: { en: "Non-responder", zh: "未响应者" } as Localized,
  howTitle: { en: "Why pooling inflates it", zh: "为什么合并会抬高它" } as Localized,
  howBody: {
    en: "AUROC is the chance that a random responder scores above a random non-responder. Pooled, many of those pairs mix cohorts: a responder from A against a non-responder from B. If A both scores higher and responds more often, those pairs reward the score for knowing the cohort. Comparing patients only within their own cohort removes that shortcut. With the true signal at zero, the within-cohort value stays near 0.5 while the pooled one climbs; with few responders in a cohort, any single within-cohort value is noisy, so resample a few times.",
    zh: "AUROC 是随机抽一名响应者、其分数高于随机一名未响应者的概率。合并之后，很多配对跨了队列：A 队列的响应者对上 B 队列的未响应者。如果 A 队列的分数整体更高、响应率也更高，这些配对就会因为分数“认出了队列”而给它加分。只在同一队列内部比较患者，就去掉了这条捷径。真实信号为零时，队列内的值停在 0.5 附近，合并的值却会往上走；某个队列响应者很少时，单个队列内的值波动很大，多重抽几次看看。",
  } as Localized,
  note: {
    en: "Simulated patients, not study data. The score is noise plus whatever shift and signal the settings add.",
    zh: "模拟患者，不是研究数据。分数只是噪声，加上设置里给定的偏移和信号。",
  } as Localized,
  figLabel: (pooled: string, a: string, b: string): Localized => ({
    en: `Strip plot of scores by cohort and response, and ROC curves: pooled AUROC ${pooled}, within cohort A ${a}, within cohort B ${b}.`,
    zh: `按队列和响应分组的分数散点图，以及 ROC 曲线：合并 AUROC ${pooled}，队列 A 内 ${a}，队列 B 内 ${b}。`,
  }),
};
