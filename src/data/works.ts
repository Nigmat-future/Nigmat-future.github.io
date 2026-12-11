export const circuit =
  "https://github.com/Nigmat-future/20260426-circuit-icb-pan-cancer-immune-checkpoint-blockade-resistance-cell-state-atlas";

export const studies = [
  {
    id: "circuit-icb",
    paperId: "circuit-2026",
    title: "CIRCUIT-ICB",
    year: "2025–2026",
    line: ["When a melanoma signature fails to replicate", "当黑色素瘤特征无法复现"],
    status: ["First author · Manuscript in preparation", "第一作者 · 手稿撰写中"],
    question: [
      "Does a cell-state score survive the move to an independent cohort?",
      "细胞状态评分换到独立队列后，还能复现吗？",
    ],
    contribution: [
      "I defined six malignant cell states by factorising published expression profiles, then fixed the signatures and scoring code before the external test.",
      "我对公开表达谱做非负矩阵分解，定义六种恶性细胞状态，并在外部检验前固定特征与评分代码。",
    ],
    openQuestion: [
      "Can a state distinguish patients within each cohort once differences between cohorts are removed?",
      "去除队列之间的差异后，同一队列内的评分还能区分患者吗？",
    ],
    method: [
      "The discovery set contained 43 pseudobulk profiles. The first test combined 27 and 49 melanoma patients. The revision tested two prespecified states in the independent Liu and Gide cohorts.",
      "发现阶段使用 43 个伪批量表达谱。初次检验合并两个黑色素瘤队列，分别有 27 和 49 名患者。修订分析在 Liu 和 Gide 独立队列检验预先指定的两种状态。",
    ],
    result: [
      "In the original pooled sample, states 01 and 05 both reached an AUROC of 0.729. Neither replicated in 191 external patients.",
      "在最初的合并样本中，状态 01 和 05 的 AUROC 均为 0.729。两者都未能在 191 名外部患者中复现。",
    ],
    limit: [
      "Differences in baseline scores and response rates between cohorts accounted for much of the pooled signal. The original associations do not establish a general predictor.",
      "合并信号很大一部分来自队列间评分与响应率差异。初始关联不足以支持通用预测。",
    ],
    links: [
      ["Revision", "修订记录", circuit + "/tree/master/revision_2026-12"],
      [
        "Source table",
        "原始汇总表",
        circuit + "/blob/master/results/tables/melanoma_only/validation/melanoma_univariable_ci.tsv",
      ],
      ["Simulation", "模拟实验", "#/lab/pool"],
    ],
  },
  {
    id: "bioagent",
    paperId: "bioagent-2026",
    title: "BioAgent",
    year: "2026",
    line: ["A traceable path from a paper to a result", "从文献到结果，每一步都可追溯"],
    status: [
      "First author · Research Square preprint · Under review",
      "第一作者 · Research Square 预印本 · 审稿中",
    ],
    question: [
      "What would someone need to check an agent’s analysis six months later?",
      "半年后复核智能体的分析，需要留下什么？",
    ],
    contribution: [
      "I built the command-line workflow, checkpoint and resume logic, Docker environment and automated tests. A reviewer can trace each result back to its inputs.",
      "我开发了命令行工作流、断点续跑机制、Docker 环境和自动化测试，让复核者可以从结果追溯到输入。",
    ],
    openQuestion: [
      "Which inputs and decisions must travel with a figure for another researcher to reproduce it?",
      "要让另一位研究者复现一张图，需要同时保留哪些输入和决策？",
    ],
    method: [
      "A literature record anchors the question. Dataset identifiers lead to code and intermediate checkpoints. Input hashes and random seeds accompany the report.",
      "从文献记录提出问题，经数据集标识符追溯分析代码和中间检查点。报告同时保留输入哈希值与随机种子。",
    ],
    result: [
      "The project reports ten integrated public repositories and three oncology and single-cell benchmarks, with step-level hash and seed records.",
      "项目接入 10 个公共资源库，并在 3 个肿瘤学和单细胞基准中记录分析步骤的哈希值和随机种子。",
    ],
    limit: [
      "An execution log can expose a missing control. It cannot decide whether the control was appropriate for the question.",
      "执行日志能暴露缺失的对照。对照是否适合研究问题，仍需研究者判断。",
    ],
    links: [
      ["Preprint", "预印本", "https://doi.org/10.21203/rs.3.rs-9535691/v1"],
      ["Code", "源代码", "https://github.com/Nigmat-future/Bioagent"],
    ],
  },
  {
    id: "hubgpt",
    paperId: "hubgpt-2026",
    title: "HubGPT",
    year: "2024–2026",
    line: ["Connecting gene rankings to the literature", "追溯基因排名背后的文献"],
    status: [
      "Co-first author · Peking University thesis · Under review",
      "共同第一作者 · 北京大学毕业论文 · 审稿中",
    ],
    question: ["Which evidence put a gene near the top of a ranking?", "哪些证据让一个基因排在前列？"],
    contribution: [
      "For my thesis I built the retrieval and ranking system, defined the Pri-value and R-value metrics, and compared the rankings with independent DepMap data.",
      "我在毕业论文中开发了文献检索与排序系统，定义 Pri-value 和 R-value 指标，并用独立的 DepMap 数据检验排名。",
    ],
    openQuestion: [
      "How much of a gene ranking reflects biological evidence, and how much reflects how often a gene is studied?",
      "基因排名有多少来自生物学证据，又有多少来自文献热度？",
    ],
    method: [
      "The workflow combines keyword retrieval, semantic search and pathway context. I tested the relationship between ranking and gene dependency in acute myeloid leukaemia.",
      "工作流结合关键词检索、语义搜索和通路背景。我在急性髓系白血病数据中检验排名与基因依赖性的关系。",
    ],
    result: [
      "The evaluation covered 24 TCGA cancer types. In AML, the reported Spearman correlation with DepMap was −0.37.",
      "评估涵盖 TCGA 的 24 种癌症。在急性髓系白血病中，与 DepMap 的 Spearman 相关系数为 −0.37。",
    ],
    limit: [
      "Publication frequency can shape a ranking. A high score is a reason to inspect the sources, not evidence of clinical benefit.",
      "文献数量会影响排名。高分值得追溯来源，不能据此推断临床获益。",
    ],
    links: [
      ["Code", "源代码", "https://github.com/Nigmat-future/HubGPT"],
      ["Methods", "方法说明", "https://github.com/Nigmat-future/HubGPT/blob/HEAD/docs/Methods_Update_EN_ZH.md"],
    ],
  },
  {
    id: "tumor-immunology",
    paperId: "cgt-2026",
    title: "Tumor immunology",
    year: "2023–2026",
    line: ["The immune environment of multiple myeloma", "多发性骨髓瘤的免疫微环境"],
    status: ["Co-first author · Cancer Gene Therapy · 2026", "共同第一作者 · Cancer Gene Therapy · 2026"],
    question: [
      "How does the marrow environment shape the response of CD8⁺ T cells?",
      "骨髓微环境如何影响 CD8⁺ T 细胞的反应？",
    ],
    contribution: [
      "I analysed single-cell RNA sequencing data from a mouse model of myeloma and reconstructed T-cell and myeloma-cell trajectories with Monocle 2 and 3.",
      "我分析了骨髓瘤小鼠模型的单细胞 RNA 测序数据，用 Monocle 2 和 3 重建 T 细胞及骨髓瘤细胞的分化轨迹。",
    ],
    openQuestion: [
      "How might a shift in the malignant cell population relate to the activation of nearby T cells?",
      "恶性细胞群的变化与周围 T 细胞的活化有什么联系？",
    ],
    method: [
      "Our team paired single-cell analysis with experimental measurements of CD8⁺ T-cell activation in the marrow microenvironment.",
      "团队将单细胞分析与实验测量结合，研究骨髓微环境中 CD8⁺ T 细胞的活化。",
    ],
    result: [
      "The paper reports changes in CD8⁺ T-cell activation in the combination arm. A separate pan-cancer study examined a ferroptosis signature across cohorts.",
      "论文报告了联合干预组中 CD8⁺ T 细胞活化的变化。另一项泛癌研究则考察了跨队列的铁死亡特征。",
    ],
    limit: [
      "These findings come from a preclinical model. A shift in the cell population alone cannot establish a treatment effect in patients.",
      "骨髓瘤结果来自临床前研究。泛癌特征研究使用不同队列，回答另一个问题。",
    ],
    links: [
      ["Article", "论文", "https://doi.org/10.1038/s41417-026-01078-9"],
      ["PubMed", "PubMed", "https://pubmed.ncbi.nlm.nih.gov/42661032/"],
      ["Pan-cancer paper", "泛癌论文", "https://doi.org/10.1097/JS9.0000000000005405"],
    ],
  },
] as const;

// Original validation table, ordered as pooled, GSE78220 and GSE91061.
// Use the pooled direction in both subgroups, with non-response positive for states 01 and 05.
export const scores = [
  [0.729, 0.606, 0.713],
  [0.533, 0.439, 0.474],
  [0.555, 0.528, 0.477],
  [0.627, 0.511, 0.605],
  [0.729, 0.556, 0.654],
  [0.518, 0.294, 0.615],
];
