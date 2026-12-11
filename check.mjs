import assert from "node:assert/strict";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const vite = await createServer({
  configFile: false,
  cacheDir: "node_modules/.vite-check",
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: "custom",
  server: { middlewareMode: true, hmr: false, watch: null },
});
try {
  const sim = await vite.ssrLoadModule("/src/lab/pool/sim.ts");
  const r = sim.readout(sim.realize(sim.makeDraws(11), sim.DEFAULTS));
  assert.deepEqual(
    [r.pooled, r.withinA, r.withinB].map((v) => v.toFixed(2)),
    ["0.71", "0.50", "0.51"],
  );
  assert.equal(sim.auroc([3, 3], [0, 1], [0, 1]), 0.5);
  const { scores, studies } = await vite.ssrLoadModule("/src/data/works.ts");
  assert.equal(scores.length, 6);
  assert.deepEqual(scores[4], [0.729, 0.556, 0.654]);
  const { Research } = await vite.ssrLoadModule("/src/sections/Work.tsx");
  const list = renderToStaticMarkup(createElement(Research));
  const marks = list.match(/<svg class="motif"[^>]*aria-hidden="true"[^>]*>.+?<\/svg>/g);
  assert.equal(new Set(marks).size, studies.length);
  for (const study of studies)
    assert.ok(renderToStaticMarkup(createElement(Research, { slug: study.id })).includes(study.title));
  const { Replication } = await vite.ssrLoadModule("/src/sections/Lab.tsx");
  const question = renderToStaticMarkup(createElement(Replication));
  assert.equal(question.match(/<circle /g).length, 76);
  assert.ok(question.includes("0.729") && question.includes("191") && !question.includes("0/2"));
  const { buildPoints } = await vite.ssrLoadModule("/src/components/CellField.tsx");
  assert.equal(buildPoints().length, 4200);
  const { ResearchProfile, Progress } = await vite.ssrLoadModule("/src/sections/Profile.tsx");
  assert.ok(renderToStaticMarkup(createElement(ResearchProfile)).includes("mailto:nigmatrahim4@gmail.com"));
  const log = renderToStaticMarkup(createElement(Progress));
  assert.ok(log.includes("analysis_plan_2026-12-03_zh.md") && log.includes("d59b20d"));
  const { Publications } = await vite.ssrLoadModule("/src/sections/Publications.tsx");
  const html = renderToStaticMarkup(createElement(Publications));
  assert.equal(html.match(/class="paperArt"/g).length, 7);
  for (const study of studies) assert.ok(html.includes("#/research/" + study.id));
  const bib = decodeURIComponent(html.match(/x-bibtex;charset=utf-8,([^"]+)/)[1]);
  assert.equal(new Set(bib.match(/doi = \{10\.[^}]+\}/g)).size, 5);
  assert.equal(bib.match(/Rahim, Nigmat/g).length, 5);
  console.log(
    "Verified the atlas, prediction, simulation, four studies, research log, profile, seven illustrations and five citations.",
  );
} finally {
  await vite.close();
}
