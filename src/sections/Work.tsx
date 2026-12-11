import { useState, useEffect } from "react";
import { useChinese } from "../lib/language";
import { studies, scores, circuit } from "../data/works";
import { ArrowRight, ArrowUpRight } from "../components/Icons";
import { publications } from "../data/publications";

function Circuit() {
  const cn = useChinese(),
    [state, set] = useState(0);
  return (
    <figure className="studyFig">
      <figcaption>{cn ? "原始队列 · AUROC" : "Original cohorts · AUROC"}</figcaption>
      <div className="tabs">
        {scores.map((_, i) => (
          <button key={i} onClick={() => set(i)} aria-pressed={state === i}>
            {cn ? "" : "S"}0{i + 1}
          </button>
        ))}
      </div>
      <div className="chart" aria-live="polite">
        {scores[state].map((v, i) => (
          <div key={i}>
            <span>
              {[cn ? "合并" : "Pooled", "GSE78220", "GSE91061"][i]} · n = {[76, 27, 49][i]}
            </span>
            <div>
              <div style={{ transform: "scaleX(" + v + ")" }} />
            </div>
            <b>{v.toFixed(3)}</b>
          </div>
        ))}
      </div>
      <p>
        {cn
          ? "中线表示 0.5。各状态按合并队列的方向统一计分，01 和 05 以非响应为正类。"
          : "Midpoint = 0.5. Direction fixed from the pooled cohort for each state. Non-response is positive for 01 and 05."}
      </p>
      <a className="lineLink" href="#/lab/replication">
        {cn ? "预测独立验证结果" : "Predict the external result"} <ArrowRight />
      </a>
    </figure>
  );
}

const checkpoints = [
  [
    "Which paper supplied the claim? Keep its persistent identifier with the excerpt.",
    "论断来自哪篇论文？把永久标识符和摘录保存在一起。",
  ],
  [
    "Which comparison did the question specify? Write it down before running the analysis.",
    "问题指定了哪种比较？在运行前记录比较方式。",
  ],
  [
    "Could the input change under the same name? Compare its checksum with the recorded value.",
    "同名输入可能发生变化。将校验和与记录值核对。",
  ],
  [
    "Which code produced the number? Start from the saved checkpoint and inspect the random seed.",
    "哪个脚本产生了这个数字？从保存的检查点核对随机种子。",
  ],
  [
    "Pick one plotted value and follow it back to a result table and its inputs.",
    "从图中选一个数值，追溯结果表和输入文件。",
  ],
];
const sources = [
  "graph/nodes.py",
  "graph/research_graph.py",
  "graph/routing.py",
  "evaluation/provenance.py",
  "export/__init__.py",
];
const trail = [
  ["Literature", "文献", "Source papers and identifiers", "文献来源与标识符"],
  ["Question", "研究问题", "A hypothesis tied to its references", "带有参考文献的假设"],
  ["Dataset", "数据", "Accession and input file hash", "数据编号与输入文件哈希"],
  ["Analysis", "分析", "Script, random seed and checkpoint", "脚本、随机种子与检查点"],
  ["Report", "报告", "Figures linked back to their inputs", "图表可追溯至输入文件"],
];
function Trace() {
  const cn = +useChinese(),
    [step, set] = useState(0),
    [playing, play] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (step === 4) play(false);
      else set(step + 1);
    }, 1450);
    return () => clearTimeout(t);
  }, [step, playing]);
  return (
    <figure className="studyFig">
      <figcaption>{cn ? "流程回放示意 · 非真实运行日志" : "Illustrative replay · No live run"}</figcaption>
      <div className="trail">
        {trail.map((node, i) => (
          <button
            key={i}
            aria-pressed={step === i}
            onClick={() => {
              set(i);
              play(false);
            }}
          >
            <b>0{i + 1}</b>
            {node[cn]}
          </button>
        ))}
      </div>
      <h3 aria-live="polite">{trail[step][2 + cn]}</h3>
      <p>{checkpoints[step][cn]}</p>
      <div className="links trace-links">
        <button
          className="under"
          onClick={() => {
            if (step === 4 && !playing) set(0);
            play(!playing);
          }}
        >
          {playing ? (cn ? "暂停" : "Pause") : cn ? "播放流程" : "Play sequence"}
        </button>
        <a href={"https://github.com/Nigmat-future/Bioagent/blob/HEAD/" + sources[step]}>
          {sources[step]} <ArrowUpRight />
        </a>
      </div>
    </figure>
  );
}

function Graph() {
  const cn = +useChinese(),
    [active, set] = useState(0);
  const [alias, setAlias] = useState(false);
  const paper = publications[0];
  const match = paper.title.includes(alias ? "CD73" : "NT5E");
  const nodes = [
    [
      "NT5E",
      "NT5E",
      "The human gene record lists CD73 as an alias for NT5E.",
      "人类基因数据库将 CD73 列为 NT5E 的别名。",
      "https://www.ncbi.nlm.nih.gov/gene/4907",
    ],
    [
      "CD73",
      "CD73",
      "Reactome links this protein name to NT5E on the cell membrane.",
      "Reactome 将细胞膜上的 NT5E 与 CD73 关联。",
      "https://reactome.org/content/detail/R-HSA-49191",
    ],
    [
      "Reactome",
      "Reactome",
      "The reaction record connects NT5E with extracellular nucleotide metabolism.",
      "这条反应记录将 NT5E 与细胞外核苷酸代谢关联。",
      "https://reactome.org/content/detail/R-HSA-109278",
    ],
    [
      "PubMed",
      "PubMed",
      "The paper indexed as PMID 42661032 uses the name CD73. An exact search for NT5E in its title would miss it.",
      "PMID 42661032 的标题使用 CD73。只在标题中搜索 NT5E 就会漏掉它。",
      "https://pubmed.ncbi.nlm.nih.gov/42661032/",
    ],
    [
      "Study",
      "研究",
      "Read the myeloma study in context. This example illustrates retrieval, not a HubGPT benchmark.",
      "查看骨髓瘤研究的实际背景。这个例子仅用于解释检索，不属于 HubGPT 基准结果。",
      "#/research/tumor-immunology",
    ],
  ];
  const xy = [
    [11, 50],
    [37, 19],
    [37, 81],
    [62, 50],
    [89, 50],
  ];
  return (
    <figure className="studyFig">
      <figcaption>{cn ? "证据图谱示例 · 选择节点" : "Example evidence map · Select a node"}</figcaption>
      <div className="graph">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {[
            [0, 1],
            [0, 2],
            [1, 3],
            [3, 4],
            [1, 2],
          ].map(([a, b]) => (
            <line
              key={a + "-" + b}
              x1={xy[a][0]}
              y1={xy[a][1]}
              x2={xy[b][0]}
              y2={xy[b][1]}
              className={active === a || active === b ? "on" : ""}
            />
          ))}
        </svg>
        {nodes.map(([en, zh], i) => (
          <button
            key={i}
            style={{ left: xy[i][0] + "%", top: xy[i][1] + "%" }}
            aria-pressed={i === active}
            onClick={() => set(i)}
          >
            {cn ? zh : en}
          </button>
        ))}
      </div>
      <p aria-live="polite">{nodes[active][2 + cn]}</p>
      <a className="lineLink" href={nodes[active][4]}>
        {cn ? "查看来源" : "View source"} <ArrowUpRight />
      </a>
      <div className="aliasCheck">
        <div className="tabs">
          {["NT5E", "CD73"].map((gene, k) => (
            <button
              key={gene}
              aria-label={(cn ? "标题搜索 " : "Title search for ") + gene}
              aria-pressed={alias === !!k}
              onClick={() => {
                setAlias(!!k);
                set(k);
              }}
            >
              {gene}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {cn ? "单篇标题匹配" : "Exact title match"} · {match ? "1/1" : "0/1"}
        </p>
        <a href={paper.links[1].url}>
          {match ? (
            <>
              <mark>CD73</mark>
              {paper.title.slice(4)}
            </>
          ) : (
            paper.title
          )}
        </a>
      </div>
    </figure>
  );
}

function CellDiagram() {
  const cn = useChinese(),
    [selected, set] = useState(0);
  return (
    <figure className="studyFig">
      <figcaption>{cn ? "骨髓微环境 · 示意图" : "Marrow niche · Illustration"}</figcaption>
      <div className="tabs">
        {(cn ? ["浆细胞", "CD8⁺ T 细胞"] : ["Plasma cell", "CD8⁺ T cell"]).map((text, i) => (
          <button key={i} aria-pressed={selected === i} onClick={() => set(i)}>
            {text}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 450 226" aria-hidden="true">
        {[0, 1].map((i) => (
          <g
            key={i}
            transform={i ? "translate(325 117) scale(.8)" : "translate(123 114)"}
            stroke={selected === i ? "var(--accent-text)" : "var(--fg-3)"}
            fill="none"
          >
            <circle r="89" strokeWidth="3" />
            <circle r="82" strokeDasharray="1 5" strokeWidth="5" />
            <ellipse
              cx={i ? 0 : -17}
              cy={i ? 0 : 14}
              rx={i ? 62 : 47}
              ry={i ? 61 : 44}
              fill="currentColor"
              fillOpacity=".05"
            />
            {Array.from({ length: 64 }, (_, j) => (
              <path
                key={j}
                transform={"rotate(" + j * 137.5 + ")"}
                d={j % 4 ? "M0 90v4" : "M0 89v10l3 3m-3 -3l-3 3"}
              />
            ))}
            {Array.from({ length: 170 }, (_, j) => (
              <circle
                key={j}
                cx={Math.cos(j * 137.5) * Math.sqrt(j) * 5.5}
                cy={Math.sin(j * 137.5) * Math.sqrt(j) * 5.5}
                r={j % 4 === 0 ? 2 : 1}
                opacity=".65"
              />
            ))}
          </g>
        ))}
      </svg>
      <p>
        {cn
          ? selected
            ? "我用 Monocle 2 重建 T 细胞轨迹，关注活化的细胞毒性 CD8⁺ T 细胞。"
            : "我用 Monocle 3 重建模型中骨髓瘤细胞的轨迹，追踪恶性浆细胞亚群的变化。"
          : selected
            ? "I used Monocle 2 to reconstruct T-cell trajectories, focusing on activated cytotoxic CD8⁺ T cells."
            : "I used Monocle 3 to follow changes among malignant plasma cells in the mouse model."}
      </p>
      <a className="under" href="#/lab/atlas">
        {cn ? "探索模拟细胞图谱" : "Explore the simulated atlas"}
      </a>
    </figure>
  );
}

const visuals = [Circuit, Trace, Graph, CellDiagram];

const marks = {
  "circuit-icb": (
    <g transform="rotate(-19 60 34)">
      <path
        strokeWidth="1.35"
        opacity=".8"
        d="M21 22v24m5-18v12m9-13v14m5-19v24m5-26v28m5-26v24m5-19v14m10-14v14m5-19v24m5-26v28m5-26v24m5-19v14m9-13v12m5-18v24"
      />
      <path d="M16 20C28 20 32 48 45 48S62 20 75 20s17 28 29 28" strokeWidth="2.8" />
      <path d="M16 48C28 48 32 20 45 20S62 48 75 48s17-28 29-28" stroke="var(--bg)" strokeWidth="6" />
      <path d="M16 48C28 48 32 20 45 20S62 48 75 48s17-28 29-28" strokeWidth="2.8" />
      <g className="strand" fill="var(--fg)" stroke="var(--bg)">
        <circle cx="45" cy="20" r="3.2" />
        <circle cx="75" cy="48" r="3.2" />
      </g>
      <path d="M16 20h0m88 28h0M16 48h0m88-28h0" strokeWidth="5" />
    </g>
  ),
  bioagent: (
    <>
      <path d="M15 34h90M21 50h7l6-6h52l6 6h7" strokeWidth="1.5" />
      <path d="M15 34h0m90 0h0M21 50h0m78 0h0" strokeWidth="6" />
      <g fill="var(--bg)">
        <path d="M33 44l27 15 27-15-27-15z" />
        <path d="M33 34l27 15 27-15-27-15z" />
        <g className="lift">
          <path d="M21 18h7l6 6h52l6-6h7" strokeWidth="1.5" fill="none" />
          <path d="M21 18h0m78 0h0" strokeWidth="6" />
          <path d="M33 24l27 15 27-15L60 9z" />
          <path d="M33 24l27 15 27-15L60 9z" fill="currentColor" fillOpacity=".2" />
          <path d="M51 24l7 4 12-8" stroke="var(--fg)" strokeWidth="2.8" fill="none" />
        </g>
      </g>
    </>
  ),
  hubgpt: (
    <>
      <g className="lift">
        <path d="M34 24l14-13 12 14 17-14 11 14M34 24l26 1 28 0" strokeWidth="1.5" />
        <g fill="var(--bg)">
          <circle cx="34" cy="24" r="3.4" />
          <circle cx="48" cy="11" r="3.4" />
          <circle cx="77" cy="11" r="3.4" />
          <circle cx="88" cy="25" r="3.4" />
          <circle cx="60" cy="25" r="6" />
        </g>
        <circle cx="60" cy="25" r="2.7" fill="var(--fg)" stroke="none" />
      </g>
      <path d="M21 36v19q23-2 39 6 16-8 39-6V36" />
      <path
        d="M60 43Q46 33 28 32v17q18 0 32 12 14-12 32-12V32Q74 33 60 43v18"
        fill="currentColor"
        fillOpacity=".12"
      />
      <path d="M35 41q9 1 17 6m33-6q-9 1-17 6" strokeWidth="1.5" />
    </>
  ),
  "tumor-immunology": (
    <>
      <path
        d="M22 35Q17 24 29 20C37 18 40 7 51 13S69 13 70 26C70 35 80 40 71 49S65 62 53 60C44 59 36 67 31 56S15 49 22 35Z"
        fill="currentColor"
        fillOpacity=".09"
      />
      <path
        d="M33 35C28 25 42 18 50 25S62 29 60 40 41 56 37 47Q37 42 33 35Z"
        fill="currentColor"
        fillOpacity=".32"
      />
      <path d="M40 32q2-4 7-2M27 28l5-3m25 29 5-2M31 47l-3-4m32-22 3 2" strokeWidth="1.5" />
      <path d="M28 35h0m18-17h0m20 20h0M42 55h0m-7-2h0m29-8h0m-12-7h0" strokeWidth="3.4" />
      <g className="cell">
        <circle cx="89" cy="23" r="14" fill="currentColor" fillOpacity=".14" />
        <path
          d="M83 17C89 11 100 16 97 25S86 32 86 27C86 22 78 22 83 17Z"
          stroke="var(--fg)"
          strokeWidth="1.5"
          fill="var(--fg)"
          fillOpacity=".65"
        />
        <path d="M88 9V5m8 6 2-4m3 9 4-2m-2 9h4m-6 7 3 2m-8 3 2 4m-10-2v4m-7-6-2 3m1-26-3-3" />
      </g>
    </>
  ),
};

export function Research({ slug, compact = false }: { slug?: string; compact?: boolean }) {
  const cn = +useChinese(),
    idx = studies.findIndex((x) => x.id === slug);
  const title = (i: number) => (cn && i === 3 ? "肿瘤免疫学" : studies[i].title);
  if (idx < 0)
    return (
      <section className={"wrap " + (compact ? "selected" : "page")}>
        <header className="pageHead">
          <p className="eyebrow">{cn ? "研究项目" : "Selected work"}</p>
          {compact ? <h2>{cn ? "代表研究" : "Research"}</h2> : <h1>{cn ? "研究" : "Research"}</h1>}
        </header>
        {!compact && (
          <div className="tools">
            <a href="#/progress">
              {cn ? "研究进展与记录" : "Research in progress"} <ArrowRight />
            </a>
            <a href="#/profile">
              {cn ? "研究简历" : "Research profile"} <ArrowRight />
            </a>
          </div>
        )}
        {studies.map((s, i) => (
          <a key={s.id} href={"#/research/" + s.id} className="entry study">
            <svg
              className="motif"
              viewBox="0 0 120 68"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {marks[s.id]}
            </svg>
            <h2>{title(i)}</h2>
            <p>{s.line[cn]}</p>
            <ArrowRight />
          </a>
        ))}
        <div className="related">
          <a className="lineLink" href="#/publications">
            {cn ? "查看论文" : "View publications"} <ArrowRight />
          </a>
        </div>
      </section>
    );
  const s = studies[idx],
    Figure = visuals[idx],
    next = (idx + 1) % studies.length;
  return (
    <article className="wrap page caseStudy" data-study={s.id}>
      <div className="crumb">
        <a href="#/research">{cn ? "全部研究" : "All research"}</a>
        <span>
          0{idx + 1} / 0{studies.length}　·　{s.year}
        </span>
      </div>
      <div className="split project">
        <div>
          <svg
            className="caseMark"
            aria-hidden="true"
            viewBox="0 0 120 68"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            {marks[s.id]}
          </svg>
          <p className="eyebrow">{s.status[cn]}</p>
          <h1>{title(idx)}</h1>
          <h2>{s.question[cn]}</h2>
          <div className="links">
            <button className="under" onClick={() => document.getElementById("contribution")?.scrollIntoView()}>
              {cn ? "我的贡献" : "My contribution"} <ArrowRight />
            </button>
            <button className="under" onClick={() => document.getElementById("sources")?.scrollIntoView()}>
              {cn ? "查看证据" : "Inspect sources"} <ArrowRight />
            </button>
          </div>
        </div>
        <Figure />
      </div>
      <div className="reading" id="contribution">
        {[s.contribution, s.method, s.result, s.limit, s.openQuestion].map((pair, i) => (
          <section className="line" key={i}>
            <h3>
              {
                (cn
                  ? ["我的贡献", "研究方法", "研究结果", "局限性", "下一问"]
                  : ["My contribution", "Approach", "Findings", "Limitations", "Open question"])[i]
              }
            </h3>
            <p>{pair[cn]}</p>
          </section>
        ))}
        <section className="line evidence" id="sources">
          <h3>{cn ? "原始证据" : "Source material"}</h3>
          <div className="links">
            {s.links
              .filter((l) => l[2].startsWith("https:"))
              .map((l) => (
                <a key={l[2]} href={l[2]}>
                  {l[cn]} <ArrowUpRight />
                </a>
              ))}
            {idx === 0 && (
              <a href={circuit + "/tree/d59b20d2312e3c39b39104c191257469fd127117"}>
                {cn ? "冻结版本" : "Frozen version"} · d59b20d <ArrowUpRight />
              </a>
            )}
            {idx === 3 && (
              <a href={publications[3].links[0].url}>
                Blood · 2025 <ArrowUpRight />
              </a>
            )}
            <a href="#/publications">
              {cn ? "论文与引用" : "Papers & citations"} <ArrowRight />
            </a>
          </div>
        </section>
      </div>
      <div className="related">
        <a className="lineLink" href={"#/research/" + studies[next].id}>
          {cn ? "下一项研究" : "Next project"} · {title(next)} <ArrowRight />
        </a>
      </div>
    </article>
  );
}
