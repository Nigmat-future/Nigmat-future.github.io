import { educationRows, experienceRows, honorRows, skillSummary } from "../data/background";
import { profile } from "../data/profile";
import { ArrowRight, ArrowUpRight } from "../components/Icons";
import { useChinese } from "../lib/language";

const zhRows = [
  ["应用多组学硕士", "帝国理工学院", "多组学与基因编辑。"],
  ["医学技术学士", "北京大学医学部", "毕业论文研究 HubGPT 靶点排序。"],
  ["身心与健康", "加州大学伯克利分校", "暑期访学。"],
  ["生物信息学研究", "北京大学第三医院血液科实验室", "骨髓瘤单细胞分析与铁死亡建模。"],
  ["临床检验实习", "北京大学第三医院", "血液学、qPCR 与流式细胞术质量控制。"],
  ["访问合作研究", "上海交通大学医学院附属瑞金医院", "双特异性与 BCMA CAR-T 的单细胞分析。"],
  ["学习小组发起人", "北京大学医学部", "组织 R、TCGA、GEO 与 AlphaFold 工作坊。"],
  ["科研奖", "北京大学医学部", "计算肿瘤学研究。"],
  ["Stanford RNA 3D Folding 铜牌", "Kaggle", "1,516 支队伍中排名第 131。"],
  ["创新项目二等奖", "北京大学第三医院", "临床检验计算研究。"],
];
export function About() {
  const cn = useChinese();
  const groups = [educationRows, experienceRows, honorRows];
  return (
    <article className="wrap page">
      <header className="pageHead">
        <p className="eyebrow">{cn ? "关于我" : "About"}</p>
        <h1>Nigmat Rahim</h1>
        <p>
          {cn
            ? "我从临床检验走向计算生物学。在北京大学学习医学技术后，我在帝国理工学院攻读应用多组学硕士。我的工作关注肿瘤免疫、单细胞数据和可复核的 AI 研究工具。"
            : "I came to computational biology through clinical laboratory medicine at Peking University. I’m studying applied multiomics at Imperial College London, with a focus on tumour immunity, single-cell data and AI tools that researchers can audit."}
        </p>
        <div className="links">
          <a href="#/profile">{cn?"研究简历":"Research profile"} <ArrowRight/></a>
          <a href={profile.cv} target="_blank" rel="noreferrer">
            {cn ? "简历" : "Curriculum vitae"} (PDF) <ArrowUpRight />
          </a>
          <a href={"mailto:" + profile.email}>
            {profile.email} <ArrowUpRight />
          </a>
        </div>
      </header>
      {groups.map((group, i) => (
        <section className="line record" key={i}>
          <h2>{(cn ? ["教育", "研究与训练", "荣誉"] : ["Education", "Research & training", "Honours"])[i]}</h2>
          <div>
            {group.map((row, k) => {
              const [title, org, detail] = cn ? zhRows[[0, 3, 7][i] + k] : [row.title, row.org, row.detail];
              return (
                <div key={k}>
                  <span>
                    {row.period
                      .replace(" to ", "–")
                      .replace("present", cn ? "至今" : "present")
                      .replace("Summer", cn ? "暑期" : "Summer")}
                  </span>
                  <h3>{title}</h3>
                  <p>{org}</p>
                  <p>{detail}</p>
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <section className="line">
        <h2>{cn ? "语言与工具" : "Languages & tools"}</h2>
        <div>
          <p>{cn ? "维吾尔语、汉语、英语，基础法语和德语。" : skillSummary.languages}</p>
          <p>{skillSummary.stacks}</p>
        </div>
      </section>
    </article>
  );
}

const notes = [
  {
    slug: "pooling",
    topic: ["Statistics", "统计"],
    title: ["What did the score learn?", "分数究竟学到了什么？"],
    text: [
      [
        "Take two groups of 100 simulated patients. In group A, 70 respond. In group B, 15 respond. Give everyone in A a higher average score without giving responders any advantage inside either group.",
        "设想两组各 100 名模拟患者。A 组有 70 人响应，B 组有 15 人响应。让 A 组平均得分更高，但在每组内部，响应者的得分都不占优势。",
      ],
      [
        "Now draw a responder and a non-responder from the combined sample. The responder is more likely to come from A, and the non-responder from B. The score can win that comparison just by picking up the group difference.",
        "现在从合并样本中随机抽取一名响应者和一名未响应者。前者更可能来自 A 组，后者更可能来自 B 组。分数仅凭组间差异就能赢得这次比较。",
      ],
      [
        "Try setting the two response rates equal in the simulator. Keep the score shift fixed. Compare the pooled and within-cohort curves again, then resample. The changing gap is the point of the exercise.",
        "在模拟器里，把两组响应率设为相同，保持评分平移量不变。再次比较合并与组内曲线，然后重新抽样，观察差距如何变化。",
      ],
    ],
    link: "#/lab/pool",
    action: ["Open simulation", "打开模拟实验"],
  },
  {
    slug: "audit",
    topic: ["Research software", "研究软件"],
    title: ["What belongs next to a figure?", "一张图旁边，还该留下什么？"],
    text: [
      [
        "A figure can survive long after its working directory disappears. A file called final.pdf gives the next reader little help when the numbers change.",
        "一张图可能比它的工作目录存在得更久。数字发生变化时，名为 final.pdf 的文件几乎帮不上下一位读者。",
      ],
      [
        "Start with one plotted value. Link it to the row in a result table, the script that wrote that row and the exact input file. A checksum distinguishes files with identical names. A seed helps explain which random draw was used.",
        "从图上一个数值开始，找到结果表中对应的行、写入该行的脚本和当时使用的输入文件。校验和可以区分同名文件，随机种子说明使用了哪次抽样。",
      ],
      [
        "This is a useful test for an AI research assistant. Can a colleague trace a surprising result without reading the entire conversation?",
        "这也可以检验 AI 研究助手的设计。同事能否在不通读整段对话的情况下，追溯一个意外结果？",
      ],
    ],
    link: "#/research/bioagent",
    action: ["Explore BioAgent", "了解 BioAgent"],
  },
  {
    slug: "validation",
    topic: ["Research practice", "研究实践"],
    title: ["A result worth keeping after it fails", "没有复现，为什么还值得保留？"],
    text: [
      [
        "In the original CIRCUIT-ICB analysis, two melanoma cell states each reached a pooled AUROC of 0.729. An independent test in 191 patients did not reproduce either signal.",
        "CIRCUIT-ICB 初始分析中，两个黑色素瘤细胞状态的合并 AUROC 均为 0.729。在 191 名患者中进行的独立验证未能复现这两个信号。",
      ],
      [
        "Freezing the signatures before looking at the new cohorts keeps the question stable. If the scores change after a researcher sees the outcome, the next evaluation has to account for that choice.",
        "在查看新队列之前冻结特征，可以让前后两次检验回答同一个问题。若看到结果后改动评分，下一次评估就要考虑这种选择。",
      ],
      [
        "The revision keeps the earlier analysis available alongside the new plan. Reading them together makes it possible to see where the interpretation changed and why.",
        "修订版同时保留了早期分析和新的验证计划。对照阅读，才能看清解释在哪一步发生了变化，以及为什么变化。",
      ],
    ],
    link: "#/research/circuit-icb",
    action: ["See the study and sources", "查看研究与来源"],
  },
];
export function Notes({ slug }: { slug?: string }) {
  const cn = +useChinese(),
    note = notes.find((n) => n.slug === slug);
  if (note)
    return (
      <article className="wrap page note">
        <div className="crumb">
          <a href="#/notes">{cn ? "全部手记" : "All notes"}</a>
          <span>{note.topic[cn]}</span>
        </div>
        <h1>{note.title[cn]}</h1>
        {note.text.map((p, k) => (
          <p key={k}>{p[cn]}</p>
        ))}
        <div className="related">
          <a href={note.link} className="lineLink">
            {note.action[cn]} <ArrowRight />
          </a>
        </div>
      </article>
    );
  return (
    <div className="wrap page">
      <header className="pageHead">
        <p className="eyebrow">{cn ? "研究手记" : "From the notebook"}</p>
        <h1>{cn ? "手记" : "Notes"}</h1>
      </header>
      <a className="lineLink challengeLink" href="#/progress">{cn?"在研问题与实验记录":"Open questions & research log"} <ArrowRight/></a>
      {notes.map((n) => (
        <a key={n.slug} href={"#/notes/" + n.slug} className="entry noteEntry">
          <span className="small">{n.topic[cn]}</span>
          <h2>{n.title[cn]}</h2>
          <ArrowRight />
        </a>
      ))}
    </div>
  );
}
