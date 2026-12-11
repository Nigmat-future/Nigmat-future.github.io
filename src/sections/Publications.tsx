import { useState } from "react";
import { publications, type Publication } from "../data/publications";
import { useChinese } from "../lib/language";
import { scores, studies } from "../data/works";
import { ArrowRight, ArrowUpRight } from "../components/Icons";

// Crossref metadata for the five public DOIs. Manuscripts without a DOI stay out of the export.
const citations: Record<string, string[]> = {
  "cgt-2026": [
    "Zhang, Chunli and Wei, Qiuxia and Rahim, Nigmat and Bian, Gang and Wu, Chaoling and Wang, Jing and Yang, Ping and Hua, Jiahui and Zhu, Mingxia and Chen, Yingtong and Liu, Yan and Gao, Shuang and Hou, Bing and Zhang, Weilong and Jing, Hongmei",
    "33",
    "1201--1213",
  ],
  "ijs-2026": [
    "Qu, Yanan and Wei, Qiuxia and Wu, Chaoling and Rahim, Nigmat and Luo, Jiahao and Deng, Jinhai and Hu, Wenping and Liu, Jing and Wang, Liqun and Lin, Xiaoya and Xiao, Jinyuan and Yu, Zining and Yan, Changjian and Liu, Xiaoni and Yuan, Xiaoliang and Tong, Jianlin and Wang, Jing and Zhu, Mingxia and Yang, Ping and Chen, Yingtong and Gao, Shuang and Zhang, Hongsen and Zhou, Haibo and Tan, Qilong and Wan, Wei and Jing, Hongmei and Zhang, Weilong",
    "112",
    "14195--14213",
  ],
  "fenbc-2025": ["Rahim, Nigmat", "153", "42--47"],
  "ash-2025": [
    "Zhang, Chun-Li and Wei, Qiuxia and Rahim, Nigmat and Bian, Gang and Wu, Chaoling and Wang, Jing and Yang, Ping and Hua, Jiahui and Zhu, Mingxia and Chen, Yingtong and Liu, Yan and Gao, Shuang and Hou, Bing and Zhang, Weilong and Jing, Hongmei",
    "146",
    "7455",
  ],
  "bioagent-2026": ["Rahim, Nigmat"],
};
function bib(p: Publication) {
  const [author, volume, pages] = citations[p.id];
  const url = p.links[0].url;
  const fields = {
    author,
    title: "{" + p.title + "}",
    year: p.year,
    journal: volume ? p.venue.split(/, Vol| 146/)[0] : undefined,
    volume,
    pages,
    note: volume
      ? p.type === "Conference abstract"
        ? "Supplement 1, conference abstract"
        : undefined
      : "Research Square preprint",
    doi: url.slice("https://doi.org/".length),
    url,
  };
  return (
    "@" +
    (volume ? "article" : "misc") +
    "{" +
    p.id +
    ",\n" +
    Object.entries(fields)
      .filter(([, value]) => value)
      .map(([k, v]) => "  " + k + " = {" + v + "}")
      .join(",\n") +
    "\n}"
  );
}
const zh: Record<string, string> = {
  "Co-first author (3rd)": "共同第一作者（第三位）",
  "Co-first author (4th)": "共同第一作者（第四位）",
  "Co-first author (1st)": "共同第一作者（首位）",
  "First author": "第一作者",
  "Co-first author": "共同第一作者",
  "Journal article": "期刊论文",
  "Conference paper": "会议论文",
  "Conference abstract": "会议摘要",
  Preprint: "预印本",
  Manuscript: "手稿",
  "Under review": "审稿中",
  "Under review at BMC Bioinformatics": "BMC Bioinformatics 审稿中",
  "In preparation, code public": "撰写中，代码公开",
  Article: "原文",
  Code: "代码",
  Abstract: "摘要",
  "Shiny app": "Shiny 应用",
};

// Small editorial illustrations. Only the CIRCUIT slope chart encodes measured scores.
const paperArt = {
  "cgt-2026": (
    <>
      <circle cx="52" cy="53" r="36" fill="var(--accent-wash)" />
      <circle cx="52" cy="53" r="32" strokeDasharray="1 4" strokeWidth="3" />
      <path d="M28 54C27 37 48 27 60 40S53 51 55 65 33 73 28 54Z" fill="currentColor" fillOpacity=".26" />
      <g transform="translate(123 42)">
        <circle r="24" stroke="var(--fg-2)" />
        <circle r="16" fill="currentColor" fillOpacity=".18" />
        {Array.from({ length: 22 }, (_, i) => (
          <path
            key={i}
            d={i % 3 ? "M0 24v3" : "M0 24v6l3 3m-3-3-3 3"}
            transform={"rotate(" + (i * 360) / 22 + ")"}
          />
        ))}
      </g>
      <path d="M70 40h0m6 6h0M69 52h0m6 6h0m-10 5h0m30-23h0m-2 8h0m2 10h0" strokeWidth="4" />
    </>
  ),
  "ijs-2026": (
    <g transform="translate(83 50)">
      <circle r="38" stroke="var(--fg-3)" strokeWidth="5" strokeDasharray="1 4" />
      <circle r="26" strokeDasharray="10 3 4 2" />
      <circle r="12" />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d="M0-31Q27 8 0 31" transform={"rotate(" + i * 22.5 + ")"} opacity=".74" strokeWidth=".9" />
      ))}
      <path d="M-44 0h-21m109 0h21" />
      <circle cx="-68" r="3" />
      <circle cx="68" r="3" />
    </g>
  ),
  "fenbc-2025": (
    <>
      <path d="M8 76Q43 63 76 76M8 82Q43 69 76 82M92 76Q125 63 158 76M92 82Q125 69 158 82" stroke="var(--fg-3)" />
      <path d="M42 80V47L25 30M42 47L60 29M125 80V47L109 30M125 47L142 30" strokeWidth="5" />
      <path d="M30 39L17 26M54 39L67 26M113 39L101 27M137 39L150 26" />
      <circle cx="15" cy="18" r="6" fill="currentColor" />
      <path d="M59 18L67 10 75 18 67 26Z" stroke="var(--fg-2)" />
      <circle cx="99" cy="18" r="6" />
      <circle cx="152" cy="18" r="6" />
    </>
  ),
  "ash-2025": (
    <>
      <circle cx="64" cy="50" r="37" strokeDasharray="2 4" />
      <circle cx="102" cy="50" r="37" stroke="var(--fg-2)" />
      <path d="M83 18Q120 50 83 82Q46 50 83 18Z" fill="currentColor" fillOpacity=".18" />
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          transform={"translate(0 " + i * 6 + ")"}
          d="M12 32Q54 32 83 68T154 32"
          strokeWidth="1.2"
          opacity=".83"
        />
      ))}
      <circle cx="83" cy="50" r="6" fill="var(--bg)" />
    </>
  ),
  "bioagent-2026": (
    <>
      {[66, 50, 34].map((y, i) => (
        <g key={y} transform={"translate(83 " + y + ")"}>
          <path d="M-49 0L0-24 49 0 0 24Z" fill="var(--bg)" />
          <path d="M-49 0L0-24 49 0 0 24Z" fill="currentColor" fillOpacity={0.04 + i * 0.07} />
        </g>
      ))}
      <path d="M65 34l13 7 23-14" strokeWidth="3" stroke="var(--fg)" />
      <path d="M9 24h9l10 10h6M9 50H34M9 76h9l10-10h6M132 34h6l10-10h9M132 50h25M132 66h6l10 10h9" />
      <path d="M9 24h0m0 26h0m0 26h0M157 24h0m0 26h0m0 26h0" strokeWidth="6" />
    </>
  ),
  "hubgpt-2026": (
    <>
      <path
        d="M10 22h31v41H10zM17 32h17M17 39h12M17 46h17M17 53h7M125 37h31v41h-31zM132 47h17M132 54h12M132 61h17M132 68h8"
        stroke="var(--fg-2)"
      />
      <path d="M41 42L72 16 92 82 125 57M41 42L92 82M72 16L125 57M41 42L82 50 125 57M54 78L82 50 110 21" />
      {[
        [72, 16],
        [92, 82],
        [54, 78],
        [110, 21],
        [41, 42],
        [125, 57],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="5" fill="var(--bg)" />
      ))}
      <circle cx="82" cy="50" r="13" fill="var(--bg)" />
      <circle cx="82" cy="50" r="6" fill="currentColor" />
    </>
  ),
  "circuit-2026": (
    <>
      <path d="M12 58H152" strokeDasharray="2 5" stroke="var(--fg-3)" />
      {scores.map(([a, b, c], i) => (
        <g
          key={i}
          stroke={i === 0 || i === 4 ? "currentColor" : "var(--fg-3)"}
          opacity={i === 0 || i === 4 ? 1 : 0.56}
        >
          <path d={`M20 ${138 - 160 * b}L83 ${138 - 160 * a}L146 ${138 - 160 * c}`} />
          {[b, a, c].map((v, k) => (
            <circle key={k} cx={20 + k * 63} cy={138 - 160 * v} r="3.5" fill="var(--bg)" />
          ))}
        </g>
      ))}
    </>
  ),
};

export function Publications() {
  const cn = useChinese();
  const [tab, setTab] = useState(0);
  const tr = (s: string) => (cn ? (zh[s] ?? s) : s);
  const rows = publications.filter((p) => !tab || (tab === 1) === (p.status === "published"));
  const download = (list: Publication[], file: string) => (
    <a
      href={"data:application/x-bibtex;charset=utf-8," + encodeURIComponent(list.map(bib).join("\n\n") + "\n")}
      download={file + ".bib"}
    >
      {list.length === 1
        ? "BibTeX"
        : (cn ? "导出全部 DOI 条目" : "All DOI records") + " · BibTeX (" + list.length + ")"}
    </a>
  );
  return (
    <div className="wrap page">
      <header className="pageHead">
        <p className="eyebrow">{cn ? "学术成果" : "Writing & evidence"}</p>
        <h1>{cn ? "论文" : "Publications"}</h1>
      </header>
      <div className="tools">
        <div className="tabs">
          {(cn ? ["全部", "已发表", "在审与撰写中"] : ["All", "Published", "In progress"]).map((label, i) => (
            <button key={i} aria-pressed={tab === i} onClick={() => setTab(i)}>
              {label}
            </button>
          ))}
        </div>
        {download(
          publications.filter((p) => citations[p.id]),
          "Nigmat-Rahim",
        )}
      </div>
      {rows.map((p) => (
        <article className="pub" key={p.id}>
          <div className="paperArt">
            <span className="small">
              {p.year} · {tr(p.type)}
            </span>
            <svg
              viewBox="0 0 166 100"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {paperArt[p.id as keyof typeof paperArt]}
            </svg>
          </div>
          <div>
            <h2>
              <a href={p.links[0].url}>{p.title}</a>
            </h2>
            <p>{[p.venue, p.statusNote && tr(p.statusNote), tr(p.role)].filter(Boolean).join("  ·  ")}</p>
            <div className="links">
              {p.links.map((l) => (
                <a key={l.url} href={l.url}>
                  {tr(l.label)} <ArrowUpRight />
                </a>
              ))}
              {studies
                .filter((s) => s.paperId === p.id)
                .map((s) => (
                  <a key={s.id} href={"#/research/" + s.id}>
                    {cn ? "研究案例" : "Case study"} <ArrowRight />
                  </a>
                ))}
              {citations[p.id] && download([p], p.id)}
              {citations[p.id] && (
                <a className="doi" href={p.links[0].url}>
                  DOI {p.links[0].url.slice(16)}
                </a>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
