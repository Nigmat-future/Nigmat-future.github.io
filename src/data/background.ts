export interface RecordRow {
  period: string;
  title: string;
  org: string;
  detail: string;
}

export const educationRows: RecordRow[] = [
  {
    period: "2026 to 2027",
    title: "MSc Applied Multiomics",
    org: "Imperial College London",
    detail: "Multiomics and gene editing.",
  },
  {
    period: "2022 to 2026",
    title: "B.S. Medical Technology",
    org: "Peking University Health Science Center",
    detail: "Thesis: HubGPT target ranking.",
  },
  {
    period: "Summer",
    title: "Mind, Body, and Health",
    org: "UC Berkeley",
    detail: "Visiting coursework.",
  },
];

export const experienceRows: RecordRow[] = [
  {
    period: "2023 to present",
    title: "Bioinformatics Researcher",
    org: "PKU Third Hospital, Hematology Lab",
    detail: "Single-cell myeloma and ferroptosis modeling.",
  },
  {
    period: "2025",
    title: "Clinical Laboratory Intern",
    org: "PKU Third Hospital",
    detail: "Hematology, qPCR, flow cytometry QC.",
  },
  {
    period: "2025",
    title: "Visiting Collaborator",
    org: "Ruijin Hospital, SJTU",
    detail: "Bispecific vs. BCMA CAR-T scRNA analysis.",
  },
  {
    period: "2023 to 2026",
    title: "Study Group Founder",
    org: "Peking University Health Science Center",
    detail: "R, TCGA, GEO, and AlphaFold workshops.",
  },
];

export const honorRows: RecordRow[] = [
  {
    period: "2025",
    title: "Award for Scientific Research",
    org: "PKU Health Science Center",
    detail: "Computational oncology research.",
  },
  {
    period: "2025",
    title: "Stanford RNA 3D Folding, Bronze",
    org: "Kaggle",
    detail: "Rank 131 / 1,516 teams (top 9%).",
  },
  {
    period: "2024",
    title: "Innovation Program, 2nd Prize",
    org: "PKU Third Hospital",
    detail: "Clinical laboratory computational study.",
  },
];

export const skillSummary = {
  languages: "Uyghur, Mandarin Chinese, English; French and German (basic).",
  stacks: "Python (PyTorch, Scanpy), R (Seurat, Shiny), TypeScript, Docker, Snakemake, LangGraph.",
};
