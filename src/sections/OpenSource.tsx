import { useEffect, useState } from "react";
import { softwareCategories, softwareItems } from "../data/software";
import { profile } from "../data/profile";
import { useChinese } from "../lib/language";
import { ArrowUpRight } from "../components/Icons";

const descriptions = [
  "以 LangGraph 串联文献、分析和论文写作。",
  "基于 ONNX 和 Reactome 的生物医学检索增强生成。",
  "黑色素瘤免疫治疗队列的细胞状态与验证分析。",
  "空间转录组推理助手。",
  "在内存中直接将 AnnData 转换为 Seurat 对象。",
  "解决跨 CRAN 与 Bioconductor 的 R 依赖冲突。",
  "用于组学质控、分诊与高性能计算的九项技能。",
  "在本地完成临床报告的实时排版。",
  "科研绘图配色生成器。",
  "在固定时间预算下评估跨天神经解码。",
  "用卡尔曼滤波模拟神经信号控制光标。",
  "本地优先的大模型网关。",
  "通过对抗自博弈迭代 TypeScript 技能。",
  "诊断 CI 失败并逐条核对引用日志。",
  "把重复的代码反馈编译为可审查的配置。",
  "复用已有模型提供方配置。",
  "为等效模型提供方排列回退顺序。",
  "为中文 CLI 请求提供本地翻译。",
  "RStudio 暖炭色主题与 Posit 助手工作流。",
];
type Repo = { name: string; stargazers_count: number; pushed_at: string };
export function OpenSource() {
  const cn = useChinese();
  const [selected, select] = useState("bio");
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [failed, fail] = useState(false);
  useEffect(() => {
    const abort = new AbortController(),
      timeout = window.setTimeout(() => abort.abort(), 6000);
    fetch("https://api.github.com/users/Nigmat-future/repos?per_page=100&sort=pushed", { signal: abort.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw Error();
        setRepos(
          data.filter(
            (r) =>
              r &&
              typeof r.name === "string" &&
              Number.isInteger(r.stargazers_count) &&
              Number.isFinite(Date.parse(r.pushed_at)),
          ),
        );
      })
      .catch(() => fail(true))
      .finally(() => clearTimeout(timeout));
    return () => {
      abort.abort();
      clearTimeout(timeout);
    };
  }, []);
  return (
    <div className="wrap page">
      <header className="pageHead">
        <p className="eyebrow">{cn ? "研究与工程" : "Research & engineering"}</p>
        <h1>{cn ? "开源项目" : "Open source"}</h1>
        <p>
          {cn
            ? "研究软件、开发工具与上游贡献。"
            : "Research software, developer tools and upstream contributions."}
        </p>
      </header>
      <div className="tools">
        <div className="tabs">
          {softwareCategories.map(({ id, label }, i) => (
            <button key={id} aria-pressed={id === selected} onClick={() => select(id)}>
              {cn ? ["生物医学 AI", "智能体基础设施", "神经解码与绘图", "开发工具", "上游贡献"][i] : label}
            </button>
          ))}
        </div>
        <a className="plain" href={profile.github + "?tab=repositories"}>
          GitHub <ArrowUpRight />
        </a>
      </div>
      <p role="status" className="status">
        {selected === "prs"
          ? cn
            ? "项目记录，最新合并状态见各条 PR。"
            : "Contribution archive. See each pull request for its current status."
          : failed
            ? cn
              ? "GitHub 暂不可用，显示本地项目列表。"
              : "GitHub unavailable. Showing the local project index."
            : repos
              ? cn
                ? "星标和最近推送日期来自 GitHub。"
                : "Stars and last push dates from GitHub."
              : cn
                ? "正在获取 GitHub 数据…"
                : "Checking GitHub…"}
      </p>
      {softwareItems.map((item, i) => {
        if (item.category !== selected) return null;
        const live = repos?.find((r) => r.name.toLowerCase() === item.repoSlug?.toLowerCase());
        return (
          <a key={item.name} href={item.url} className="repo">
            <div>
              <h2>{item.name}</h2>
              <p>{cn ? (descriptions[i] ?? item.description) : item.description}</p>
            </div>
            <span>{item.language}</span>
            <span>
              {live ? "★ " + live.stargazers_count + "  ·  " + live.pushed_at.slice(0, 10) : item.status}
            </span>
            <ArrowUpRight />
          </a>
        );
      })}
    </div>
  );
}
