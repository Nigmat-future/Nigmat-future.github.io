import type { Localized } from "./profile";

export interface RecordRow {
  period: string;
  title: Localized;
  org: Localized;
  detail: Localized;
}

export const educationRows: RecordRow[] = [
  {
    period: "2026 to 2027",
    title: {
      en: "MSc Applied Multiomics",
      zh: "生物医学应用多组学理学硕士",
    },
    org: {
      en: "Imperial College London",
      zh: "英国帝国理工学院（Imperial College London）",
    },
    detail: {
      en: "Multiomics and gene editing.",
      zh: "代谢、消化与生殖系；系统修读多组学研究、非编码 RNA、基因编辑与体内外建模。",
    },
  },
  {
    period: "2022 to 2026",
    title: {
      en: "B.S. Medical Technology",
      zh: "医学检验技术理学学士",
    },
    org: {
      en: "Peking University Health Science Center",
      zh: "北京大学医学部医学技术研究院",
    },
    detail: {
      en: "Thesis: HubGPT target ranking.",
      zh: "融合临床检验、分子诊断与模式识别课程，本科毕业论文围绕 HubGPT 展开（导师：赵阳、张伟龙）。",
    },
  },
  {
    period: "Summer",
    title: {
      en: "Mind, Body, and Health",
      zh: "暑期跨学科访学课程",
    },
    org: {
      en: "UC Berkeley",
      zh: "加州大学伯克利分校",
    },
    detail: {
      en: "Visiting coursework.",
      zh: "探讨肿瘤及慢性疾病中的身心交互机制与临床干预。",
    },
  },
];

export const experienceRows: RecordRow[] = [
  {
    period: "2023 to present",
    title: {
      en: "Bioinformatics Researcher",
      zh: "转化生物信息学科研骨干",
    },
    org: {
      en: "PKU Third Hospital, Hematology Lab",
      zh: "北京大学第三医院血液内科（张伟龙课题组）",
    },
    detail: {
      en: "Single-cell myeloma and ferroptosis modeling.",
      zh: "主导多发性骨髓瘤单细胞机制、泛癌铁死亡特征及 RAG 靶点排序研究。",
    },
  },
  {
    period: "2025",
    title: {
      en: "Clinical Laboratory Intern",
      zh: "检验科临床轮转实习生",
    },
    org: {
      en: "PKU Third Hospital",
      zh: "北京大学第三医院检验科",
    },
    detail: {
      en: "Hematology, qPCR, flow cytometry QC.",
      zh: "完成生化、免疫、血液、微生物与分子诊断六个月轮转，执行 qPCR、流式分析及每日室内质控。",
    },
  },
  {
    period: "2025",
    title: {
      en: "Visiting Collaborator",
      zh: "课题合作研究者",
    },
    org: {
      en: "Ruijin Hospital, SJTU",
      zh: "上海交通大学医学院附属瑞金医院（徐大康教授课题组）",
    },
    detail: {
      en: "Bispecific vs. BCMA CAR-T scRNA analysis.",
      zh: "对比双特异性与 BCMA 单靶点 CAR-T 临床疗效并解析 MIF/CD74 免疫逃逸信号。",
    },
  },
  {
    period: "2023 to 2026",
    title: {
      en: "Study Group Founder",
      zh: "副班长与学习委员",
    },
    org: {
      en: "Peking University Health Science Center",
      zh: "北京大学医学部医学技术专业",
    },
    detail: {
      en: "R, TCGA, GEO, and AlphaFold workshops.",
      zh: "发起 R 语言与 TCGA/GEO/AlphaFold 生信学习小组及 Transformer 医学前沿读书会。",
    },
  },
];

export const honorRows: RecordRow[] = [
  {
    period: "2025",
    title: {
      en: "Award for Scientific Research",
      zh: "北京大学医学部优秀科研奖",
    },
    org: { en: "PKU Health Science Center", zh: "北京大学医学部" },
    detail: {
      en: "Computational oncology research.",
      zh: "表彰本科期间在计算肿瘤学与医院协同研究中的持续科研产出。",
    },
  },
  {
    period: "2025",
    title: {
      en: "Stanford RNA 3D Folding, Bronze",
      zh: "Kaggle 斯坦福 RNA 三维折叠挑战赛铜牌",
    },
    org: { en: "Kaggle", zh: "Kaggle 国际竞赛" },
    detail: {
      en: "Rank 131 / 1,516 teams (top 9%).",
      zh: "全球 1,516 支参赛队伍中排名第 131 位（前 9%）。",
    },
  },
  {
    period: "2024",
    title: {
      en: "Innovation Program, 2nd Prize",
      zh: "北京大学第三医院大学生创新项目二等奖",
    },
    org: { en: "PKU Third Hospital", zh: "北京大学第三医院" },
    detail: {
      en: "Clinical laboratory computational study.",
      zh: "表彰临床检验与计算分析结合的学生主导创新研究。",
    },
  },
];

export const skillSummary = {
  languages: {
    en: "Uyghur, Mandarin Chinese, English; French and German (basic).",
    zh: "维吾尔语、汉语（双母语），英语（流利学术读写），法语与德语（基础）。",
  },
  stacks: {
    en: "Python (PyTorch, Scanpy), R (Seurat, Shiny), TypeScript, Docker, Snakemake, LangGraph.",
    zh: "Python (PyTorch, scikit-learn, Scanpy), R (Seurat, Monocle, Shiny), TypeScript, FastAPI, Docker, Snakemake, LangGraph。",
  },
};
