import type { Localized } from "./profile";

export interface WorkMetric {
  value: string;
  label: Localized;
}

export interface WorkLink {
  label: Localized;
  url: string;
}

export interface WorkCase {
  id: string;
  year: string;
  title: string;
  shortTitle: string;
  venue: Localized;
  role: Localized;
  oneLine: Localized;
  question: Localized;
  method: Localized;
  metrics: WorkMetric[];
  diagramTitle: Localized;
  pipelineSteps: string[];
  links: WorkLink[];
}

export const workCases: WorkCase[] = [
  {
    id: "bioagent",
    year: "2026",
    title: "BioAgent",
    shortTitle: "BioAgent",
    venue: {
      en: "Research Square preprint, BMC Bioinformatics under review",
      zh: "Research Square 预印本，BMC Bioinformatics 在审",
    },
    role: { en: "First author", zh: "独立第一作者" },
    oneLine: {
      en: "Auditable multi-agent translational bioinformatics loop.",
      zh: "面向可复现转化生物信息学的可审计多智能体端到端科研系统。",
    },
    question: {
      en: "Agents lose provenance, skip controls, or drop random seeds in omics workflows.",
      zh: "自主科研智能体在执行多步生信流程时，常因缺乏数据溯源、跳过校验或随机种子失控而无法复现。",
    },
    method: {
      en: "LangGraph loop connecting PubMed/GEO/GDC/ENCODE retrieval, sandboxed Python, SQLite checkpoints, SHA hashes, and LaTeX output.",
      zh: "基于 LangGraph 构建多智能体闭环，覆盖文献综述、假设生成、公共库取数、沙箱脚本执行、SQLite 断点续传、文件 SHA 哈希留痕与 LaTeX 论文导出。",
    },
    metrics: [
      { value: "10", label: { en: "Public repositories integrated", zh: "集成公共生物医学库" } },
      { value: "3", label: { en: "Oncology and scRNA-seq benchmarks", zh: "肿瘤与单细胞基准任务" } },
      { value: "100%", label: { en: "Step-level SHA and seed provenance", zh: "全步骤哈希与种子溯源" } },
    ],
    diagramTitle: {
      en: "BioAgent execution and provenance loop",
      zh: "BioAgent 执行与溯源闭环架构",
    },
    pipelineSteps: ["Literature", "Hypothesis", "Data Hash", "Sandbox Run", "LaTeX Export"],
    links: [
      { label: { en: "Preprint", zh: "预印本" }, url: "https://doi.org/10.21203/rs.3.rs-9535691/v1" },
      { label: { en: "Repository", zh: "代码仓库" }, url: "https://github.com/Nigmat-future/Bioagent" },
    ],
  },
  {
    id: "hubgpt",
    year: "2024 to 2026",
    title: "HubGPT",
    shortTitle: "HubGPT",
    venue: {
      en: "Advanced Science under review, Peking University B.S. Thesis",
      zh: "Advanced Science 在审，北京大学本科毕业论文",
    },
    role: { en: "Co-first author (listed first)", zh: "共同第一作者（第一顺位）" },
    oneLine: {
      en: "Hybrid RAG target scoring verified on DepMap.",
      zh: "经 DepMap CRISPR 功能依赖性验证的检索增强关键基因与通路排序框架。",
    },
    question: {
      en: "Conventional GO and KEGG enrichment treats pathways as unordered sets, ranking generic infection terms above cancer drivers.",
      zh: "传统 GO 与 KEGG 富集仅基于基因重叠统计，常在肿瘤分析中将无关感染通路排在核心致癌通路之前。",
    },
    method: {
      en: "Fused 60% Qwen3-0.6B ONNX vectors with 40% BM25, recency decay, MeSH alignment, and MMR to score R-value and Pri-value across 24 cancers.",
      zh: "融合本地 Qwen3-0.6B 向量检索（60%）与 BM25（40%）、时效加权、MeSH 匹配与 MMR 去冗余，在 24 种癌症中构建 R-value 与 Pri-value 量化指标。",
    },
    metrics: [
      { value: "-0.37", label: { en: "Spearman rho vs DepMap in AML", zh: "AML 通路与 DepMap 负相关" } },
      { value: "0.949", label: { en: "Best drug-target ranking AUC", zh: "药物靶点识别最高 AUC" } },
      { value: "24", label: { en: "TCGA cancer types evaluated", zh: "跨癌种系统评估数" } },
    ],
    diagramTitle: {
      en: "HubGPT hybrid retrieval and scoring flow",
      zh: "HubGPT 混合检索与通路重排流程",
    },
    pipelineSteps: ["EuropePMC", "BM25 + Qwen3", "Recency + MMR", "Pri / R Score", "DepMap Check"],
    links: [
      { label: { en: "Repository", zh: "代码仓库" }, url: "https://github.com/Nigmat-future/HubGPT" },
    ],
  },
  {
    id: "circuit-icb",
    year: "2025 to 2026",
    title: "CIRCUIT-ICB",
    shortTitle: "CIRCUIT-ICB",
    venue: {
      en: "Manuscript, code public",
      zh: "手稿，代码已公开",
    },
    role: { en: "First author", zh: "独立第一作者" },
    oneLine: {
      en: "Malignant NMF states, stress-tested across ICB cohorts.",
      zh: "基于单细胞 NMF 分解与跨队列压力测试的免疫治疗耐药恶性状态图谱。",
    },
    question: {
      en: "Single-cell resistance signatures break down in clinical bulk RNA cohorts due to housekeeping genes and tumor purity.",
      zh: "单细胞研究提出的耐药基因程序向临床大样本转录组迁移时，常受管家基因主导、肿瘤纯度稀释与队列异质性干扰。",
    },
    method: {
      en: "Filtered 120+ housekeeping genes across 43 melanoma scRNA pseudobulks, derived k=6 NMF states with 2x specificity, and ran 6-cohort stress tests.",
      zh: "在 43 个黑色素瘤单细胞伪混池样本中剔除 120 余个管家基因并执行 2 倍特异性过滤（k=6 稳定态），完成外部队列与六队列三癌种压力验证。",
    },
    metrics: [
      { value: "43", label: { en: "Melanoma scRNA pseudobulk samples", zh: "黑色素瘤单细胞伪混池样本" } },
      { value: "6", label: { en: "Stable NMF states (k)", zh: "稳定 NMF 状态数 (k)" } },
      { value: "9,163", label: { en: "Pan-cancer TCGA primary tumors scored", zh: "TCGA 泛癌原发瘤打分样本" } },
    ],
    diagramTitle: {
      en: "CIRCUIT-ICB state discovery and validation",
      zh: "CIRCUIT-ICB 恶性状态发现与迁移验证",
    },
    pipelineSteps: ["43 Pseudobulks", "Filter 120+ HK", "NMF (k=6)", "Rank Score", "6-Cohort Test"],
    links: [
      {
        label: { en: "Repository", zh: "代码仓库" },
        url: "https://github.com/Nigmat-future/20260426-circuit-icb-pan-cancer-immune-checkpoint-blockade-resistance-cell-state-atlas",
      },
    ],
  },
  {
    id: "tumor-immunology",
    year: "2023 to 2026",
    title: "Myeloma and Pan-Cancer Multiomics",
    shortTitle: "Tumor Immunology",
    venue: {
      en: "Cancer Gene Therapy 2026, International Journal of Surgery 2026, Blood 2025",
      zh: "Cancer Gene Therapy 2026，International Journal of Surgery 2026，Blood 2025",
    },
    role: { en: "Co-first and first author", zh: "共同第一作者及第一作者" },
    oneLine: {
      en: "Myeloma T-cell and ferroptosis multiomics.",
      zh: "多发性骨髓瘤 CD8+ T 细胞激活机制、双靶点 CAR-T 逃逸与泛癌铁死亡多组学图谱。",
    },
    question: {
      en: "Selinexor drives adenosine escape in multiple myeloma, while pan-cancer ferroptosis lacks cross-cohort patient stratification.",
      zh: "核输出抑制剂塞利尼索可诱发 CD73 介导的腺苷免疫逃逸，同时泛癌铁死亡微环境重塑尚缺跨队列量化评分工具。",
    },
    method: {
      en: "Profiled 213,128 single cells under CD73 + selinexor, pooled 10,510 TCGA and 3.29M single cells for Fp.Sig, and mapped MIF/CD74 CAR-T relapse.",
      zh: "解析 21 万余个单细胞揭示 CD73 抑制剂协同塞利尼索机制；整合 10,510 例 TCGA 与 329 万单细胞构建 Fp.Sig 及 R Shiny 平台；揭示 CAR-T 耐药中的 MIF/CD74 逃逸轴。",
    },
    metrics: [
      { value: "62%", label: { en: "Combo tumor inhibition (CGT 2026)", zh: "联合抑瘤率（CGT 2026）" } },
      { value: "0.78", label: { en: "Fp.Sig ICI response AUC (IJS 2026)", zh: "Fp.Sig 免疫治疗预测 AUC" } },
      { value: "89.6%", label: { en: "Bispecific CAR-T pooled ORR", zh: "双特异性 CAR-T 汇总缓解率" } },
    ],
    diagramTitle: {
      en: "Translational tumor immunology integration",
      zh: "多组学与单细胞肿瘤免疫转化路径",
    },
    pipelineSteps: ["TCGA / GEO", "scRNA Monocle", "101 ML Models", "Wet-Lab Check", "R Shiny App"],
    links: [
      { label: { en: "CGT Paper", zh: "CGT 原文" }, url: "https://doi.org/10.1038/s41417-026-01078-9" },
      { label: { en: "IJS Paper", zh: "IJS 原文" }, url: "https://doi.org/10.1097/JS9.0000000000005405" },
      { label: { en: "Shiny Tool", zh: "在线工具" }, url: "https://puh3.shinyapps.io/FpSig_predict/" },
    ],
  },
];
