export type SoftwareCategory =
  | "bio"
  | "neuro"
  | "infra"
  | "tooling"
  | "prs";

export interface SoftwareItem {
  name: string;
  repoSlug?: string;
  category: SoftwareCategory;
  language: string;
  status?: string;
  description: string;
  url: string;
  /** Shown in the main research software list. */
  flagship?: boolean;
}

export const softwareCategories: { id: SoftwareCategory; label: string }[] = [
  { id: "bio", label: "Biomedical AI" },
  { id: "infra", label: "Agent infrastructure" },
  { id: "neuro", label: "Neural decoding and figures" },
  { id: "tooling", label: "Developer tools" },
  { id: "prs", label: "Upstream PRs" },
];

export const softwareItems: SoftwareItem[] = [
  // Biomedical AI
  {
    name: "Bioagent",
    flagship: true,
    repoSlug: "Bioagent",
    category: "bio",
    language: "Python",
    description: "LangGraph loop from literature to LaTeX.",
    url: "https://github.com/Nigmat-future/Bioagent",
  },
  {
    name: "HubGPT",
    flagship: true,
    repoSlug: "HubGPT",
    category: "bio",
    language: "JavaScript",
    description: "Biomedical RAG using ONNX and Reactome.",
    url: "https://github.com/Nigmat-future/HubGPT",
  },
  {
    name: "CIRCUIT-ICB",
    flagship: true,
    repoSlug: "20260426-circuit-icb-pan-cancer-immune-checkpoint-blockade-resistance-cell-state-atlas",
    category: "bio",
    language: "Python",
    description: "Snakemake NMF states for ICB cohorts.",
    url: "https://github.com/Nigmat-future/20260426-circuit-icb-pan-cancer-immune-checkpoint-blockade-resistance-cell-state-atlas",
  },
  {
    name: "TopoLogos",
    flagship: true,
    repoSlug: "TopoLogos",
    category: "bio",
    language: "Python",
    description: "Spatial transcriptomics reasoning assistant.",
    url: "https://github.com/Nigmat-future/TopoLogos",
  },
  {
    name: "cellhop",
    flagship: true,
    repoSlug: "cellhop",
    category: "bio",
    language: "Python / R",
    description: "Direct AnnData to Seurat conversion in memory.",
    url: "https://github.com/Nigmat-future/cellhop",
  },
  {
    name: "rverflow",
    flagship: true,
    repoSlug: "rverflow",
    category: "bio",
    language: "Python",
    description: "R dependency conflict resolver across CRAN and Bioconductor.",
    url: "https://github.com/Nigmat-future/rverflow",
  },
  {
    name: "biomedical-codex-skills",
    repoSlug: "biomedical-codex-skills",
    category: "infra",
    language: "Python",
    description: "Nine skills for omics QC, triage, and HPC setup.",
    url: "https://github.com/Nigmat-future/biomedical-codex-skills",
  },
  {
    name: "pretext-med",
    repoSlug: "pretext-med",
    category: "neuro",
    language: "HTML",
    description: "Zero-shift streaming clinical report layout.",
    url: "https://github.com/Nigmat-future/pretext-med",
  },
  {
    name: "scicolors",
    repoSlug: "scicolors",
    category: "neuro",
    language: "TypeScript",
    description: "Color palette generator for scientific figures.",
    url: "https://github.com/Nigmat-future/scicolors",
  },

  // Neuroscience
  {
    name: "neurocalib-bench",
    repoSlug: "neurocalib-bench",
    category: "neuro",
    language: "Python",
    description: "CPU-only cross-day neural decoding benchmark under fixed 0 to 30s budgets.",
    url: "https://github.com/Nigmat-future/neurocalib-bench",
  },
  {
    name: "mini-telepathy",
    repoSlug: "mini-telepathy",
    category: "neuro",
    language: "Python / HTML5",
    description: "64-channel M1 spike-to-cursor simulator with Kalman filter and 60 FPS canvas.",
    url: "https://github.com/Nigmat-future/mini-telepathy",
  },

  // AI Infrastructure
  {
    name: "axon",
    repoSlug: "axon",
    category: "infra",
    language: "Python",
    description: "Local-first LLM gateway auto-discovering machine keys into one endpoint.",
    url: "https://github.com/Nigmat-future/axon",
  },
  {
    name: "skillgenesis",
    repoSlug: "skillgenesis",
    category: "infra",
    language: "TypeScript",
    description: "Self-evolving executable TypeScript skill system with adversarial self-play.",
    url: "https://github.com/Nigmat-future/skillgenesis",
  },
  {
    name: "ci-coroner",
    repoSlug: "ci-coroner",
    category: "infra",
    language: "TypeScript",
    description: "GitHub Action diagnosing CI failures while verifying every cited log line.",
    url: "https://github.com/Nigmat-future/ci-coroner",
  },
  {
    name: "metis",
    repoSlug: "metis",
    category: "infra",
    language: "JavaScript",
    description: "Local rule engine compiling repeated AI coding corrections into reviewable configs.",
    url: "https://github.com/Nigmat-future/metis",
  },
  {
    name: "hitch",
    repoSlug: "hitch",
    category: "tooling",
    language: "JavaScript",
    description: "Zero-dependency bridge linking existing AI provider configs to Pi and Oh My Pi.",
    url: "https://github.com/Nigmat-future/hitch",
  },
  {
    name: "omp-route",
    repoSlug: "omp-route",
    category: "tooling",
    language: "JavaScript",
    description: "Routing plan compiler ranking equivalent LLM providers into fallback chains.",
    url: "https://github.com/Nigmat-future/omp-route",
  },
  {
    name: "codex-zh-bridge",
    repoSlug: "codex-zh-bridge",
    category: "tooling",
    language: "JavaScript",
    description: "Localhost Responses API proxy translating Chinese prompts cleanly for Codex CLI.",
    url: "https://github.com/Nigmat-future/codex-zh-bridge",
  },
  {
    name: "rstudio-claude-style",
    repoSlug: "rstudio-claude-style",
    category: "tooling",
    language: "JavaScript",
    description: "Warm charcoal themes and Posit Assistant AI workflows for RStudio.",
    url: "https://github.com/Nigmat-future/rstudio-claude-style",
  },

  // Upstream PRs
  {
    name: "code-yeongyu/oh-my-openagent #5032",
    category: "prs",
    language: "TypeScript",
    status: "Merged",
    description: "fix(runtime-skills): support Node HTTP source server.",
    url: "https://github.com/code-yeongyu/oh-my-openagent/pull/5032",
  },
  {
    name: "BigPizzaV3/CodexPlusPlus #856",
    category: "prs",
    language: "TypeScript",
    status: "Merged",
    description: "feat: add CC Switch config ownership coordination.",
    url: "https://github.com/BigPizzaV3/CodexPlusPlus/pull/856",
  },
  {
    name: "snap-stanford/Biomni #303",
    category: "prs",
    language: "Python",
    status: "Open",
    description: "feat: add Research Knowledge Graph module (Phase 1).",
    url: "https://github.com/snap-stanford/Biomni/pull/303",
  },
  {
    name: "NousResearch/hermes-agent #43457",
    category: "prs",
    language: "Python / TS",
    status: "Open",
    description: "fix(desktop): single instance, model picker, and theme boot.",
    url: "https://github.com/NousResearch/hermes-agent/pull/43457",
  },
  {
    name: "NousResearch/hermes-agent #48656",
    category: "prs",
    language: "Python",
    status: "Open",
    description: "fix(tui): reap orphaned slash_worker processes on gateway startup.",
    url: "https://github.com/NousResearch/hermes-agent/pull/48656",
  },
  {
    name: "farion1231/cc-switch #8501",
    category: "prs",
    language: "Rust / TS",
    status: "Open",
    description: "feat(usage): remember time ranges per app.",
    url: "https://github.com/farion1231/cc-switch/pull/8501",
  },
];
