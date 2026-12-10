import type { Localized } from "./profile";

export type PublicationStatus = "published" | "in_review" | "in_preparation";

export interface PublicationLink {
  label: Localized;
  url: string;
}

export interface Publication {
  id: string;
  year: string;
  status: PublicationStatus;
  type: Localized;
  title: string;
  role: Localized;
  /** Journal, proceedings or preprint server. Empty when nothing has been accepted or posted. */
  venue: string;
  /** Plain statement of where the work stands, shown beside the venue. */
  statusNote?: Localized;
  identifier?: string;
  links: PublicationLink[];
}

export const publications: Publication[] = [
  {
    id: "cgt-2026",
    year: "2026",
    status: "published",
    type: { en: "Journal article", zh: "期刊论文" },
    title:
      "CD73 inhibitor enhances the antitumor activity of selinexor in multiple myeloma by restoring the activation of CD8+ T cells",
    role: { en: "Co-first author (3rd)", zh: "共同第一作者（第三位）" },
    venue: "Cancer Gene Therapy",
    identifier: "PMID 42661032",
    links: [
      { label: { en: "Article", zh: "原文" }, url: "https://doi.org/10.1038/s41417-026-01078-9" },
      { label: { en: "PubMed", zh: "PubMed" }, url: "https://pubmed.ncbi.nlm.nih.gov/42661032/" },
    ],
  },
  {
    id: "ijs-2026",
    year: "2026",
    status: "published",
    type: { en: "Journal article", zh: "期刊论文" },
    title:
      "Comprehensive multi-omics and single-cell analysis reveals a ferroptosis signature associated with tumor microenvironment remodeling and therapeutic decision-making across pan-cancer",
    role: { en: "Co-first author (4th)", zh: "共同第一作者（第四位）" },
    venue: "International Journal of Surgery",
    identifier: "DOI 10.1097/JS9.0000000000005405",
    links: [
      { label: { en: "Article", zh: "原文" }, url: "https://doi.org/10.1097/JS9.0000000000005405" },
      { label: { en: "Shiny app", zh: "在线工具" }, url: "https://puh3.shinyapps.io/FpSig_predict/" },
    ],
  },
  {
    id: "fenbc-2025",
    year: "2025",
    status: "published",
    type: { en: "Conference paper", zh: "会议论文" },
    title:
      "Bispecific CAR-T vs. BCMA-Specific CAR-T: Advancing Treatment for Relapsed/Refractory Multiple Myeloma",
    role: { en: "First author", zh: "独立第一作者" },
    venue: "Highlights in Science, Engineering and Technology, Vol. 153",
    identifier: "DOI 10.54097/wvmnsh51",
    links: [{ label: { en: "Article", zh: "原文" }, url: "https://doi.org/10.54097/wvmnsh51" }],
  },
  {
    id: "ash-2025",
    year: "2025",
    status: "published",
    type: { en: "Conference abstract", zh: "国际会议摘要" },
    title: "CD73 inhibitors and selinexor synergy in multiple myeloma",
    role: { en: "Co-first author", zh: "共同第一作者" },
    venue: "Blood 146 (Suppl. 1), 7455",
    identifier: "DOI 10.1182/blood-2025-7455",
    links: [{ label: { en: "Abstract", zh: "摘要" }, url: "https://doi.org/10.1182/blood-2025-7455" }],
  },
  {
    id: "bioagent-2026",
    year: "2026",
    status: "in_review",
    type: { en: "Preprint", zh: "预印本" },
    title:
      "BioAgent: An auditable multi-agent framework for reproducible translational bioinformatics",
    role: { en: "First author", zh: "独立第一作者" },
    venue: "Research Square",
    statusNote: { en: "Under review at BMC Bioinformatics", zh: "BMC Bioinformatics 在审" },
    identifier: "DOI 10.21203/rs.3.rs-9535691/v1",
    links: [
      { label: { en: "Preprint", zh: "预印本" }, url: "https://doi.org/10.21203/rs.3.rs-9535691/v1" },
      { label: { en: "Code", zh: "代码" }, url: "https://github.com/Nigmat-future/Bioagent" },
    ],
  },
  {
    id: "hubgpt-2026",
    year: "2026",
    status: "in_review",
    type: { en: "Manuscript", zh: "手稿" },
    title: "HubGPT: Retrieval-augmented identification of hub genes and key pathways",
    role: { en: "Co-first author (1st)", zh: "共同第一作者（第一位）" },
    venue: "Advanced Science",
    statusNote: { en: "Under review", zh: "在审" },
    links: [{ label: { en: "Code", zh: "代码" }, url: "https://github.com/Nigmat-future/HubGPT" }],
  },
  {
    id: "circuit-2026",
    year: "2026",
    status: "in_preparation",
    type: { en: "Manuscript", zh: "手稿" },
    title:
      "CIRCUIT-ICB: NMF-based discovery of malignant cell states predicting immune checkpoint blockade resistance in melanoma",
    role: { en: "First author", zh: "独立第一作者" },
    venue: "",
    statusNote: { en: "In preparation, code public", zh: "准备中，代码已公开" },
    links: [
      {
        label: { en: "Code", zh: "代码" },
        url: "https://github.com/Nigmat-future/20260426-circuit-icb-pan-cancer-immune-checkpoint-blockade-resistance-cell-state-atlas",
      },
    ],
  },
];
