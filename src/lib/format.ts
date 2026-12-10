import type { Lang } from "../i18n/LanguageContext";

/** "2024 to 2026" becomes "2024 → 2026"; "2023 to present" becomes "2023 → now". */
export function formatPeriod(period: string, lang: Lang): string {
  const parts = period.split(/\s+to\s+/i);
  if (parts.length !== 2) {
    if (/^summer$/i.test(period)) return lang === "zh" ? "暑期" : "Summer";
    return period;
  }
  const end = /present/i.test(parts[1]) ? (lang === "zh" ? "至今" : "now") : parts[1];
  return `${parts[0]} → ${end}`;
}

/** Typographic minus for signed figures such as "-0.37". */
export function formatFigure(value: string): string {
  return value.replace(/^-/, "−");
}

export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
