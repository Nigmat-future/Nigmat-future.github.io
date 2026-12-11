import React from "react";
import { useReveal } from "./lib/useReveal";
import { Nav } from "./components/Nav";
import { Hero } from "./sections/Hero";
import { Work } from "./sections/Work";
import { Publications } from "./sections/Publications";
import { Lab } from "./sections/Lab";
import { OpenSource } from "./sections/OpenSource";
import { Background } from "./sections/Background";
import { Contact } from "./sections/Contact";

export const App: React.FC = () => {
  useReveal();

  return (
    <>
      <Nav />
      <main id="main">
        <Hero />
        <Work />
        <Publications />
        <Lab />
        <OpenSource />
        <Background />
      </main>
      <Contact />
    </>
  );
};

export default App;
