"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import s from "./FieldDecoupling.module.css";

/**
 * unf33dme (SnakeCTF 2025) — reversing the Babylon hash.
 *
 * The state is 24 elements over GF(65537). The finalisation step adds
 * `shuffle(input)` to `P(input + IV)`, and `shuffle` only swaps adjacent
 * elements. Because the permutation is element-wise, that means
 * `(digest[i], digest[i+1])` depends on nothing outside the pair — so 24
 * coupled unknowns collapse into 12 independent two-variable systems.
 *
 * That structural observation, not the algebra, is what makes it solvable.
 */

const N = 24;

export default function FieldDecoupling() {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Deferred until visible — see the note in NmeaPlot.
    let ctx: gsap.Context | null = null;

    const build = () => {
      ctx?.revert();
      ctx = gsap.context(() => {
        const tl = gsap.timeline();

        tl.fromTo(
          "[data-gf=web]",
          { opacity: 0 },
          { opacity: 0.55, duration: 0.7, ease: "power2.out" },
        )
          .fromTo(
            "[data-gf=node]",
            { opacity: 0, y: 8 },
            { opacity: 1, y: 0, duration: 0.45, stagger: 0.022, ease: "power2.out" },
            0.1,
          )
          // The coupling that does not exist.
          .to("[data-gf=web]", { opacity: 0.06, duration: 0.9, ease: "power2.in" }, 0.9)
          // Adjacent pairing — the only coupling that survives.
          .to(
            "[data-gf=pair]",
            { opacity: 1, duration: 0.6, stagger: 0.05, ease: "power2.out" },
            1.05,
          )
          .fromTo(
            "[data-gf=split]",
            { scaleY: 0, opacity: 0 },
            { scaleY: 1, opacity: 1, duration: 0.5, ease: "expo.out" },
            1.35,
          );
      }, el);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        requestAnimationFrame(build);
      },
      { threshold: 0.15 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      ctx?.revert();
    };
  }, []);

  // Cross-links: every node talks to its neighbours, as if all 24 were coupled.
  const links: Array<[number, number]> = [];
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      links.push([i, j]);
    }
  }

  const step = 100 / N;

  return (
    <figure className={s.figure}>
      <div ref={wrap} className={s.wrap}>
        <svg
          viewBox="0 0 100 74"
          className={s.svg}
          role="img"
          aria-label="Diagram of a 24-element hash state. All pairs appear coupled at first; once the adjacent-element shuffle and the element-wise permutation are accounted for, the 24 unknowns decouple into 12 independent two-variable systems."
        >
          {/* apparent full coupling */}
          <g data-gf="web" stroke="currentColor" strokeWidth="0.08" opacity="0">
            {links.map(([a, b], i) => (
              <line
                key={i}
                data-gf="web"
                x1={step * a + step / 2}
                y1="22"
                x2={step * b + step / 2}
                y2="22"
              />
            ))}
          </g>

          {/* the pairs that actually matter */}
          {Array.from({ length: N / 2 }).map((_, p) => (
            <rect
              key={p}
              data-gf="pair"
              className={s.pair}
              x={p * 2 * step}
              y="16"
              width={2 * step - 0.7}
              height="12"
              rx="0.6"
              opacity="0"
            />
          ))}

          {/* state elements */}
          {Array.from({ length: N }).map((_, i) => (
            <g key={i}>
              <rect
                data-gf="node"
                x={step * i + 0.35}
                y="18"
                width={step - 0.7}
                height="8"
                rx="0.5"
                className={s.node}
              />
              <text
                data-gf="node"
                x={step * i + step / 2}
                y="24.2"
                className={s.nodeLabel}
              >
                {i}
              </text>
            </g>
          ))}

          {/* split into independent systems */}
          {Array.from({ length: N / 2 }).map((_, p) => (
            <line
              key={`sp${p}`}
              data-gf="split"
              className={s.split}
              x1={p * 2 * step + step}
              y1="30"
              x2={p * 2 * step + step}
              y2="56"
              style={{
                transformOrigin: `${(p * 2 * step + step).toFixed(2)}px 30px`,
                opacity: 0,
              }}
            />
          ))}

          {Array.from({ length: N / 2 }).map((_, p) => (
            <g key={`sys${p}`} data-gf="pair" opacity="0" className={s.system}>
              <text
                x={p * 2 * step + step}
                y="64"
                className={s.systemLabel}
                textAnchor="middle"
              >
                2-var
              </text>
            </g>
          ))}

          <text x="0" y="8" className={s.captionTop}>
            24 unknowns · fully coupled
          </text>
          <text x="0" y="73" className={s.captionTop}>
            24 unknowns · 12 independent systems
          </text>
        </svg>
      </div>

      <figcaption className={`mono ${s.caption}`}>
        GF(65537) · s₀ = input + IV · digest = P(input + IV) + shuffle(input)
      </figcaption>
    </figure>
  );
}
