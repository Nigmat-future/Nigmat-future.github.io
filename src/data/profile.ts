export type Localized<T = string> = {
  en: T;
  zh: T;
};

export const profile = {
  name: {
    en: "Nigmat Rahim",
    zh: "尼格麦提·热合木江",
  },
  shortMark: "N",
  placeDate: {
    en: "Imperial College London, 2026",
    zh: "伦敦帝国理工学院，2026",
  },
  hero: {
    affiliation: {
      en: "Imperial College London · Peking University",
      zh: "伦敦帝国理工学院 · 北京大学",
    },
    headline: {
      en: "Auditable computation for cancer and multiomics.",
      zh: "面向肿瘤与多组学的可审计计算。",
    },
    lead: {
      en: "Computational biologist and AI systems builder moving from single cells to clinical hypotheses.",
      zh: "计算生物学与人工智能系统研究者，专注从单细胞机制走向临床可验证的假设。",
    },
    primaryAction: { en: "Selected work", zh: "代表研究" },
    secondaryAction: { en: "Publications", zh: "论文" },
    plateTitle: { en: "Plate I", zh: "图版 I" },
    plateCaption: {
      en: "Illustrative embedding of a myeloma marrow niche: 4,200 simulated cells in nine states.",
      zh: "骨髓瘤骨髓微环境示意嵌入图：4,200 个模拟细胞，九种细胞状态。",
    },
    plateHint: { en: "Point at a population to read it; drag to lasso cells.", zh: "将指针移到细胞群上查看注释；拖动可圈选细胞。" },
    plateHintTouch: { en: "Tap a population to read it.", zh: "轻点细胞群查看注释。" },
  },
  nav: {
    work: { en: "Work", zh: "研究" },
    publications: { en: "Publications", zh: "论文" },
    software: { en: "Software", zh: "开源" },
    background: { en: "Background", zh: "履历" },
    contact: { en: "Contact", zh: "联系" },
  },
  sectionMeta: {
    selectedWorkTitle: { en: "Selected work", zh: "代表性研究" },
    selectedWorkLead: {
      en: "Four programs across multiomics and agents.",
      zh: "四项核心工作，涵盖生信智能体、文献检索、单细胞状态与肿瘤免疫。",
    },
    fieldQuestion: { en: "Question", zh: "问题" },
    fieldApproach: { en: "Approach", zh: "方法" },
    fieldReadout: { en: "Readout", zh: "结果" },
    fieldPipeline: { en: "Pipeline", zh: "流程" },
    publicationsTitle: { en: "Publications", zh: "论文与手稿" },
    publicationsLead: {
      en: "Peer-reviewed articles, abstracts, and work in review.",
      zh: "已发表期刊论文、会议摘要与在审工作。",
    },
    publishedGroup: { en: "Published", zh: "已发表" },
    inReviewGroup: { en: "In review and in preparation", zh: "在审与准备中" },
    softwareTitle: { en: "Open source", zh: "开源工具与贡献" },
    softwareLead: {
      en: "Research code I maintain, and patches sent upstream.",
      zh: "自己维护的科研代码，以及提交给上游社区的补丁。",
    },
    flagshipGroup: { en: "Research software", zh: "科研软件" },
    upstreamGroup: { en: "Upstream contributions", zh: "上游社区贡献" },
    alsoGroup: { en: "Also built", zh: "其他项目" },
    allRepos: { en: "All repositories on GitHub", zh: "在 GitHub 查看全部仓库" },
    backgroundTitle: { en: "Training and record", zh: "教育与科研训练" },
    backgroundLead: {
      en: "Clinical laboratory medicine, then applied multiomics.",
      zh: "从临床检验医学到生物医学应用多组学。",
    },
    closeHeading: { en: "Correspondence", zh: "学术交流与联系" },
    closeQuote: {
      en: "Verify the controls before releasing any result.",
      zh: "先验证质控，再发布结果。",
    },
    closeLetter: {
      en: "Every pipeline I build starts from that clinical laboratory rule. I welcome collaborations in single-cell multiomics, tumor immunology, and auditable scientific software.",
      zh: "这是临床检验科训练留给我的准则，也是我搭建每一条计算流程的起点。欢迎在单细胞多组学、肿瘤免疫学与可审计科研软件方向开展学术合作与交流。",
    },
    contactNote: {
      en: "Public academic and code profiles.",
      zh: "已核验的公开学术与代码主页。",
    },
    backToTop: { en: "Back to top", zh: "回到顶部" },
  },
  links: {
    github: "https://github.com/Nigmat-future",
    researchgate: "https://www.researchgate.net/profile/Nigmat-Rahim",
    pubmed: "https://pubmed.ncbi.nlm.nih.gov/42661032/",
  },
} as const;
