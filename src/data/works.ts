export interface WorkMetric {
  value: string;
  label: string;
}

export interface WorkLink {
  label: string;
  url: string;
}

export interface WorkCase {
  id: string;
  year: string;
  title: string;
  shortTitle: string;
  venue: string;
  role: string;
  oneLine: string;
  question: string;
  method: string;
  metrics: WorkMetric[];
  diagramTitle: string;
  pipelineSteps: string[];
  links: WorkLink[];
}

export const workCases: WorkCase[] = [
  {
    id: "bioagent",
    year: "2026",
    title: "BioAgent",
    shortTitle: "BioAgent",
    venue: "Research Square preprint, BMC Bioinformatics under review",
    role: "First author",
    oneLine: "Auditable multi-agent translational bioinformatics loop.",
    question: "Agents lose provenance, skip controls, or drop random seeds in omics workflows.",
    method:
      "LangGraph loop connecting PubMed/GEO/GDC/ENCODE retrieval, sandboxed Python, SQLite checkpoints, SHA hashes, and LaTeX output.",
    metrics: [
      { value: "10", label: "Public repositories integrated" },
      { value: "3", label: "Oncology and scRNA-seq benchmarks" },
      { value: "100%", label: "Step-level SHA and seed provenance" },
    ],
    diagramTitle: "BioAgent execution and provenance loop",
    pipelineSteps: ["Literature", "Hypothesis", "Data Hash", "Sandbox Run", "LaTeX Export"],
    links: [
      { label: "Preprint", url: "https://doi.org/10.21203/rs.3.rs-9535691/v1" },
      { label: "Repository", url: "https://github.com/Nigmat-future/Bioagent" },
    ],
  },
  {
    id: "hubgpt",
    year: "2024 to 2026",
    title: "HubGPT",
    shortTitle: "HubGPT",
    venue: "Advanced Science under review, Peking University B.S. Thesis",
    role: "Co-first author (listed first)",
    oneLine: "Hybrid RAG target scoring verified on DepMap.",
    question:
      "Conventional GO and KEGG enrichment treats pathways as unordered sets, ranking generic infection terms above cancer drivers.",
    method:
      "Fused 60% Qwen3-0.6B ONNX vectors with 40% BM25, recency decay, MeSH alignment, and MMR to score R-value and Pri-value across 24 cancers.",
    metrics: [
      { value: "-0.37", label: "Spearman rho vs DepMap in AML" },
      { value: "0.949", label: "Best drug-target ranking AUC" },
      { value: "24", label: "TCGA cancer types evaluated" },
    ],
    diagramTitle: "HubGPT hybrid retrieval and scoring flow",
    pipelineSteps: ["EuropePMC", "BM25 + Qwen3", "Recency + MMR", "Pri / R Score", "DepMap Check"],
    links: [
      { label: "Repository", url: "https://github.com/Nigmat-future/HubGPT" },
    ],
  },
  {
    id: "circuit-icb",
    year: "2025 to 2026",
    title: "CIRCUIT-ICB",
    shortTitle: "CIRCUIT-ICB",
    venue: "Manuscript, code public",
    role: "First author",
    oneLine: "Malignant NMF states, stress-tested across ICB cohorts.",
    question:
      "Single-cell resistance signatures break down in clinical bulk RNA cohorts due to housekeeping genes and tumor purity.",
    method:
      "Filtered 120+ housekeeping genes across 43 melanoma scRNA pseudobulks, derived k=6 NMF states with 2x specificity, and ran 6-cohort stress tests.",
    metrics: [
      { value: "43", label: "Melanoma scRNA pseudobulk samples" },
      { value: "6", label: "Stable NMF states (k)" },
      { value: "9,163", label: "Pan-cancer TCGA primary tumors scored" },
    ],
    diagramTitle: "CIRCUIT-ICB state discovery and validation",
    pipelineSteps: ["43 Pseudobulks", "Filter 120+ HK", "NMF (k=6)", "Rank Score", "6-Cohort Test"],
    links: [
      {
        label: "Repository",
        url: "https://github.com/Nigmat-future/20260426-circuit-icb-pan-cancer-immune-checkpoint-blockade-resistance-cell-state-atlas",
      },
    ],
  },
  {
    id: "tumor-immunology",
    year: "2023 to 2026",
    title: "Myeloma and Pan-Cancer Multiomics",
    shortTitle: "Tumor Immunology",
    venue: "Cancer Gene Therapy 2026, International Journal of Surgery 2026, Blood 2025",
    role: "Co-first and first author",
    oneLine: "Myeloma T-cell and ferroptosis multiomics.",
    question:
      "Selinexor drives adenosine escape in multiple myeloma, while pan-cancer ferroptosis lacks cross-cohort patient stratification.",
    method:
      "Profiled 213,128 single cells under CD73 + selinexor, pooled 10,510 TCGA and 3.29M single cells for Fp.Sig, and mapped MIF/CD74 CAR-T relapse.",
    metrics: [
      { value: "62%", label: "Combo tumor inhibition (CGT 2026)" },
      { value: "0.78", label: "Fp.Sig ICI response AUC (IJS 2026)" },
      { value: "89.6%", label: "Bispecific CAR-T pooled ORR" },
    ],
    diagramTitle: "Translational tumor immunology integration",
    pipelineSteps: ["TCGA / GEO", "scRNA Monocle", "101 ML Models", "Wet-Lab Check", "R Shiny App"],
    links: [
      { label: "CGT Paper", url: "https://doi.org/10.1038/s41417-026-01078-9" },
      { label: "IJS Paper", url: "https://doi.org/10.1097/JS9.0000000000005405" },
      { label: "Shiny Tool", url: "https://puh3.shinyapps.io/FpSig_predict/" },
    ],
  },
];
