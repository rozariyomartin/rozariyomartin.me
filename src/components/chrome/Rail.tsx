"use client";

import { useEffect, useState } from "react";
import { NAV } from "@/data/content";
import { ScrollTo } from "@/components/providers/SmoothScroll";
import s from "./Rail.module.css";

/**
 * A vertical instrument rail: where you are in the document, and how far
 * through it you are. Desktop only — on narrow screens the nav bar and the
 * menu already carry this job, and duplicating it would be clutter.
 */
export default function Rail() {
  const [active, setActive] = useState("");
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const y = window.scrollY;
      const probe = y + window.innerHeight * 0.38;

      let current = "";
      for (const item of NAV) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= probe) current = item.id;
      }
      setActive(current);

      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.min(1, y / max) : 0);
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const currentIdx = NAV.findIndex((n) => n.id === active);
  // Nothing is "current" above the first section — showing 01 there would
  // claim you are in Doctrine when you are still in the hero.
  const shown = currentIdx < 0 ? "00" : String(currentIdx + 1).padStart(2, "0");

  return (
    <nav className={s.rail} aria-label="Section progress">
      <span className={`mono ${s.rail__readout}`} aria-hidden="true">
        {shown}
        <i>/</i>
        {String(NAV.length).padStart(2, "0")}
      </span>

      <span className={s.rail__track} aria-hidden="true">
        <span className={s.rail__fill} style={{ transform: `scaleY(${pct})` }} />
      </span>

      <ul className={s.rail__list}>
        {NAV.map((item, i) => (
          <li key={item.id}>
            <button
              className={s.rail__item}
              data-active={active === item.id}
              onClick={() => ScrollTo(`#${item.id}`, -40)}
              aria-current={active === item.id ? "true" : undefined}
            >
              <span className={s.rail__tick} aria-hidden="true" />
              <span className={`mono ${s.rail__name}`}>{item.label}</span>
              <span className="sr-only">
                {" "}
                Section {i + 1}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
