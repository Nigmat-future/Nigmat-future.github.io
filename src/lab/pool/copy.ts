/** Copy for Plate IV. Neutral on purpose: no study, no claim, only the arithmetic. */
const auc = (v: number) => v.toFixed(2);

export const poolCopy = {
  kicker: "Plate IV",
  title: "When pooling lies",
  lede:
    "Two simulated cohorts of 100 patients each. Every patient has a biomarker score and a response label, and nothing links the two unless you turn up the true signal. Pool the cohorts anyway and the score can look predictive.",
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
