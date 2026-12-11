import { profile } from "../data/profile";
import { ArrowUp, ArrowUpRight } from "../components/Icons";
import { useChinese } from "../lib/language";

export function Contact() {
  const cn = useChinese();
  return (
    <footer id="contact" tabIndex={-1}>
      <div className="wrap">
        <div className="footerTop">
          <div>
            <p className="eyebrow">{cn ? "合作与交流" : "Correspondence"}</p>
            <h2>
              {cn ? "如何判断" : "How do we know a"}
              <br />
              <i>{cn ? "生物学信号是否真实？" : "biological signal is real?"}</i>
            </h2>
          </div>
          <div>
            <a className="email" href={"mailto:" + profile.email}>
              {profile.email} <ArrowUpRight />
            </a>
            <div className="links">
              <a href={profile.cv} target="_blank" rel="noreferrer">
                CV <ArrowUpRight />
              </a>
              <a href={profile.github}>
                GitHub <ArrowUpRight />
              </a>
              <a href={profile.researchgate}>
                ResearchGate <ArrowUpRight />
              </a>
            </div>
          </div>
        </div>
        <div className="colophon">
          <span>© {new Date().getFullYear()} Nigmat Rahim</span>
          <span>{cn ? "英国 · 伦敦" : "London, UK"}</span>
          <button
            onClick={() => {
              window.scrollTo(0, 0);
              document.querySelector<HTMLElement>(".brand")?.focus();
            }}
          >
            {cn ? "返回顶部" : "Back to top"} <ArrowUp />
          </button>
        </div>
      </div>
    </footer>
  );
}
