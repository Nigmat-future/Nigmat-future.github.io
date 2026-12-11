import { flushSync } from "react-dom";
import { useEffect, useLayoutEffect, useState } from "react";
import { Language, preference, remember } from "./lib/language";
import { Nav, pages } from "./components/Nav";
import { Hero } from "./sections/Hero";
import { Research } from "./sections/Work";
import { Lab, Replication } from "./sections/Lab";
import { Publications } from "./sections/Publications";
import { OpenSource } from "./sections/OpenSource";
import { ResearchProfile, Progress } from "./sections/Profile";
import { About, Notes } from "./sections/Background";
import { Contact } from "./sections/Contact";

function locationPath() {
  const h = location.hash.replace(/^#\/?/, "");
  if (h === "contact" || h === "main") return null;
  if (h === "work") return "research";
  if (h === "background") return "about";
  if (h === "top") return "";
  return h.replace(/^case-/, "research/").replace(/^plate-/, "lab/");
}

export default function App() {
  const [cn, setCn] = useState(() => preference("language") === "zh");
  const [light, setLight] = useState(() => preference("theme") === "light");
  const [path, setPath] = useState(() => locationPath() ?? "");
  const [page, slug] = path.split("/");
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.lang = cn ? "zh-CN" : "en";
    html.dataset.theme = light ? "light" : "dark";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#f5f2ea" : "#0d0d0d");
    const title =
      page === "progress"
        ? cn
          ? "研究进展"
          : "Research in progress"
        : pages.find(([id]) => id === page)?.[cn ? 2 : 1];
    const names: Record<string, string> = {
      bioagent: "BioAgent",
      hubgpt: "HubGPT",
      "circuit-icb": "CIRCUIT-ICB",
      "tumor-immunology": "Tumor immunology",
    };
    document.title = [
      slug &&
        (Object.prototype.hasOwnProperty.call(names, slug)
          ? names[slug]
          : slug[0].toUpperCase() + slug.slice(1).replace(/-/g, " ")),
      title,
      "Nigmat Rahim",
    ]
      .filter(Boolean)
      .join(" · ");
  }, [cn, light, path]);
  useEffect(() => {
    function change() {
      const next = locationPath();
      if (next !== null) {
        if (
          next !== path &&
          document.startViewTransition &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          document.startViewTransition(() => flushSync(() => setPath(next)));
        } else setPath(next);
        if (next === path) window.scrollTo(0, 0);
      }
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, [path]);
  useLayoutEffect(() => {
    if (locationPath() === null) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    else {
      window.scrollTo(0, 0);
      if (location.hash) document.getElementById("main")?.focus({ preventScroll: true });
    }
  }, [path]);
  const screens: Record<string, React.ReactNode> = {
    "": (
      <>
        <Hero />
        <Replication />
        <Research compact />
        <Progress compact />
      </>
    ),
    research: <Research slug={slug} />,
    lab: <Lab slug={slug} />,
    publications: <Publications />,
    software: <OpenSource />,
    notes: <Notes slug={slug} />,
    about: <About />,
    profile: <ResearchProfile />,
    progress: <Progress />,
  };
  return (
    <Language.Provider value={cn}>
      <Nav
        path={path}
        light={light}
        toggleLight={() => {
          remember("theme", light ? "dark" : "light");
          setLight(!light);
        }}
        toggleLang={() => {
          remember("language", cn ? "en" : "zh");
          setCn(!cn);
        }}
      />
      <main tabIndex={-1} id="main" key={path}>
        {Object.prototype.hasOwnProperty.call(screens, page) ? (
          screens[page]
        ) : (
          <div className="wrap page">
            <h1>404</h1>
            <a className="under" href="#/">
              {cn ? "返回主页" : "Home"}
            </a>
          </div>
        )}
      </main>
      <Contact />
    </Language.Provider>
  );
}
