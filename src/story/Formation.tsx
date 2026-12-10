import React, { useEffect, useRef, useState } from "react";
import type { FormationSpec } from "./paint";

/** Wide, tall, mouse-driven screens only; everywhere else the slots take no space at all. */
export const STORY_QUERY = "(min-width: 1100px) and (min-height: 780px) and (pointer: fine)";

function useStoryOn() {
  const [on, setOn] = useState(() => typeof window !== "undefined" && window.matchMedia(STORY_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(STORY_QUERY);
    const update = () => setOn(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return on;
}

interface FormationProps {
  spec: FormationSpec;
  height: number;
  caption?: React.ReactNode;
  className?: string;
  /** Selector of the sticky ancestor the slot rides in. The figure is complete by the time it sticks. */
  sticky?: string;
}

/**
 * A figure slot. It draws only while on screen and only when the scroll position changes its
 * progress, so a page at rest costs no frames.
 */
export const Formation: React.FC<FormationProps> = ({ spec, height, caption, className, sticky }) => {
  const on = useStoryOn();
  const slotRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const specKey = JSON.stringify(spec);

  useEffect(() => {
    if (!on) return;
    const slot = slotRef.current;
    const canvas = canvasRef.current;
    if (!slot || !canvas) return;
    let alive = true;
    let cleanup = () => {};

    import("./paint").then(({ createPainter }) => {
      if (!alive) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const painter = createPainter(canvas, JSON.parse(specKey) as FormationSpec);
      const stickyEl = sticky ? slot.closest<HTMLElement>(sticky) : null;
      let frames = 0;
      let raf = 0;
      let lastP = -1;
      let dirty = true;
      let listening = false;

      const progress = () => {
        if (reduced) return 1;
        const vh = window.innerHeight;
        const top = slot.getBoundingClientRect().top;
        // Where the slot comes to rest: under its sticky head once that sticks, else a little above mid-screen.
        let rest = vh * 0.42;
        if (stickyEl) {
          const stick = parseFloat(getComputedStyle(stickyEl).top) || 0;
          rest = stick + (top - stickyEl.getBoundingClientRect().top);
        }
        const p = (vh - top) / Math.max(1, vh - rest);
        return p < 0 ? 0 : p > 1 ? 1 : p;
      };
      const draw = () => {
        raf = 0;
        const p = progress();
        if (p === lastP && !dirty) return;
        lastP = p;
        dirty = false;
        painter.draw(p);
        canvas.dataset.frames = String(++frames);
      };
      const request = () => {
        if (!raf) raf = requestAnimationFrame(draw);
      };
      const resize = () => {
        painter.resize(slot.clientWidth, height);
        dirty = true;
        request();
      };

      const ro = new ResizeObserver(resize);
      ro.observe(slot);
      const io = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && !listening) {
          listening = true;
          window.addEventListener("scroll", request, { passive: true });
          request();
        } else if (!entry.isIntersecting && listening) {
          listening = false;
          window.removeEventListener("scroll", request);
        }
      });
      io.observe(slot);
      // Labels are drawn on the canvas, so the webfont has to be in before they look right.
      document.fonts?.ready.then(() => {
        if (!alive) return;
        dirty = true;
        request();
      });

      cleanup = () => {
        ro.disconnect();
        io.disconnect();
        if (listening) window.removeEventListener("scroll", request);
        cancelAnimationFrame(raf);
      };
    });

    return () => {
      alive = false;
      cleanup();
    };
  }, [on, specKey, height, sticky]);

  return (
    <div ref={slotRef} className={`story-slot${className ? ` ${className}` : ""}`} aria-hidden="true">
      <canvas ref={canvasRef} className="story-slot__canvas" style={{ height }} />
      {caption && <p className="story-slot__caption">{caption}</p>}
    </div>
  );
};
