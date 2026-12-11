# Nigmat Rahim

Bilingual research portfolio built with React, TypeScript and Vite. The default language is English. The interface stores language and colour preferences locally.

## Local preview

Run `npm ci` once, then `npm run dev -- --host 127.0.0.1 --port 5187` to start the local site. Run `npm run local` to create `Nigmat-Rahim.html`. That file embeds the CV, scripts, styles, fonts and licences, so it can be opened without a server. External papers, repositories and live GitHub statistics require internet access.

Run `npm test` to verify the example AUROCs, four project pages, six states and five citation records. Run `npm run build` to type-check the site and build the web version in `dist/`. The existing GitHub Pages workflow publishes on pushes to main. Local builds do not publish anything.

## Research and illustrations

The cover is a procedural WebGL illustration with a Canvas fallback. The second scene uses the simulated marrow atlas. The third shows six separate melanoma scores from `src/data/works.ts`. The prediction uses the original analysis and its external validation. The optional pooling demonstration uses a separate synthetic sample from `src/lab/pool/sim.ts`. The four interactive plates are teaching simulations. The BioAgent sequence explains the architecture and links to source files. The HubGPT map uses a manually selected NT5E example.

The CIRCUIT-ICB detail page uses [original aggregate scores](https://github.com/Nigmat-future/20260426-circuit-icb-pan-cancer-immune-checkpoint-blockade-resistance-cell-state-atlas/blob/master/results/tables/melanoma_only/validation/melanoma_univariable_ci.tsv) and the [December revision](https://github.com/Nigmat-future/20260426-circuit-icb-pan-cancer-immune-checkpoint-blockade-resistance-cell-state-atlas/tree/master/revision_2026-12). Subgroup scores retain the direction of the pooled analysis. The original pooled scores and the synthetic experiment describe different samples.

The profile and dated research log live in `src/sections/Profile.tsx`. All hash routes share the 1200 × 630 site preview in `public/research-cover.png`.

Project summaries live in `src/data/works.ts`. Publication records and Crossref citation fields live in `src/data/publications.ts` and `src/sections/Publications.tsx`. The three notes are editorial drafts. Review the copy and manuscript statuses before publishing. Fonts are redistributed with their licence files in `public/fonts`.
