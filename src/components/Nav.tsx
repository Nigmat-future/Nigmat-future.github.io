import React, { useEffect, useState } from "react";
import { profile } from "../data/profile";
import { labMeta } from "../data/lab";
import { useLanguage } from "../i18n/LanguageContext";

const SECTION_IDS = ["work", "lab", "publications", "software", "background", "contact"] as const;

export const Nav: React.FC = () => {
  const { lang, setLang, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);

  const navItems = [
    { id: "work", label: t(profile.nav.work) },
    { id: "lab", label: t(labMeta.nav) },
    { id: "publications", label: t(profile.nav.publications) },
    { id: "software", label: t(profile.nav.software) },
    { id: "background", label: t(profile.nav.background) },
    { id: "contact", label: t(profile.nav.contact) },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setCurrent(hit.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((s) => io.observe(s));
    const onTop = () => {
      if (window.scrollY < window.innerHeight * 0.5) setCurrent(null);
    };
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (menuOpen) root.style.overflow = "hidden";
    else root.style.overflow = "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      root.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <a className="skip" href="#main">
        {lang === "zh" ? "跳至正文" : "Skip to content"}
      </a>
      <header className="nav" data-scrolled={scrolled || menuOpen ? "true" : "false"}>
        <div className="container nav__inner">
          <a className="nav__brand" href="#top" aria-label={`${t(profile.name)}, ${lang === "zh" ? "回到顶部" : "home"}`}>
            <span className="seal" aria-hidden="true">{profile.shortMark}</span>
            <span className="nav__name">{t(profile.name)}</span>
          </a>

          <nav className="nav__links" aria-label="Primary">
            {navItems.map((item) => (
              <a
                key={item.id}
                className="nav__link"
                href={`#${item.id}`}
                aria-current={current === item.id ? "location" : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav__tools">
            <div className="lang" role="group" aria-label="Language">
              <button
                type="button"
                className="lang__btn"
                aria-pressed={lang === "en"}
                onClick={() => setLang("en")}
              >
                EN
              </button>
              <span className="lang__sep" aria-hidden="true" />
              <button
                type="button"
                className="lang__btn"
                aria-pressed={lang === "zh"}
                onClick={() => setLang("zh")}
              >
                中文
              </button>
            </div>
            <button
              type="button"
              className="nav__menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span className="nav__menu-icon" aria-hidden="true" />
              <span className="visually-hidden">
                {lang === "zh" ? (menuOpen ? "关闭菜单" : "打开菜单") : menuOpen ? "Close menu" : "Open menu"}
              </span>
            </button>
          </div>
        </div>

        <nav
          id="mobile-menu"
          className="sheet"
          data-open={menuOpen ? "true" : "false"}
          aria-label={lang === "zh" ? "移动端导航" : "Mobile navigation"}
        >
          <ol className="sheet__list">
            {navItems.map((item, i) => (
              <li key={item.id} style={{ "--i": i } as React.CSSProperties}>
                <a className="sheet__link" href={`#${item.id}`} onClick={() => setMenuOpen(false)}>
                  <span className="sheet__index num">{String(i + 1).padStart(2, "0")}</span>
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
          <p className="sheet__foot">{t(profile.placeDate)}</p>
        </nav>
      </header>
    </>
  );
};
