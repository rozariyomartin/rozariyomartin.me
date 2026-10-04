"use client";

import { useEffect, useRef } from "react";
import { onTickInView } from "@/lib/bus";
import s from "./LetterField.module.css";

/**
 * A field of characters that behaves like depth rather than like text.
 *
 * Architecture note: the naive version updates a custom property that every
 * cell reads, which means the whole field restyles on every frame — hundreds
 * of elements, and the scroll visibly stalls. Instead the field is split
 * into three depth layers. Each cell's transform is computed once, from
 * `--ap` (distance from centre) and `--z` (per-cell jitter). Only the three
 * layer wrappers are transformed per frame, so the cost is constant no
 * matter how dense the field gets.
 *
 * The alphabet is not random: these are the actual tools, formats and
 * primitives his writeups are built from.
 */

const POOL = [
  "DEAD",
  "XOR",
  "PCAP",
  "SSTV",
  "NMEA",
  "RECON",
  "CVE",
  "SSTI",
  "GF",
  "RCE",
  "AD",
  "HEX",
  "ICMP",
  "GIF",
  "EML",
  "PNG",
  "KEY",
  "FLAG",
  "BINWALK",
  "STEGHIDE",
  "JINJA",
  "R0Z4R1Y0",
].join("").split("");

/** Parallax rate per layer: near layers travel further. */
const LAYERS = [
  { depth: 0.34, wordChance: 0.72, size: 9, weight: 500 },
  { depth: 0.62, wordChance: 0.55, size: 8, weight: 400 },
  { depth: 1, wordChance: 0.4, size: 7, weight: 400 },
] as const;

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

export default function LetterField({
  density = 15,
  className,
}: {
  density?: number;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

  /* ---------------- build ---------------- */
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;

    const build = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;

      const cw = Math.max(48, Math.round(w / density));
      const ch = w < 720 ? 26 : 32;
      // Bleed past the edges so the parallax push never exposes a gap.
      const ox = -Math.round(w * 0.06);
      const oy = -Math.round(h * 0.06);

      layerRefs.current.forEach((layer, li) => {
        if (!layer) return;
        const cfg = LAYERS[li];

        // Nearer layers are sparser, which is what sells the depth.
        const cols = Math.ceil(w / cw) + 2;
        const rows = Math.ceil((h / ch) * (1 + li * 0.22)) + 2;
        const rnd = mulberry(0x5ec + li * 7717 + Math.round(w));

        const frag = document.createDocumentFragment();
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const nx = (x / cols) * 2 - 1;
            const ny = (y / rows) * 2 - 1;
            const ap = Math.min(1, Math.sqrt(nx * nx * 0.85 + ny * ny * 0.6));
            const z = rnd() * 2 - 1;
            const isWord = rnd() < cfg.wordChance;

            const cell = document.createElement("span");
            cell.className = isWord ? s.word : s.glyph;
            cell.textContent = POOL[Math.floor(rnd() * POOL.length)];
            // Placed explicitly rather than left to grid auto-flow: with
            // `grid-auto-flow: column` and no explicit column count the
            // browser packed every cell into a single row, so the "field"
            // rendered as one garbled band across the middle of the hero.
            cell.style.left = `${ox + x * cw}px`;
            cell.style.top = `${oy + y * ch}px`;
            cell.style.setProperty("--ix", nx.toFixed(3));
            cell.style.setProperty("--iy", ny.toFixed(3));
            cell.style.setProperty("--ap", ap.toFixed(3));
            cell.style.setProperty("--z", z.toFixed(3));
            frag.appendChild(cell);
          }
        }
        layer.replaceChildren(frag);
      });
    };

    build();

    let t = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(t);
      t = window.setTimeout(build, 120);
    });
    ro.observe(el);

    return () => {
      clearTimeout(t);
      ro.disconnect();
    };
  }, [density]);

  /* ---------------- motion ---------------- */
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let sc = 0;
    let scTarget = 0;

    const measure = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      scTarget = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
    };

    const onPointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };

    const onScroll = () => measure();
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });

    const stop = onTickInView(el, "letterfield", (dt) => {
      px += (tx - px) * Math.min(1, dt * 3.2);
      py += (ty - py) * Math.min(1, dt * 3.2);
      sc += (scTarget - sc) * Math.min(1, dt * 4.5);

      // Three transforms. That is the entire per-frame cost.
      layerRefs.current.forEach((layer, i) => {
        if (!layer) return;
        const d = LAYERS[i].depth;
        layer.style.transform =
          `translate3d(${(px * 22 * d).toFixed(2)}px, ` +
          `${(py * 12 * d + sc * 26 * d).toFixed(2)}px, 0) ` +
          `scale(${(1 + d * 0.045).toFixed(3)})`;
      });
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      stop();
    };
  }, []);

  return (
    <div ref={wrap} className={`${s.field} ${className || ""}`} aria-hidden="true">
      {LAYERS.map((l, i) => (
        <div
          key={i}
          ref={(el) => {
            layerRefs.current[i] = el;
          }}
          className={s.layer}
          data-layer={i}
        />
      ))}
      <span className={s.vignette} />
    </div>
  );
}
