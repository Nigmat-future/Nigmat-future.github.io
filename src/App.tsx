import React from "react";
import { LanguageProvider, useLanguage } from "./i18n/LanguageContext";
import { useReveal } from "./lib/useReveal";
import { Nav } from "./components/Nav";
import { Hero } from "./sections/Hero";
import { Work } from "./sections/Work";
import { Lab } from "./sections/Lab";
import { Publications } from "./sections/Publications";
import { OpenSource } from "./sections/OpenSource";
import { Background } from "./sections/Background";
import { Contact } from "./sections/Contact";

const Page: React.FC = () => {
  const { lang } = useLanguage();
  useReveal(lang);

  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <Work />
        <Lab />
        <Publications />
        <OpenSource />
        <Background />
      </main>
      <Contact />
    </>
  );
};

export const App: React.FC = () => (
  <LanguageProvider>
    <Page />
  </LanguageProvider>
);

export default App;
