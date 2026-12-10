import type { Localized } from "../../data/profile";

/** Copy for Plate II. */
const pct = (v: number) => (v * 100).toFixed(0);

export const cloneCopy = {
  kicker: { en: "Plate II", zh: "图版 II" } as Localized,
  title: { en: "Clone or state?", zh: "克隆还是状态？" } as Localized,
  lede: {
    en: "When a tumor survives a drug, is the resistance written into certain lineages, or is it a state any cell can slip into and out of? This dish hides one of the two. Run experiments, then make your call.",
    zh: "肿瘤熬过一轮药物之后，耐药究竟写在某些谱系里、会传给后代，还是任何细胞都能随时进出的一种状态？这一皿细胞藏着其中一种答案。先做实验，再下判断。",
  } as Localized,
  protocolLabel: { en: "Experiments", zh: "实验" } as Localized,
  treat: { en: "Treat for 72 hours", zh: "给药 72 小时" } as Localized,
  holiday: { en: "Drug holiday, 7 days", zh: "停药 7 天" } as Localized,
  split: { en: "Split sisters into two dishes, treat both", zh: "姐妹细胞分到两皿，分别给药" } as Localized,
  fluct: { en: "Fluctuation test, 12 single-cell cultures", zh: "波动实验：12 个单细胞来源的培养皿" } as Localized,
  fresh: { en: "Back to the untreated dish", zh: "回到未给药的那一皿" } as Localized,
  callLabel: { en: "Your call", zh: "你的判断" } as Localized,
  heritable: { en: "Heritable", zh: "可遗传" } as Localized,
  reversible: { en: "Fast-reversible", zh: "快速可逆" } as Localized,
  newWorld: { en: "New world", zh: "换一个世界" } as Localized,
  score: (right: number, total: number): Localized => ({
    en: `${right} of ${total} called correctly`,
    zh: `已判断 ${total} 次，猜中 ${right} 次`,
  }),
  right: { en: "Right.", zh: "判断正确。" } as Localized,
  wrong: { en: "Not this time.", zh: "这次没猜中。" } as Localized,
  revealHeritable: (lineages: number): Localized => ({
    en: `This world was heritable. Resistance already sat in ${lineages} ${lineages === 1 ? "lineage" : "lineages"} before any drug arrived, and the daughters of resistant cells stayed resistant. Resistant cells are marked in the dish.`,
    zh: `这个世界是可遗传的。给药之前，耐药就已经藏在 ${lineages} 个谱系里，耐药细胞的后代依然耐药。皿中标出的就是耐药细胞。`,
  }),
  revealReversible: {
    en: "This world was fast-reversible. Any cell could enter the tolerant state for a few hours; survivors were the cells that happened to be in it, and their daughters forgot. Watch the marked cells: the state keeps moving.",
    zh: "这个世界是快速可逆的。任何细胞都可能短暂进入耐受状态；活下来的只是给药时恰好处在这个状态的细胞，它们的后代并不记得。看皿里被标出的细胞：这个状态一直在换人。",
  } as Localized,
  howTitle: { en: "How to read the results", zh: "怎么解读结果" } as Localized,
  howBody: {
    en: "If resistance is heritable, a second treatment after a holiday barely kills; survivors crowd into a few barcodes; sister dishes enrich the same barcode; and the fluctuation test shows jackpots, with variance far above the mean. If it is fast-reversible, each of these goes the other way. One treatment looks about the same in both worlds, and a single fluctuation test still misleads about one time in twenty in this model, so read more than one result.",
    zh: "如果耐药可遗传：停药后再给药几乎杀不动；存活细胞挤在少数几个条形码里；姐妹两皿富集的是同一个条形码；波动实验会出现个别皿存活特别多的“大奖”，方差远大于均值。如果是快速可逆，这几项都会反过来。只给一次药，两种世界看起来差不多；在这个模型里，单做一次波动实验大约每二十次会误导一次，所以多看几个读数。",
  } as Localized,
  note: {
    en: "Conceptual model with simulated cells. Parameters are illustrative and not fitted to any data.",
    zh: "概念模型，细胞全部为模拟，参数仅作示意，没有拟合任何数据。",
  } as Localized,
  canvasLabel: { en: "Simulated culture dish", zh: "模拟培养皿" } as Localized,
  dishA: { en: "Dish A", zh: "A 皿" } as Localized,
  dishB: { en: "Dish B", zh: "B 皿" } as Localized,
  barsBefore: { en: "Before treatment", zh: "给药前" } as Localized,
  barsAfter: { en: "Survivors", zh: "存活" } as Localized,
  barsNow: { en: "Barcode share in the dish now", zh: "当前各条形码占比" } as Localized,
  enrichTitle: { en: "Enrichment among survivors, by barcode", zh: "存活细胞中各条形码的富集" } as Localized,
  stripTitle: { en: "Survivors per culture", zh: "每皿存活数" } as Localized,
  notebookLabel: { en: "Lab notebook", zh: "实验记录" } as Localized,
  notebookEmpty: {
    en: "Nothing recorded yet. Start with a treatment.",
    zh: "还没有记录。先给一次药试试。",
  } as Localized,
  noteTreat: (index: number, killed: number, survivors: number, afterHoliday: boolean): Localized =>
    afterHoliday
      ? {
          en: `Treatment ${index}, after a drug holiday: ${pct(killed)}% killed, ${survivors.toLocaleString("en-US")} cells left.`,
          zh: `停药后第 ${index} 次给药：杀伤 ${pct(killed)}%，剩下 ${survivors.toLocaleString("en-US")} 个细胞。`,
        }
      : {
          en: `Treatment ${index}: ${pct(killed)}% killed, ${survivors.toLocaleString("en-US")} cells left.`,
          zh: `第 ${index} 次给药：杀伤 ${pct(killed)}%，剩下 ${survivors.toLocaleString("en-US")} 个细胞。`,
        },
  noteBarcodes: (after: number, before: number): Localized => ({
    en: `The two largest barcodes hold ${pct(after)}% of survivors; before treatment they held ${pct(before)}% of the dish.`,
    zh: `存活细胞中最多的两个条形码占 ${pct(after)}%；给药前它们只占整皿的 ${pct(before)}%。`,
  }),
  noteHoliday: (n: number): Localized => ({
    en: `Drug holiday: the dish grew back to ${n.toLocaleString("en-US")} cells.`,
    zh: `停药：这一皿重新长到 ${n.toLocaleString("en-US")} 个细胞。`,
  }),
  noteSplit: (same: boolean, r: number): Localized => ({
    en: `Sister dishes: the most enriched barcode is ${same ? "the same" : "different"} in A and B; agreement across all barcodes r = ${r.toFixed(2)}.`,
    zh: `姐妹两皿：富集最明显的条形码在 A、B 两皿${same ? "相同" : "不同"}；全部条形码的一致性 r = ${r.toFixed(2)}。`,
  }),
  noteSplitEmpty: {
    en: "Sister dishes: one dish had no survivors, so there is nothing to compare.",
    zh: "姐妹两皿：有一皿没有细胞存活，无法比较。",
  } as Localized,
  noteFluct: (counts: number[], fano: number): Localized => ({
    en: `Fluctuation test, survivors per culture: ${counts.join(", ")}. Variance divided by mean = ${fano.toFixed(1)}.`,
    zh: `波动实验，各皿存活数：${counts.join("、")}。方差除以均值 = ${fano.toFixed(1)}。`,
  }),
  fanoLabel: { en: "variance / mean", zh: "方差 / 均值" } as Localized,
};
