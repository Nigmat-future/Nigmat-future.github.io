/** Copy for Plate II. */
const pct = (v: number) => (v * 100).toFixed(0);

export const cloneCopy = {
  kicker: "Plate II",
  title: "Clone or state?",
  lede:
    "When a tumor survives a drug, is the resistance written into certain lineages, or is it a state any cell can slip into and out of? This dish hides one of the two. Run experiments, then make your call.",
  protocolLabel: "Experiments",
  treat: "Treat for 72 hours",
  holiday: "Drug holiday, 7 days",
  split: "Split sisters into two dishes, treat both",
  fluct: "Fluctuation test, 12 single-cell cultures",
  fresh: "Back to the untreated dish",
  callLabel: "Your call",
  heritable: "Heritable",
  reversible: "Fast-reversible",
  newWorld: "New world",
  score: (right: number, total: number): string => `${right} of ${total} called correctly`,
  right: "Right.",
  wrong: "Not this time.",
  revealHeritable: (lineages: number): string =>
    `This world was heritable. Resistance already sat in ${lineages} ${lineages === 1 ? "lineage" : "lineages"} before any drug arrived, and the daughters of resistant cells stayed resistant. Resistant cells are marked in the dish.`,
  revealReversible:
    "This world was fast-reversible. Any cell could enter the tolerant state for a few hours; survivors were the cells that happened to be in it, and their daughters forgot. Watch the marked cells: the state keeps moving.",
  howTitle: "How to read the results",
  howBody:
    "If resistance is heritable, a second treatment after a holiday barely kills; survivors crowd into a few barcodes; sister dishes enrich the same barcode; and the fluctuation test shows jackpots, with variance far above the mean. If it is fast-reversible, each of these goes the other way. One treatment looks about the same in both worlds, and a single fluctuation test still misleads about one time in twenty in this model, so read more than one result.",
  note: "Conceptual model with simulated cells. Parameters are illustrative and not fitted to any data.",
  canvasLabel: "Simulated culture dish",
  dishA: "Dish A",
  dishB: "Dish B",
  barsBefore: "Before treatment",
  barsAfter: "Survivors",
  barsNow: "Barcode share in the dish now",
  enrichTitle: "Enrichment among survivors, by barcode",
  stripTitle: "Survivors per culture",
  notebookLabel: "Lab notebook",
  notebookEmpty: "Nothing recorded yet. Start with a treatment.",
  noteTreat: (index: number, killed: number, survivors: number, afterHoliday: boolean): string =>
    afterHoliday
      ? `Treatment ${index}, after a drug holiday: ${pct(killed)}% killed, ${survivors.toLocaleString("en-US")} cells left.`
      : `Treatment ${index}: ${pct(killed)}% killed, ${survivors.toLocaleString("en-US")} cells left.`,
  noteBarcodes: (after: number, before: number): string =>
    `The two largest barcodes hold ${pct(after)}% of survivors; before treatment they held ${pct(before)}% of the dish.`,
  noteHoliday: (n: number): string =>
    `Drug holiday: the dish grew back to ${n.toLocaleString("en-US")} cells.`,
  noteSplit: (same: boolean, r: number): string =>
    `Sister dishes: the most enriched barcode is ${same ? "the same" : "different"} in A and B; agreement across all barcodes r = ${r.toFixed(2)}.`,
  noteSplitEmpty: "Sister dishes: one dish had no survivors, so there is nothing to compare.",
  noteFluct: (counts: number[], fano: number): string =>
    `Fluctuation test, survivors per culture: ${counts.join(", ")}. Variance divided by mean = ${fano.toFixed(1)}.`,
  fanoLabel: "variance / mean",
};
