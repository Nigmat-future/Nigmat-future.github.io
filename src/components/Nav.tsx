import { useEffect, useRef, useState } from "react";
import { useChinese } from "../lib/language";
import { ArrowUpRight } from "./Icons";

export const pages = [
  ["research", "Research", "研究"],
  ["lab", "Lab", "实验室"],
  ["publications", "Publications", "论文"],
  ["software", "Open source", "开源"],
  ["notes", "Notes", "手记"],
  ["profile", "Profile", "研究简历"],
  ["about", "About", "关于"],
];

export function Nav({
  path,
  light,
  toggleLight,
  toggleLang,
}: {
  path: string;
  light: boolean;
  toggleLight: () => void;
  toggleLang: () => void;
}) {
  const cn = useChinese();
  const [menu, setMenu] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && menu) {
        setMenu(false);
        burger.current?.focus();
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [menu]);
  useEffect(() => setMenu(false), [path]);
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        {cn ? "跳转到正文" : "Skip to content"}
      </a>
      <header
        className="mast"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
        }}
        onClick={(e) => {
          const a = (e.target as Element).closest("a");
          if (!a) return;
          setMenu(false);
          if (a.hash === "#contact") {
            e.preventDefault();
            const target = document.querySelector<HTMLElement>(a.hash);
            target?.focus({ preventScroll: true });
            target?.scrollIntoView();
          } else if (a.hash === location.hash) window.scrollTo(0, 0);
        }}
      >
        <div className="wrap bar">
          <a className="brand" href="#/" aria-label={cn ? "Nigmat Rahim 主页" : "Nigmat Rahim home"}>
            <img width="36" height="36" src={import.meta.env.BASE_URL + "favicon.svg"} alt="" /> Nigmat Rahim
          </a>
          <div className="options">
            <button className="lang" onClick={toggleLang} aria-label={cn ? "Switch to English" : "切换到中文"}>
              {cn ? "EN" : "中"}
            </button>
            <button
              onClick={toggleLight}
              className="sun"
              aria-label={light ? (cn ? "深色模式" : "Dark mode") : cn ? "浅色模式" : "Light mode"}
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {light ? (
                  <path d="M20.8 14.1A9 9 0 0 1 9.9 3.2a9 9 0 1 0 10.9 10.9Z" />
                ) : (
                  <>
                    <circle cx="12" cy="12" r="4.1" />
                    {Array.from({ length: 8 }, (_, i) => (
                      <path key={i} d="M12 1v3" transform={"rotate(" + i * 45 + " 12 12)"} />
                    ))}
                  </>
                )}
              </svg>
            </button>
            <a className="contact" href="#contact">
              {cn ? "联系" : "Contact"} <ArrowUpRight />
            </a>
            <button
              className="menu"
              ref={burger}
              aria-label={cn ? "菜单" : "Menu"}
              aria-controls="nav"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <span />
              <span />
            </button>
          </div>
          <nav id="nav" className={menu ? "open" : ""} aria-label={cn ? "主导航" : "Main"}>
            {pages.map(([id, en, zh]) => (
              <a
                key={id}
                href={"#/" + id}
                aria-current={(path === "progress" ? "research" : path.split("/")[0]) === id ? "page" : undefined}
              >
                {cn ? zh : en}
              </a>
            ))}
            <a href="#contact" className="navContact">
              {cn ? "联系" : "Contact"} <ArrowUpRight />
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
