import { ArrowRight, ArrowUpRight } from "../components/Icons";
import { useChinese } from "../lib/language";
import { profile } from "../data/profile";
import { circuit, studies } from "../data/works";
import { publications } from "../data/publications";

export function ResearchProfile() {
  const cn = useChinese();
  return (
    <article className="wrap page profile">
      <header className="pageHead">
        <p className="eyebrow">{cn ? "研究简历" : "Research profile"}</p>
        <h1>{profile.name}</h1>
        <p>
          {cn
            ? "帝国理工学院 · 生物医学应用多组学硕士在读　/　北京大学 · 医学技术学士"
            : "MSc student in Applied Multiomics in Biomedicine, Imperial College London · BSc, Peking University"}
        </p>
        <div className="links">
          <a href={profile.cv} target="_blank" rel="noreferrer">
            {cn ? "完整简历" : "Full CV"} (PDF) <ArrowUpRight />
          </a>
          <a href={"mailto:" + profile.email}>
            {profile.email} <ArrowUpRight />
          </a>
          <a href={profile.github}>
            GitHub <ArrowUpRight />
          </a>
          <button className="under" onClick={() => window.print()}>
            {cn ? "打印单页" : "Print profile"}
          </button>
        </div>
      </header>
      <section className="line">
        <h2>{cn ? "研究方向" : "Research focus"}</h2>
        <p>
          {cn
            ? "我研究肿瘤中的细胞状态与免疫应答，关注一个问题：在一组患者中发现的信号，换到另一组患者还成立吗？"
            : "I study tumour cell states and immune response. I want to know which signals found in one group of patients hold up in another."}
        </p>
      </section>
      <section className="line">
        <h2>{cn ? "核心能力" : "Methods"}</h2>
        <p>
          {cn
            ? "单细胞 RNA 测序分析与轨迹重建（Seurat、Monocle），多组学整合与跨队列验证（Python、R），可复核的 AI 工作流（LangGraph、Docker）。"
            : "Single-cell RNA analysis and trajectory inference with Seurat and Monocle. Multiomics integration and cross-cohort validation in Python and R. Auditable AI workflows with LangGraph and Docker."}
        </p>
      </section>
      <section className="line">
        <h2>{cn ? "代表成果" : "Selected work"}</h2>
        <div className="highlights">
          <a href="#/research/tumor-immunology">
            <strong>CD73 · Cancer Gene Therapy</strong>
            <span>
              {cn ? "共同一作 · 小鼠骨髓瘤单细胞分析" : "Co-first author · Single-cell analysis of mouse myeloma"}
            </span>
            <ArrowRight />
          </a>
          <a href="#/research/circuit-icb">
            <strong>CIRCUIT-ICB</strong>
            <span>
              {cn
                ? "第一作者 · 191 人独立验证未能复现，手稿撰写中"
                : "First author · Failed replication in 191 patients, manuscript in preparation"}
            </span>
            <ArrowRight />
          </a>
          <a href="#/research/bioagent">
            <strong>BioAgent</strong>
            <span>
              {cn
                ? "第一作者 · 可追溯分析工作流，预印本"
                : "First author · Traceable analysis workflows, preprint"}
            </span>
            <ArrowRight />
          </a>
        </div>
      </section>
      <section className="line">
        <h2>{cn ? "未来研究兴趣" : "PhD interests"}</h2>
        <p>
          {cn
            ? "我希望研究如何区分稳定的免疫信号与队列差异，并探索如何让其他实验室复核 AI 辅助分析中的每一步。"
            : "I want to separate reproducible immune signals from cohort effects and make each step of AI-assisted analysis open to independent review."}
        </p>
      </section>
      <div className="related links">
        <a href="#/progress">
          {cn ? "研究进展" : "Research in progress"} <ArrowRight />
        </a>
        <a href="#/publications">
          {cn ? "论文" : "Publications"} <ArrowRight />
        </a>
        <a href="#/about">
          {cn ? "教育与经历" : "Education & experience"} <ArrowRight />
        </a>
      </div>
    </article>
  );
}

const log = [
  [
    "2026.12",
    "External validation",
    "外部验证",
    "Neither prespecified state replicated in 191 patients. The revision separates within-cohort comparisons from comparisons across cohorts.",
    "两个预设状态都未在 191 名患者中复现。修订分析将队列内比较与队列间比较分开。",
    circuit + "/tree/master/revision_2026-12",
  ],
  [
    "2026.12.03",
    "Analysis plan",
    "分析计划",
    "The plan specified how to test the frozen scores before inspecting the external results.",
    "在查看外部评分前，分析计划已明确如何检验固定的特征评分。",
    circuit + "/blob/master/revision_2026-12/external_validation/analysis_plan_2026-12-03_zh.md",
  ],
  [
    "d59b20d",
    "Frozen baseline",
    "冻结基线",
    "Six cell states, seven benchmark signatures and the scoring code were fixed before external testing.",
    "在外部检验前，固定六种细胞状态、七个基准特征和评分代码。",
    circuit + "/tree/d59b20d2312e3c39b39104c191257469fd127117",
  ],
];

export function Progress({ compact = false }: { compact?: boolean }) {
  const cn = +useChinese();
  const Heading = compact ? "h2" : "h1";
  return (
    <section className={"wrap page progress" + (compact ? " compact" : "")}>
      <header className="pageHead">
        <p className="eyebrow">{cn ? "研究问题 · 2026 年 12 月" : "Open questions · December 2026"}</p>
        <Heading>
          {cn ? (
            "研究进展"
          ) : (
            <>
              Research <i>in progress</i>
            </>
          )}
        </Heading>
      </header>
      {studies.map((s) => {
        const p = publications.find((p) => p.id === s.paperId);
        if (!p || p.status === "published") return null;
        return (
          <a className="openStudy" key={s.id} href={"#/research/" + s.id}>
            <div>
              <h3>{s.title}</h3>
              <span>
                {p.status === "in_review"
                  ? cn
                    ? "审稿中"
                    : "Under review"
                  : cn
                    ? "手稿撰写中"
                    : "In preparation"}
              </span>
            </div>
            <p>{s.openQuestion[cn]}</p>
            <ArrowRight />
          </a>
        );
      })}
      {compact ? (
        <div className="related">
          <a className="lineLink" href="#/progress">
            {cn ? "查看实验记录" : "Read the research log"} <ArrowRight />
          </a>
        </div>
      ) : (
        <section className="researchLog">
          <h2>
            {cn ? "实验记录" : "Research log"} <i>· CIRCUIT-ICB</i>
          </h2>
          {log.map(([date, en, zh, info, infoZh, href]) => (
            <div className="line" key={date}>
              <span className="small">{date}</span>
              <div>
                <h3>
                  <a href={href}>
                    {cn ? zh : en} <ArrowUpRight />
                  </a>
                </h3>
                <p>{cn ? infoZh : info}</p>
              </div>
            </div>
          ))}
          <div className="related">
            <a className="lineLink" href="#/notes/validation">
              {cn ? "阅读验证手记" : "Read the validation note"} <ArrowRight />
            </a>
          </div>
        </section>
      )}
    </section>
  );
}
