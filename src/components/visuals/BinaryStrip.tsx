"use client";

import { useEffect, useRef } from "react";
import { onTickInView } from "@/lib/bus";
import s from "./BinaryStrip.module.css";

/**
 * A separator built from a real byte stream rather than decorative noise.
 *
 * The digits are generated deterministically, the strip drifts at a rate
 * proportional to scroll velocity so it reacts to how you move, and the
 * signal-coloured cells mark where the byte value crosses a threshold.
 * Purely decorative and hidden from assistive tech.
 */

function mulberry(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function BinaryStrip({
  seed = 1,
  rows = 1,
}: {
  seed?: number;
  rows?: number;
}) {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;

    const build = () => {
      const width = el.clientWidth || 1200;
      const perRow = Math.ceil(width / 13) + 24;

      const rowsHtml: string[] = [];
      for (let r = 0; r < rows; r++) {
        const rnd = mulberry(seed * 7919 + r * 104729);
        let html = "";
        for (let i = 0; i < perRow; i++) {
          const byte = Math.floor(rnd() * 256);
          const bit = byte % 2;
          const hot = byte > 236;
          html += `<i${hot ? ' data-hot="1"' : ""}>${bit}</i>`;
        }
        rowsHtml.push(html);
      }

      el.innerHTML = rowsHtml
        .map(
          (h, i) =>
            `<div class="${s.row}" style="--r:${i}">${h}</div>`,
        )
        .join("");
    };

    build();
    const ro = new ResizeObserver(build);
    ro.observe(el);
    return () => ro.disconnect();
  }, [rows, seed]);

  /* ---- velocity-reactive drift ---- */
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let offset = 0;
    let prevY = window.scrollY;
    let vel = 0;

    const stop = onTickInView(el, "binstrip", (dt) => {
      const y = window.scrollY;
      const delta = y - prevY;
      prevY = y;

      // Ease velocity toward the raw scroll delta, then decay it.
      vel += (delta - vel) * Math.min(1, dt * 8);
      vel *= 0.9;
      offset -= vel * 0.55;

      el.style.setProperty("--off", `${offset.toFixed(2)}px`);
      el.style.setProperty("--vel", Math.min(1, Math.abs(vel) / 40).toFixed(3));
    }, "200px");

    return stop;
  }, []);

  return (
    <div ref={wrap} className={s.strip} aria-hidden="true">
      <span className={s.edge} />
    </div>
  );
}
