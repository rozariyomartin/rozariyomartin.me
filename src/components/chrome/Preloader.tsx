"use client";

import { useEffect, useRef, useState } from "react";
import s from "./Preloader.module.css";

type Phase = "boot" | "acquire" | "ready";

/**
 * Opening sequence. Deliberately short (< 1.2s) and interruptible:
 * it exists to set a tone, not to gate content. Content is rendered
 * underneath from the first frame, so a failed or skipped preloader
 * never blocks the page.
 */
export default function Preloader() {
  const [phase, setPhase] = useState<Phase>("boot");
  const [progress, setProgress] = useState(0);
  const [gone, setGone] = useState(false);
  const raf = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      // Client-only by design: the preloader must not exist in the server
      // HTML. Under reduced motion it skips straight to gone.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProgress(100);
      setPhase("ready");
      setGone(true);
      return;
    }

    const start = performance.now();
    const DUR = 1050;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DUR);
      // ease-out-quart — fast commitment, gentle settle
      const eased = 1 - Math.pow(1 - t, 4);
      setProgress(eased * 100);

      if (t < 0.42) {
        setPhase("boot");
      } else if (t < 1) {
        setPhase("acquire");
      } else {
        setPhase("ready");
        setGone(true);
        window.dispatchEvent(new CustomEvent("signal:ready"));
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  if (gone) return null;

  return (
    <div
      className={s.boot}
      data-phase={phase}
      role="status"
      aria-live="polite"
      aria-label={`Loading ${Math.round(progress)}%`}
    >
      <div className={s.boot__inner}>
        <div className={s.boot__readout}>
          <span className={`mono ${s.boot__label}`}>
            {phase === "boot" ? "INITIALISING" : "ACQUIRING SIGNAL"}
          </span>
          <span className={`mono ${s.boot__pct}`}>
            {String(Math.round(progress)).padStart(3, "0")}
          </span>
        </div>
        <div className={s.boot__track} aria-hidden="true">
          <span
            className={s.boot__fill}
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
        <div className={s.boot__foot}>
          <span className="mono">{phase === "boot" ? "M.R.I." : "R0Z4R1Y0"}</span>
          <span className={`mono ${s.boot__dot}`} />
          <span className="mono">
            {phase === "boot" ? "OFFLINE" : "SIGNAL LOCK"}
          </span>
        </div>
      </div>
    </div>
  );
}
