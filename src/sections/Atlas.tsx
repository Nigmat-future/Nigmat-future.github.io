import React, { useRef, useState } from "react";
import { useChinese } from "../lib/language";
import { cellStates, FOCUS_STATE, markerGenes, plateCopy } from "../data/atlas";
import { CellField, type Embedding } from "../components/CellField";

const VIEWS: { id: Embedding; label: string }[] = [
  { id: "umap", label: "UMAP" },
  { id: "pca", label: "PCA" },
];

export default function Atlas() {
  const cn = useChinese();
  const [pinned, setPinned] = useState<string | null>(null);
  const [legendHover, setLegendHover] = useState<string | null>(null);
  const [fieldHover, setFieldHover] = useState<string | null>(null);
  const [embedding, setEmbedding] = useState<Embedding>("umap");
  const [colorBy, setColorBy] = useState<string>("states");
  const readoutRef = useRef<HTMLSpanElement>(null);
  const lassoRef = useRef<HTMLSpanElement>(null);

  const legendFocus = legendHover ?? pinned;
  const active = legendFocus ?? fieldHover;
  const gene = markerGenes.find((g) => g.id === colorBy) ?? null;

  return (
    <section className="atlas">
      <div className="plot">
        <CellField
          focusId={legendFocus}
          onHoverChange={setFieldHover}
          readoutRef={readoutRef}
          lassoRef={lassoRef}
          embedding={embedding}
          colorBy={colorBy}
        />
      </div>
      <div className="atlasText">
        <figure className="plate">
          <figcaption>
            <p className="lab-plate__kicker">{cn ? "图版 I" : "Plate I"}</p>
            <h1 className="lab-plate__title">{cn ? "单细胞图谱" : "Single-cell atlas"}</h1>
            <p className="lab-plate__lede">
              {cn
                ? "9 个细胞群，4,200 个模拟细胞。坐标和基因表达值均为示意。"
                : "Explore nine populations in a simulated marrow sample of 4,200 cells. Both projections and expression values are illustrative."}
            </p>
          </figcaption>
          <div className="plate__views" role="group" aria-label={cn ? "投影" : plateCopy.views}>
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                className="plate__view"
                aria-pressed={embedding === v.id}
                onClick={() => setEmbedding(v.id)}
              >
                {v.label}
              </button>
            ))}
          </div>
          {/* Controls come before the legend so that on phones, where the figure sits above the copy,
              they stay within a short scroll of the cells they change. */}
          <div className="plate__color" role="group" aria-labelledby="plate-color-label">
            <span id="plate-color-label" className="plate__color-label">
              {cn ? "着色" : plateCopy.color}
            </span>
            <button
              type="button"
              className="plate__chip"
              aria-pressed={colorBy === "states"}
              onClick={() => setColorBy("states")}
            >
              {cn ? "细胞群" : plateCopy.states}
            </button>
            {markerGenes.map((g) => (
              <button
                key={g.id}
                type="button"
                className="plate__chip plate__chip--gene"
                aria-pressed={colorBy === g.id}
                onClick={() => setColorBy(g.id)}
              >
                {g.id}
              </button>
            ))}
          </div>
          <ul className="legend" aria-label={cn ? "细胞状态图例" : "Cell state legend"}>
            {cellStates.map((state) => (
              <li key={state.id}>
                <button
                  type="button"
                  className="legend__item"
                  aria-pressed={pinned === state.id}
                  data-active={active === state.id ? "true" : "false"}
                  data-focus={state.id === FOCUS_STATE ? "true" : "false"}
                  onMouseEnter={() => setLegendHover(state.id)}
                  onMouseLeave={() => setLegendHover(null)}
                  onFocus={() => setLegendHover(state.id)}
                  onBlur={() => setLegendHover(null)}
                  onClick={() => setPinned((p) => (p === state.id ? null : state.id))}
                >
                  <span className="legend__dot" aria-hidden="true" />
                  {cn ? state.zh : state.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="plate__status">
            <span ref={readoutRef} className="plate__readout num" data-on="false" aria-hidden="true" />
            <span ref={lassoRef} className="plate__lasso" data-on="false" aria-live="polite" />
            {gene ? (
              <span key={gene.id} className="plate__gene">
                {cn ? gene.zh : gene.note}
              </span>
            ) : (
              <>
                <span className="plate__hint plate__hint--fine">
                  {cn
                    ? "悬停查看细胞群，拖动圈选，按 Esc 清除。"
                    : "Hover to inspect. Drag to select. Press Esc to clear."}
                </span>
                <span className="plate__hint plate__hint--coarse">
                  {cn ? "轻触查看细胞群。" : "Tap a population to inspect it."}
                </span>
              </>
            )}
          </p>
        </figure>
      </div>
    </section>
  );
}
