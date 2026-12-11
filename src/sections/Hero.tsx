import { useLayoutEffect, useRef, useState } from "react";
import { scores, studies } from "../data/works";
import { profile } from "../data/profile";
import { Specimen } from "../components/Specimen";
import { ArrowRight, ArrowUpRight } from "../components/Icons";
import { useChinese } from "../lib/language";

export function Hero() {
  const cn = useChinese();
  const [kind, setKind] = useState(0);
  const [paused, pause] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const journey = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const [stage, setStage] = useState(0);
  const chapters = cn ? ["细胞", "图谱", "证据"] : ["Cell", "Atlas", "Evidence"];
  const jump = (n: number) => {
    const el = journey.current!;
    const travel = el.offsetHeight - el.firstElementChild!.clientHeight;
    if (travel > 0) window.scrollTo({ top: (n * travel) / 2, behavior: "smooth" });
    else {
      progress.current = n;
      setStage(n);
    }
  };
  useLayoutEffect(() => {
    const el = journey.current!;
    let settle = 0;
    const sync = () => {
      const travel = el.offsetHeight - el.firstElementChild!.clientHeight;
      clearTimeout(settle);
      if (travel <= 0) {
        progress.current = Math.round(progress.current);
        return;
      }
      const t = Math.min(2, Math.max(0, (window.scrollY * 2) / travel));
      const base = Math.floor(t);
      const x = Math.max(0, Math.min(1, (t - base - 0.14) / 0.68));
      progress.current = base + x * x * (3 - 2 * x);
      setStage(Math.round(t));
      // Settle partial scrolls so the labels never stay over an unfinished graph.
      if (progress.current !== Math.round(t))
        settle = window.setTimeout(() => {
          progress.current = Math.round(t);
        }, 150);
    };
    const brand = document.querySelector(".brand");
    const reset = () => {
      clearTimeout(settle);
      progress.current = 0;
      setStage(0);
    };
    brand?.addEventListener("click", reset);
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    window.addEventListener("scroll", sync, { passive: true });
    sync();
    return () => {
      clearTimeout(settle);
      brand?.removeEventListener("click", reset);
      observer.disconnect();
      window.removeEventListener("scroll", sync);
    };
  }, []);
  const experiment = () => {
    const feature = document.getElementById("feature");
    feature?.querySelector("h2")?.focus({ preventScroll: true });
    feature?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  };
  const names = cn ? ["T 淋巴细胞", "红细胞", "单核细胞"] : ["T lymphocyte", "Erythrocyte", "Monocyte"];
  return (
    <div className="journey" ref={journey} data-stage={stage}>
      <section className="hero wrap">
        <div className="intro" hidden={stage !== 0}>
          <p className="eyebrow">{cn ? "计算生物学 · 人工智能" : "Computational biology & AI"}</p>
          <h1>
            Nigmat <br />
            <i lang="en">
              Rahim<span>.</span>
            </i>
          </h1>
          <p className="bio">
            {cn
              ? "我研究肿瘤中的细胞状态，也开发让研究过程可追溯的 AI 工具。"
              : "I study cell states in cancer and build AI tools that make research reproducible."}
          </p>
          <p className="institution">
            {cn ? "帝国理工学院" : "Imperial College London"} <b>·</b> {cn ? "北京大学" : "Peking University"}
          </p>
          <div className="actions">
            <a className="primary" href="#/research">
              {cn ? "探索研究" : "Explore research"} <ArrowRight />
            </a>
            <a href={profile.cv} className="plain" target="_blank" rel="noreferrer">
              {cn ? "简历" : "CV"} <ArrowUpRight />
            </a>
            <a href="#/profile" className="plain" aria-label={cn ? "研究简历" : "Research profile"}>
              {cn ? (
                "研究简历"
              ) : (
                <span>
                  <span className="profilePrefix">Research </span>Profile
                </span>
              )}{" "}
              <ArrowRight />
            </a>
          </div>
        </div>
        {stage !== 0 && (
          <div className="intro chapter" key={stage}>
            <p className="eyebrow">
              {stage === 1
                ? cn
                  ? "单细胞图谱 · 模拟数据"
                  : "Single-cell atlas · Simulation"
                : cn
                  ? "CIRCUIT-ICB · 原始队列"
                  : "CIRCUIT-ICB · Original cohorts"}
            </p>
            <h2>
              {stage === 1 ? (
                cn ? (
                  <>
                    一个点，
                    <br />
                    <i>一个细胞。</i>
                  </>
                ) : (
                  <>
                    One dot,
                    <br />
                    <i>one cell.</i>
                  </>
                )
              ) : cn ? (
                <>
                  六种状态，
                  <br />
                  <i>两个信号。</i>
                </>
              ) : (
                <>
                  Six states,
                  <br />
                  <i>two signals.</i>
                </>
              )}
            </h2>
            <p className="bio">
              {stage === 1
                ? cn
                  ? "这张模拟骨髓图谱把 4,200 个细胞按表达特征排列。相邻的点可能处于相似状态。换一组患者，这些特征还有用吗？"
                  : "In this simulated marrow atlas, 4,200 cells cluster by expression. Neighbours can share a state. Would a state tell us anything about a new patient?"
                : cn
                  ? "在另一项黑色素瘤研究中，合并两个队列的 76 人后，状态 01 和 05 的 AUROC 都是 0.729。"
                  : "In a separate melanoma study, I pooled 76 patients from two cohorts. States 01 and 05 each reached an AUROC of 0.729."}
            </p>
            <div className="actions">
              {stage === 1 ? (
                <a className="plain" href="#/lab/atlas">
                  {cn ? "探索模拟图谱" : "Explore the atlas"} <ArrowRight />
                </a>
              ) : (
                <button className="primary" onClick={experiment}>
                  {cn ? "试着判断" : "Make a prediction"} <ArrowRight />
                </button>
              )}
            </div>
          </div>
        )}
        <div className="art" data-kind={kind}>
          <div className="orbit" aria-hidden="true">
            <svg viewBox="-250 -250 500 500" fill="none" stroke="currentColor" strokeWidth=".65">
              <circle r="229" strokeDasharray="1 5" />
              {Array.from({ length: 48 }, (_, i) => (
                <path d={i % 6 ? "M0 -232v6" : "M0 -236v14"} key={i} transform={"rotate(" + i * 7.5 + ")"} />
              ))}
              <path d="M-239 -234h10m-5 -5v10M-239 234h10m-5 -5v10M229 -234h10m-5 -5v10M229 234h10m-5 -5v10" />
            </svg>
          </div>
          <Specimen key={kind} kind={kind} paused={paused} progress={progress} stage={stage} />
          {stage === 2 && (
            <div className="scoreFrame">
              <span className="small">{cn ? "合并 AUROC" : "Pooled AUROC"}</span>
              {scores.map(([v], i) => (
                <div key={i}>
                  <span>S0{i + 1}</span>
                  <b style={{ bottom: 10 + 77.5 * v + "%" }}>{v.toFixed(3)}</b>
                </div>
              ))}
            </div>
          )}
          {stage === 1 && (
            <div className="atlasKey small">{cn ? "模拟骨髓 · 9 个细胞群" : "Marrow · 9 populations"}</div>
          )}
          <div className="leader" aria-hidden="true">
            <svg viewBox="0 0 100 48" fill="none" stroke="currentColor" strokeWidth=".85">
              <circle cx="6" cy="42" r="5" />
              <circle cx="6" cy="42" r="1.8" fill="currentColor" />
              <path d="M10 38 46 2h54" />
            </svg>
            <span>{cn ? "细胞膜" : "Membrane"}</span>
          </div>
          <span className="drag" aria-hidden="true">
            <svg width="22" height="20" viewBox="0 0 22 20" fill="none" stroke="currentColor">
              <path d="M5 5a7 7 0 1 1 1 11M5 2v4h4" />
              <circle cx="11" cy="10" r="2" />
            </svg>
            {cn ? "拖动旋转" : "Drag to rotate"}
          </span>
        </div>
        <div className="rail">
          <div className="chapters" role="group" aria-label={cn ? "首页图解" : "Illustrated introduction"}>
            {chapters.map((title, i) => (
              <button key={i} className="small" onClick={() => jump(i)} aria-pressed={stage === i}>
                <span>0{i + 1}</span> {title}
              </button>
            ))}
          </div>
          {stage === 2 ? (
            <a className="sourceTable small" href={studies[0].links[1][2]}>
              {cn ? "原始汇总表" : "Source table"} <ArrowUpRight />
            </a>
          ) : stage === 1 ? (
            <button className="scroll small" onClick={experiment}>
              <ArrowRight />
              {cn ? "进入验证实验" : "Try the experiment"}
            </button>
          ) : (
            <div className="specControl">
              <div aria-live="polite" className="specTitle">
                <span className="small">FIG. 0{kind + 1}</span>
                {names[kind]}
                <span className="sim">{cn ? "三维示意" : "3D illustration"}</span>
              </div>
              <div className="player">
                <button
                  aria-label={cn ? "上一个模型" : "Previous specimen"}
                  onClick={() => setKind((kind + 2) % 3)}
                >
                  <ArrowRight />
                </button>
                <button
                  aria-label={paused ? (cn ? "开始旋转" : "Play rotation") : cn ? "暂停旋转" : "Pause rotation"}
                  onClick={() => pause(!paused)}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                    <path d={paused ? "M3 1L13 7 3 13Z" : "M3 2h2.5v10H3zM8.5 2H11v10H8.5z"} />
                  </svg>
                </button>
                <button aria-label={cn ? "下一个模型" : "Next specimen"} onClick={() => setKind((kind + 1) % 3)}>
                  <ArrowRight />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
