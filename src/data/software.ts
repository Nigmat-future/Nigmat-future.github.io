import type { Localized } from "./profile";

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
  description: Localized;
  url: string;
  /** Shown in the main research software list. */
  flagship?: boolean;
  /** Kept in the data but left off the page. */
  listed?: boolean;
}

export const EXCLUDED_REPO_NAMES = new Set<string>([
  "thyroid-quiz",
  "ThyroPADA",
  "Nigmat-future",
  "Nigmat-future.github.io",
  "Nigmat",
  "organoid_cart_3d",
  "protein_3d_folding",
  "casmi26",
  "noel-atelier",
]);

export const softwareCategories: { id: SoftwareCategory; label: Localized }[] = [
  { id: "bio", label: { en: "Biomedical AI", zh: "生信 AI" } },
  { id: "infra", label: { en: "Agent infrastructure", zh: "智能体基建" } },
  { id: "neuro", label: { en: "Neural decoding and figures", zh: "神经解码与科研图形" } },
  { id: "tooling", label: { en: "Developer tools", zh: "开发工具" } },
  { id: "prs", label: { en: "Upstream PRs", zh: "社区贡献 PR" } },
];

export const softwareItems: SoftwareItem[] = [
  // Biomedical AI
  {
    name: "Bioagent",
    flagship: true,
    repoSlug: "Bioagent",
    category: "bio",
    language: "Python",
    description: {
      en: "LangGraph loop from literature to LaTeX.",
      zh: "基于 LangGraph 的端到端可审计生信科研多智能体系统。",
    },
    url: "https://github.com/Nigmat-future/Bioagent",
  },
  {
    name: "HubGPT",
    flagship: true,
    repoSlug: "HubGPT",
    category: "bio",
    language: "JavaScript",
    description: {
      en: "Biomedical RAG using ONNX and Reactome.",
      zh: "融合本地 ONNX 嵌入与文献检索的关键基因通路评分工作台。",
    },
    url: "https://github.com/Nigmat-future/HubGPT",
  },
  {
    name: "CIRCUIT-ICB",
    flagship: true,
    repoSlug: "20260426-circuit-icb-pan-cancer-immune-checkpoint-blockade-resistance-cell-state-atlas",
    category: "bio",
    language: "Python",
    description: {
      en: "Snakemake NMF states for ICB cohorts.",
      zh: "基于 Snakemake 与 NMF 的恶性细胞耐药状态发现与跨队列验证流程。",
    },
    url: "https://github.com/Nigmat-future/20260426-circuit-icb-pan-cancer-immune-checkpoint-blockade-resistance-cell-state-atlas",
  },
  {
    name: "TopoLogos",
    flagship: true,
    repoSlug: "TopoLogos",
    category: "bio",
    language: "Python",
    description: {
      en: "Spatial transcriptomics reasoning assistant.",
      zh: "结合 BioMCP 与三学派思辨框架的空间转录组学推理助手。",
    },
    url: "https://github.com/Nigmat-future/TopoLogos",
  },
  {
    name: "cellhop",
    flagship: true,
    repoSlug: "cellhop",
    category: "bio",
    language: "Python / R",
    description: {
      en: "Direct AnnData to Seurat conversion in memory.",
      zh: "一行代码实现 Python AnnData 与 R Seurat 无痕双向转换。",
    },
    url: "https://github.com/Nigmat-future/cellhop",
  },
  {
    name: "rverflow",
    flagship: true,
    repoSlug: "rverflow",
    category: "bio",
    language: "Python",
    description: {
      en: "R dependency conflict resolver across CRAN and Bioconductor.",
      zh: "解决生信复现中跨源 R 包版本与历史环境冲突的预检工具。",
    },
    url: "https://github.com/Nigmat-future/rverflow",
  },
  {
    name: "biomedical-codex-skills",
    repoSlug: "biomedical-codex-skills",
    category: "infra",
    language: "Python",
    description: {
      en: "Nine skills for omics QC, triage, and HPC setup.",
      zh: "覆盖组学质控、流程排障与论文转代码的九合一生信智能体技能库。",
    },
    url: "https://github.com/Nigmat-future/biomedical-codex-skills",
  },
  {
    name: "pretext-med",
    repoSlug: "pretext-med",
    category: "neuro",
    language: "HTML",
    description: {
      en: "Zero-shift streaming clinical report layout.",
      zh: "零版面抖动流式渲染的临床报告生成界面。",
    },
    url: "https://github.com/Nigmat-future/pretext-med",
  },
  {
    name: "scicolors",
    repoSlug: "scicolors",
    category: "neuro",
    language: "TypeScript",
    description: {
      en: "Color palette generator for scientific figures.",
      zh: "面向学术期刊插图的科研配色工具库。",
    },
    url: "https://github.com/Nigmat-future/scicolors",
  },

  // Neuroscience
  {
    name: "neurocalib-bench",
    repoSlug: "neurocalib-bench",
    category: "neuro",
    language: "Python",
    description: {
      en: "CPU-only cross-day neural decoding benchmark under fixed 0 to 30s budgets.",
      zh: "固定新日数据预算下的纯 CPU 跨天脑机接口运动解码校准基准。",
    },
    url: "https://github.com/Nigmat-future/neurocalib-bench",
  },
  {
    name: "mini-telepathy",
    repoSlug: "mini-telepathy",
    category: "neuro",
    language: "Python / HTML5",
    description: {
      en: "64-channel M1 spike-to-cursor simulator with Kalman filter and 60 FPS canvas.",
      zh: "64 通道运动皮层脉冲脑机接口模拟器与 60 FPS 实时卡尔曼解码控制台。",
    },
    url: "https://github.com/Nigmat-future/mini-telepathy",
  },

  // AI Infrastructure
  {
    name: "axon",
    repoSlug: "axon",
    category: "infra",
    language: "Python",
    description: {
      en: "Local-first LLM gateway auto-discovering machine keys into one endpoint.",
      zh: "自动扫描本机密钥指纹并聚合 OpenAI/Anthropic 协议的本地路由网关。",
    },
    url: "https://github.com/Nigmat-future/axon",
  },
  {
    name: "skillgenesis",
    repoSlug: "skillgenesis",
    category: "infra",
    language: "TypeScript",
    description: {
      en: "Self-evolving executable TypeScript skill system with adversarial self-play.",
      zh: "基于对抗自博弈与回归门控的智能体可执行技能自进化系统。",
    },
    url: "https://github.com/Nigmat-future/skillgenesis",
  },
  {
    name: "ci-coroner",
    repoSlug: "ci-coroner",
    category: "infra",
    language: "TypeScript",
    description: {
      en: "GitHub Action diagnosing CI failures while verifying every cited log line.",
      zh: "自动压缩日志、脱敏并校验引用原文的 CI 故障诊断 GitHub Action。",
    },
    url: "https://github.com/Nigmat-future/ci-coroner",
  },
  {
    name: "metis",
    repoSlug: "metis",
    category: "infra",
    language: "JavaScript",
    description: {
      en: "Local rule engine compiling repeated AI coding corrections into reviewable configs.",
      zh: "将 AI 编程重复纠偏提炼为可审查本地规范的规则引擎。",
    },
    url: "https://github.com/Nigmat-future/metis",
  },
  {
    name: "hitch",
    repoSlug: "hitch",
    category: "tooling",
    language: "JavaScript",
    description: {
      en: "Zero-dependency bridge linking existing AI provider configs to Pi and Oh My Pi.",
      zh: "零运行时依赖的本地供应商配置桥接工具（pi-hitch）。",
    },
    url: "https://github.com/Nigmat-future/hitch",
  },
  {
    name: "omp-route",
    repoSlug: "omp-route",
    category: "tooling",
    language: "JavaScript",
    description: {
      en: "Routing plan compiler ranking equivalent LLM providers into fallback chains.",
      zh: "面向 Oh My Pi 的等价模型发现与配额排序故障转移编译器。",
    },
    url: "https://github.com/Nigmat-future/omp-route",
  },
  {
    name: "codex-zh-bridge",
    repoSlug: "codex-zh-bridge",
    category: "tooling",
    language: "JavaScript",
    description: {
      en: "Localhost Responses API proxy translating Chinese prompts cleanly for Codex CLI.",
      zh: "Codex CLI 与 Responses API 之间的中英双向实时翻译代理。",
    },
    url: "https://github.com/Nigmat-future/codex-zh-bridge",
  },
  {
    name: "rstudio-claude-style",
    repoSlug: "rstudio-claude-style",
    category: "tooling",
    language: "JavaScript",
    description: {
      en: "Warm charcoal themes and Posit Assistant AI workflows for RStudio.",
      zh: "受 Claude 启发的 RStudio 暖炭灰主题与科研 AI 工作流。",
    },
    url: "https://github.com/Nigmat-future/rstudio-claude-style",
  },
  {
    name: "roast-my-pi",
    listed: false,
    repoSlug: "roast-my-pi",
    category: "tooling",
    language: "HTML",
    description: {
      en: "Publication and grant network analyzer evaluating academic advisor independence.",
      zh: "解析发表与基金网络的导师学术独立性数据画像工具。",
    },
    url: "https://github.com/Nigmat-future/roast-my-pi",
  },

  // Upstream PRs
  {
    name: "code-yeongyu/oh-my-openagent #5032",
    category: "prs",
    language: "TypeScript",
    status: "Merged",
    description: {
      en: "fix(runtime-skills): support Node HTTP source server.",
      zh: "已合入：支持运行时技能的 Node HTTP 源服务加载。",
    },
    url: "https://github.com/code-yeongyu/oh-my-openagent/pull/5032",
  },
  {
    name: "BigPizzaV3/CodexPlusPlus #856",
    category: "prs",
    language: "TypeScript",
    status: "Merged",
    description: {
      en: "feat: add CC Switch config ownership coordination.",
      zh: "已合入：新增 CC Switch 配置所有权协调机制。",
    },
    url: "https://github.com/BigPizzaV3/CodexPlusPlus/pull/856",
  },
  {
    name: "snap-stanford/Biomni #303",
    category: "prs",
    language: "Python",
    status: "Open",
    description: {
      en: "feat: add Research Knowledge Graph module (Phase 1).",
      zh: "开放中：为斯坦福 Biomni 新增科研知识图谱模块。",
    },
    url: "https://github.com/snap-stanford/Biomni/pull/303",
  },
  {
    name: "NousResearch/hermes-agent #43457",
    category: "prs",
    language: "Python / TS",
    status: "Open",
    description: {
      en: "fix(desktop): single instance, model picker, and theme boot.",
      zh: "开放中：修复桌面端单实例检测、模型选择器与主题初始化。",
    },
    url: "https://github.com/NousResearch/hermes-agent/pull/43457",
  },
  {
    name: "NousResearch/hermes-agent #48656",
    category: "prs",
    language: "Python",
    status: "Open",
    description: {
      en: "fix(tui): reap orphaned slash_worker processes on gateway startup.",
      zh: "开放中：修复网关启动时清理孤儿 slash_worker 进程的问题。",
    },
    url: "https://github.com/NousResearch/hermes-agent/pull/48656",
  },
  {
    name: "farion1231/cc-switch #8501",
    category: "prs",
    language: "Rust / TS",
    status: "Open",
    description: {
      en: "feat(usage): remember time ranges per app.",
      zh: "开放中：按应用独立记忆用量统计时间范围。",
    },
    url: "https://github.com/farion1231/cc-switch/pull/8501",
  },
];
