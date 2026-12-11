export type PublicationStatus = "published" | "in_review" | "in_preparation";

export interface PublicationLink {
  label: string;
  url: string;
}

export interface Publication {
  id: string;
  year: string;
  status: PublicationStatus;
  type: string;
  title: string;
  role: string;
  /** Journal, proceedings or preprint server. Empty when nothing has been accepted or posted. */
  venue: string;
  /** Plain statement of where the work stands, shown beside the venue. */
  statusNote?: string;
  identifier?: string;
  links: PublicationLink[];
}

export const publications: Publication[] = [
  {
    id: "cgt-2026",
    year: "2026",
    status: "published",
    type: "Journal article",
    title:
      "CD73 inhibitor enhances the antitumor activity of selinexor in multiple myeloma by restoring the activation of CD8+ T cells",
    role: "Co-first author (3rd)",
    venue: "Cancer Gene Therapy",
    identifier: "PMID 42661032",
    links: [
      { label: "Article", url: "https://doi.org/10.1038/s41417-026-01078-9" },
      { label: "PubMed", url: "https://pubmed.ncbi.nlm.nih.gov/42661032/" },
    ],
  },
  {
    id: "ijs-2026",
    year: "2026",
    status: "published",
    type: "Journal article",
    title:
      "Comprehensive multi-omics and single-cell analysis reveals a ferroptosis signature associated with tumor microenvironment remodeling and therapeutic decision-making across pan-cancer",
    role: "Co-first author (4th)",
    venue: "International Journal of Surgery",
    identifier: "DOI 10.1097/JS9.0000000000005405",
    links: [
      { label: "Article", url: "https://doi.org/10.1097/JS9.0000000000005405" },
      { label: "Shiny app", url: "https://puh3.shinyapps.io/FpSig_predict/" },
    ],
  },
  {
    id: "fenbc-2025",
    year: "2025",
    status: "published",
    type: "Conference paper",
    title:
      "Bispecific CAR-T vs. BCMA-Specific CAR-T: Advancing Treatment for Relapsed/Refractory Multiple Myeloma",
    role: "First author",
    venue: "Highlights in Science, Engineering and Technology, Vol. 153",
    identifier: "DOI 10.54097/wvmnsh51",
    links: [{ label: "Article", url: "https://doi.org/10.54097/wvmnsh51" }],
  },
  {
    id: "ash-2025",
    year: "2025",
    status: "published",
    type: "Conference abstract",
    title: "Therapeutic preclinical study on the synergy between CD73 inhibitors and selinexor for managing multiple myeloma",
    role: "Co-first author",
    venue: "Blood 146 (Suppl. 1), 7455",
    identifier: "DOI 10.1182/blood-2025-7455",
    links: [{ label: "Abstract", url: "https://doi.org/10.1182/blood-2025-7455" }],
  },
  {
    id: "bioagent-2026",
    year: "2026",
    status: "in_review",
    type: "Preprint",
    title:
      "BioAgent: An auditable multi-agent framework for reproducible translational bioinformatics",
    role: "First author",
    venue: "Research Square",
    statusNote: "Under review at BMC Bioinformatics",
    identifier: "DOI 10.21203/rs.3.rs-9535691/v1",
    links: [
      { label: "Preprint", url: "https://doi.org/10.21203/rs.3.rs-9535691/v1" },
      { label: "Code", url: "https://github.com/Nigmat-future/Bioagent" },
    ],
  },
  {
    id: "hubgpt-2026",
    year: "2026",
    status: "in_review",
    type: "Manuscript",
    title: "HubGPT: Retrieval-augmented identification of hub genes and key pathways",
    role: "Co-first author (1st)",
    venue: "Advanced Science",
    statusNote: "Under review",
    links: [{ label: "Code", url: "https://github.com/Nigmat-future/HubGPT" }],
  },
  {
    id: "circuit-2026",
    year: "2026",
    status: "in_preparation",
    type: "Manuscript",
    title:
      "External validation failure and cohort-pooling bias in NMF-derived malignant cell state signatures for melanoma immune checkpoint blockade",
    role: "First author",
    venue: "",
    statusNote: "In preparation, code public",
    links: [
      {
        label: "Code",
        url: "https://github.com/Nigmat-future/20260426-circuit-icb-pan-cancer-immune-checkpoint-blockade-resistance-cell-state-atlas",
      },
    ],
  },
];
