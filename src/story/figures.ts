import type { Lang } from "../i18n/LanguageContext";
import type { WorkCase } from "../data/works";
import type { Publication } from "../data/publications";
import type { FormationSpec } from "./paint";

export interface Figure {
  spec: FormationSpec;
  caption?: string;
}

/** Counts come from the metric on the page, so the figure can never disagree with the readout. */
function count(item: WorkCase, pattern: RegExp) {
  const m = item.metrics.find((x) => pattern.test(x.label.en));
  const n = m ? parseInt(m.value, 10) : NaN;
  return Number.isFinite(n) && n > 0 && n <= 40 ? n : null;
}

export function chapterFigure(item: WorkCase, lang: Lang): Figure | null {
  switch (item.id) {
    case "bioagent": {
      const n = count(item, /repositor/i);
      if (!n) return null;
      return {
        spec: { kind: "ring", count: n },
        caption: lang === "zh" ? `集成 ${n} 个公共生物医学库` : `${n} public repositories integrated`,
      };
    }
    case "hubgpt": {
      const n = count(item, /cancer types/i);
      if (!n) return null;
      return {
        spec: { kind: "grid", count: n },
        caption: lang === "zh" ? `评估 ${n} 种 TCGA 癌症类型` : `${n} TCGA cancer types evaluated`,
      };
    }
    case "circuit-icb": {
      const n = count(item, /NMF/i);
      if (!n) return null;
      return {
        spec: { kind: "hex", count: n },
        caption: lang === "zh" ? `${n} 个稳定 NMF 状态（k = ${n}）` : `k = ${n} stable NMF states`,
      };
    }
    case "tumor-immunology":
      // The three outputs named in the venue line.
      return { spec: { kind: "trio", labels: ["CGT 2026", "IJS 2026", "Blood 2025"] } };
    default:
      return null;
  }
}

export function pubsFigure(list: Publication[]): FormationSpec {
  const years = new Map<string, { published: number; pending: number }>();
  for (const p of list) {
    const y = years.get(p.year) ?? { published: 0, pending: 0 };
    if (p.status === "published") y.published++;
    else y.pending++;
    years.set(p.year, y);
  }
  return {
    kind: "pubs",
    years: [...years.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([year, v]) => ({ year, ...v })),
  };
}

export function journeyFigure(lang: Lang): FormationSpec {
  return lang === "zh" ? { kind: "arc", from: "北京", to: "伦敦" } : { kind: "arc", from: "Beijing", to: "London" };
}
