import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import { labMeta } from "../data/lab";
import { useLanguage } from "../i18n/LanguageContext";
import { PlateBoundary } from "../components/PlateBoundary";

// Each plate is its own chunk, fetched only when the section comes near the viewport.
const CloneOrState = lazy(() => import("../lab/clone/CloneOrState"));
const GatePlasma = lazy(() => import("../lab/gate/GatePlasma"));
const PoolingLies = lazy(() => import("../lab/pool/PoolingLies"));

const plates = [
  { id: "plate-clone", titleId: "plate-clone-title", Component: CloneOrState },
  { id: "plate-gate", titleId: "plate-gate-title", Component: GatePlasma },
  { id: "plate-pool", titleId: "plate-pool-title", Component: PoolingLies },
];

export const Lab: React.FC = () => {
  const { t } = useLanguage();
  const ref = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setArmed(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setArmed(true);
          io.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fallback = <div className="lab__loading">{t(labMeta.loading)}</div>;
  const failed = <div className="lab__loading">{t(labMeta.failed)}</div>;

  return (
    <section ref={ref} id="lab" className="section lab" aria-labelledby="lab-title">
      <div className="container">
        <header className="section-head lab__head reveal">
          <h2 id="lab-title" className="section-head__title">
            {t(labMeta.title)}
          </h2>
          <p className="section-head__lead">{t(labMeta.lead)}</p>
        </header>

        <div className="lab__plates">
          {plates.map(({ id, titleId, Component }) => (
            <article key={id} id={id} className="lab__item" aria-labelledby={titleId}>
              {armed ? (
                <PlateBoundary fallback={failed}>
                  <Suspense fallback={fallback}>
                    <Component />
                  </Suspense>
                </PlateBoundary>
              ) : (
                fallback
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
