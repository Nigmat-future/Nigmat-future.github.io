import { lazy, Suspense, useState, useRef } from "react";
import { useChinese } from "../lib/language";
import { PlateBoundary } from "../components/PlateBoundary";
import { scores, studies } from "../data/works";
import { ArrowRight, ArrowUpRight } from "../components/Icons";
import { example as sample, pooledCurve, readout, rocPoints, cohortIndex } from "../lab/pool/sim";

const experiments = [
  {
    id: "pool",
    title: ["When pooling lies", "合并队列的陷阱"],
    desc: ["How much does a prediction depend on the cohort label?", "预测能力有多少来自队列标签？"],
    component: lazy(() => import("../lab/pool/PoolingLies")),
  },
  {
    id: "atlas",
    title: ["Single-cell atlas", "单细胞图谱"],
    desc: [
      "Explore 4,200 simulated cells across nine populations.",
      "切换投影和着色，探索 9 个群体中的 4,200 个模拟细胞。",
    ],
    component: lazy(() => import("./Atlas")),
  },
  {
    id: "clone",
    title: ["Clone or state?", "克隆还是状态？"],
    desc: ["Can a surviving population tell you what it inherited?", "能否从幸存细胞中推断耐药性是否遗传？"],
    component: lazy(() => import("../lab/clone/CloneOrState")),
  },
  {
    id: "gate",
    title: ["Gate the plasma cells", "浆细胞圈门"],
    desc: [
      "Draw two gates and compare your selection with a reference.",
      "在模拟散点图上圈出细胞，与参考结果比较。",
    ],
    component: lazy(() => import("../lab/gate/GatePlasma")),
  },
];

const values = readout(sample);
const curves = [
  pooledCurve,
  ...[0, 1].map((c) => rocPoints(sample.score, sample.resp, cohortIndex(sample, c))),
].map((points) =>
  points
    .map(([x, y], i) => (i ? "L" : "M") + (52 + 376 * x).toFixed(2) + " " + (281 - y * 258).toFixed(2))
    .join(""),
);

export function Replication() {
  const cn = useChinese();
  const [guess, setGuess] = useState<boolean | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  function predict(value: boolean | null) {
    setGuess(value);
    heading.current?.focus({ preventScroll: true });
  }
  const revealed = guess !== null;
  const n = revealed ? 191 : 76;
  const revision = studies[0].links[0][2];
  return (
    <section className="feature prediction" id="feature">
      <div className="wrap split">
        <figure className="cohort" key={n}>
          <figcaption className="small">
            {revealed
              ? cn
                ? "独立验证 · Liu 和 Gide"
                : "Independent test · Liu & Gide"
              : cn
                ? "原始分析 · 合并 AUROC"
                : "Original analysis · Pooled AUROC"}
          </figcaption>
          <strong>{revealed ? "0/2" : scores[0][0].toFixed(3)}</strong>
          <svg viewBox={revealed ? "0 0 352 102" : "0 0 352 66"} aria-hidden="true">
            {Array.from({ length: n }, (_, i) => (
              <circle key={i} cx={7 + (i % 24) * 14.7} cy={6 + Math.floor(i / 24) * 12.6} r="3.6" />
            ))}
          </svg>
          <div>{cn ? n + " 名患者 · 每个点代表一人" : n + " patients · One dot per person"}</div>
        </figure>
        <div className="storyText">
          <p className="eyebrow">
            CIRCUIT-ICB · {revealed ? (cn ? "验证结果" : "The result") : cn ? "先做判断" : "Your prediction"}
          </p>
          <h2 tabIndex={-1} ref={heading}>
            {revealed ? (
              cn ? (
                <>
                  两个信号都
                  <br />
                  <i>没能复现。</i>
                </>
              ) : (
                <>
                  Neither signal
                  <br />
                  <i>held up.</i>
                </>
              )
            ) : cn ? (
              <>
                你会相信
                <br />
                <i>这个分数吗？</i>
              </>
            ) : (
              <>
                Would you
                <br />
                <i>trust it?</i>
              </>
            )}
          </h2>
          <p aria-live="polite">
            {revealed
              ? cn
                ? (guess ? "你预计至少有一个能复现。" : "你预计两个都无法复现。") +
                  "固定评分规则后，在 191 名新患者中，两个信号都未通过预先设定的检验。原来两个队列的应答率和评分基线都有差异，合并后放大了信号。"
                : (guess
                    ? "You expected at least one to replicate. "
                    : "You predicted neither would replicate. ") +
                  "With the scores fixed in advance, neither replicated in 191 new patients. Differences in response rates and baseline scores between the original cohorts explained much of the pooled signal."
              : cn
                ? "在 76 名黑色素瘤患者中，状态 01 和 05 区分免疫治疗应答的 AUROC 都是 0.729。换成 191 名独立患者，至少有一个能复现吗？"
                : "Two melanoma cell states each scored 0.729 for distinguishing treatment response in 76 patients. Would either signal replicate in 191 new patients?"}
          </p>
          {revealed ? (
            <>
              <div className="actions">
                <button
                  className="primary"
                  onClick={() => document.getElementById("pool-story")?.scrollIntoView()}
                >
                  {cn ? "拆开队列看看" : "Test the explanation"} <ArrowRight />
                </button>
                <button className="under" onClick={() => predict(null)}>
                  {cn ? "重试" : "Try again"}
                </button>
              </div>
              <div className="links">
                <a href={revision}>
                  {cn ? "查看修订分析" : "Revision analysis"} <ArrowUpRight />
                </a>
                <a href="#/research/circuit-icb">
                  {cn ? "完整案例" : "Case study"} <ArrowRight />
                </a>
              </div>
            </>
          ) : (
            <div className="actions">
              <button className="answer" onClick={() => predict(true)}>
                {cn ? "至少一个" : "Yes, at least one"}
              </button>
              <button className="answer" onClick={() => predict(false)}>
                {cn ? "两个都不能" : "No, neither"}
              </button>
            </div>
          )}
        </div>
      </div>
      {revealed && <PoolStory />}
    </section>
  );
}

function PoolStory() {
  const cn = useChinese();
  const [split, setSplit] = useState(false);
  const pooled = values.pooled!.toFixed(2);
  const a = values.withinA!.toFixed(2),
    b = values.withinB!.toFixed(2);
  return (
    <section id="pool-story" className="feature">
      <div className="wrap split">
        <div className="storyText">
          <p className="eyebrow">{cn ? "模拟实验 · 200 名虚拟患者" : "Simulation · 200 synthetic patients"}</p>
          <h2>
            {cn ? "合并后，" : "What did the"}
            <br />
            <i>{cn ? "分数变了吗？" : "score learn?"}</i>
          </h2>
          <p aria-live="polite">
            {split
              ? cn
                ? "拆开后，两组的区分能力都接近随机。分数反映了组间差异，却无法在组内区分谁会响应。"
                : "Inside each cohort, the score is close to chance. It picks up differences between the groups, but tells us little about who responds within either one."
              : cn
                ? "A 组应答率 70%，B 组 15%。A 组整体评分更高，组内评分却是随机的。拆开后，曲线会怎么变？"
                : "A score looks predictive across 200 simulated patients. What happens if we evaluate the same people in their two original cohorts?"}
          </p>
          <div className="actions">
            <button className="primary" onClick={() => setSplit(!split)} aria-pressed={split}>
              {split ? (cn ? "重新合并" : "Pool again") : cn ? "拆分队列" : "Split cohorts"} <ArrowRight />
            </button>
            <a className="under" href="#/lab/pool">
              {cn ? "修改参数" : "Adjust settings"}
            </a>
          </div>
          {split && (
            <a className="lineLink caseLink" href="#/research/circuit-icb">
              {cn ? "对照真实案例 · CIRCUIT-ICB" : "See the real case · CIRCUIT-ICB"} <ArrowRight />
            </a>
          )}
        </div>
        <figure className="roc">
          <figcaption>
            <span>ROC</span>
            <strong>
              {split ? "A   " + a + "     /     B   " + b : (cn ? "合并   " : "Pooled   ") + pooled}
            </strong>
          </figcaption>
          <svg viewBox="0 0 458 336" aria-label={cn ? "模拟 ROC 曲线" : "Simulated ROC curves"} role="img">
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <g key={v}>
                <path d={`M52 ${281 - v * 258}h376 M${52 + 376 * v} 23v258`} />
                <text x="42" y={285 - v * 258} textAnchor="end">
                  {v}
                </text>
                <text x={52 + 376 * v} y="302">
                  {v}
                </text>
              </g>
            ))}
            <text x="240" y="330">
              {cn ? "假阳性率" : "False positive rate"}
            </text>
            <text transform="translate(9,151) rotate(-90)">{cn ? "真阳性率" : "True positive rate"}</text>
            <path d="M52 281 428 23" strokeDasharray="5 6" className="diag" />
            {curves.map(
              (d, i) =>
                (split ? i !== 0 : i === 0) && <path className={"curve c" + i} key={i} pathLength="1" d={d} />,
            )}
          </svg>
        </figure>
      </div>
    </section>
  );
}

function Illustration({ id }: { id: string }) {
  return (
    <svg className="motif" viewBox="0 0 125 65" aria-hidden="true" fill="none" stroke="currentColor">
      {id === "pool" ? (
        <>
          <path strokeDasharray="2 3" d="M24 58L101 6" />
          <path d={curves[0]} transform="translate(13 -1) scale(.205 .21)" strokeWidth="6" />
        </>
      ) : id === "clone" ? (
        <>
          <circle cx="62" cy="32" r="30" />
          {[
            [58, 18, 11],
            [72, 32, 8],
            [51, 40, 12],
            [69, 46, 5],
          ].map(([x, y, r]) => (
            <g key={x}>
              {[0, 3, 6].map((d) => (
                <circle key={d} cx={x} cy={y} r={Math.max(1, r - d)} strokeDasharray="1 2" strokeWidth="2" />
              ))}
            </g>
          ))}
        </>
      ) : (
        <>
          {Array.from({ length: 165 }, (_, i) => {
            const j = i % 3,
              k = id === "gate" ? 1 : 0;
            return (
              <circle
                key={i}
                r={i % 5 ? 0.76 : 1.35}
                fill="currentColor"
                stroke="none"
                cx={[37, 60, 82][j] + Math.sin(37 * i) * (i % 18)}
                cy={[38, 15, 37][j] * (1 - k) + [46, 15, 31][j] * k + Math.sin(i * 11) * (i % 13)}
              />
            );
          })}
          {id === "gate" && <path d="M22 3V57H105 M42 9L66 3 82 14 61 31 42 27Z" />}
        </>
      )}
    </svg>
  );
}

export function Lab({ slug }: { slug?: string }) {
  const cn = useChinese();
  if (slug === "replication")
    return (
      <div className="challenge">
        <div className="wrap crumb">
          <a href="#/lab">{cn ? "全部实验" : "All experiments"}</a>
        </div>
        <h1 className="visually-hidden">CIRCUIT-ICB</h1>
        <Replication />
      </div>
    );
  const exp = experiments.find((e) => e.id === slug);
  if (exp)
    return (
      <div className="wrap page labPage">
        <div className="crumb">
          <a href="#/lab">{cn ? "全部实验" : "All experiments"}</a>
          <span>{cn ? "模拟数据" : "Simulated data"}</span>
        </div>
        <PlateBoundary
          fallback={
            <p>
              {cn ? "图表加载失败。" : "Could not load this experiment."}{" "}
              <button className="under" onClick={() => location.reload()}>
                {cn ? "重试" : "Retry"}
              </button>
            </p>
          }
        >
          <Suspense fallback={<p role="status">{cn ? "正在加载实验…" : "Loading experiment…"}</p>}>
            <exp.component />
          </Suspense>
        </PlateBoundary>
        <div className="related">
          <a className="lineLink" href={slug === "pool" ? "#/research/circuit-icb" : "#/lab"}>
            {slug === "pool"
              ? cn
                ? "相关研究 · CIRCUIT-ICB"
                : "Related research · CIRCUIT-ICB"
              : cn
                ? "探索其他实验"
                : "Browse other experiments"}{" "}
            <ArrowRight />
          </a>
        </div>
      </div>
    );
  return (
    <>
      <header className="wrap pageHead">
        <p className="eyebrow">{cn ? "四个模拟实验" : "Four simulations"}</p>
        <h1>{cn ? "互动实验室" : "Interactive lab"}</h1>
      </header>
      <div className="wrap labList">
        <a className="lineLink challengeLink" href="#/lab/replication">
          {cn ? "真实案例 · 你会相信 0.729 吗？" : "Real study · Would you trust 0.729?"} <ArrowRight />
        </a>
        {experiments.map((exp) => (
          <a className="entry study" key={exp.id} href={"#/lab/" + exp.id}>
            <Illustration id={exp.id} />
            <h2>{exp.title[+cn]}</h2>
            <p>{exp.desc[+cn]}</p>
            <ArrowRight />
          </a>
        ))}
      </div>
      <PoolStory />
    </>
  );
}
