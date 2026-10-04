"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import s from "./NmeaPlot.module.css";

/**
 * Catch the Wind (KICTF 2026) — NMEA checksum filtering.
 *
 * The actual mechanism of the solve: every `$GPGGA` sentence carries a
 * trailing XOR checksum. Legitimate fixes end in a real value (`*6F`);
 * the attacker's injected fixes end in the literal `*XX`. Validating the
 * checksum is a free integrity filter, and plotting only what survives it
 * turns an unreadable mess into a picture.
 *
 * The curve traced here is illustrative of that filter — not a reproduction
 * of whatever image the original challenge produced.
 */

const TOTAL = 132;
const W = 640;
const H = 260;

/** Small deterministic PRNG so the layout is identical every render. */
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

export default function NmeaPlot() {
  const svg = useRef<SVGSVGElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  // Build the point set once: a smooth valid path + spoofed outliers.
  const data = (() => {
    const rnd = mulberry(20260226);
    const valid: Array<{ x: number; y: number; c: string }> = [];

    for (let i = 0; i < TOTAL * 0.62; i++) {
      const t = i / (TOTAL * 0.62);
      // A closed, meandering loop — the "picture" the data resolves into.
      const a = t * Math.PI * 2;
      const r = 92 + Math.sin(a * 3) * 26 + Math.cos(a * 5) * 12;
      const x = W / 2 + Math.cos(a) * r * 1.55;
      const y = H / 2 + Math.sin(a) * r * 0.82;
      const c = (rnd() * 0.9 + 0.1).toFixed(2);
      valid.push({ x, y, c });
    }

    const spoofed: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < TOTAL * 0.38; i++) {
      // Injected fixes collapse toward a bogus origin, which is exactly what
      // makes the naive plot unreadable.
      const bx = 96 + rnd() * 70;
      const by = H / 2 + (rnd() - 0.5) * 54;
      spoofed.push({ x: bx + rnd() * 26, y: by });
    }

    return { valid, spoofed };
  })();

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // These panels start out `hidden`, which means React hydrates them later.
    // Animating before that mutates DOM React has not reconciled yet, so the
    // work is deferred until the element is genuinely on screen.
    let ctx: gsap.Context | null = null;

    const build = () => {
      ctx?.revert();
      ctx = gsap.context(() => {
        const tl = gsap.timeline();

        tl.fromTo(
          "[data-nmea=all]",
          { opacity: 0 },
          { opacity: 1, duration: 0.7, ease: "power2.out" },
        )
          .fromTo(
            "[data-nmea=valid]",
            { opacity: 0, scale: 0.2 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.5,
              ease: "back.out(2)",
              stagger: { each: 0.008, from: "start" },
            },
            0.15,
          )
          .fromTo(
            "[data-nmea=valid-line]",
            { strokeDashoffset: 1400 },
            { strokeDashoffset: 0, duration: 1.9, ease: "power2.inOut" },
            0.3,
          )
          // The integrity check: bad checksums get dropped.
          .to(
            "[data-nmea=bad]",
            {
              opacity: 0.06,
              scale: 0.55,
              duration: 0.85,
              ease: "power2.in",
              stagger: { each: 0.006, from: "random" },
            },
            0.95,
          );
      }, el);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        // One frame so the panel has actually been laid out.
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

  const path = data.valid
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  return (
    <figure className={s.figure}>
      <div ref={wrap} className={s.wrap}>
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          className={s.svg}
          role="img"
          aria-label="Scatter plot of GPS fixes. Spoofed fixes with invalid NMEA checksums cluster at one bogus origin and are filtered out, leaving the valid fixes tracing a single coherent path."
        >
          {/* spoofed — checksum *XX */}
          <g data-nmea="all">
            {data.spoofed.map((p, i) => (
              <circle
                key={`b${i}`}
                data-nmea="bad"
                cx={p.x.toFixed(1)}
                cy={p.y.toFixed(1)}
                r="2.4"
                className={s.bad}
                style={{ transformOrigin: `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px` }}
              />
            ))}
          </g>

          {/* valid — real checksum */}
          <path
            data-nmea="valid-line"
            d={path}
            className={s.line}
            pathLength={1400}
          />
          <g data-nmea="all">
            {data.valid.map((p, i) => (
              <circle
                key={`v${i}`}
                data-nmea="valid"
                cx={p.x.toFixed(1)}
                cy={p.y.toFixed(1)}
                r="3"
                className={s.good}
                style={{ transformOrigin: `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px` }}
              />
            ))}
          </g>
        </svg>

        <ul className={s.legend}>
          <li className={s.legendItem}>
            <span className={s.swatchValid} aria-hidden="true" />
            <span className="mono">$GPGGA … *6F</span>
            <span className={s.legendLabel}>checksum valid</span>
          </li>
          <li className={s.legendItem}>
            <span className={s.swatchBad} aria-hidden="true" />
            <span className="mono">$GPGGA … *XX</span>
            <span className={s.legendLabel}>checksum invalid · dropped</span>
          </li>
        </ul>
      </div>

      <figcaption className={`mono ${s.caption}`}>
        NMEA integrity check as a free filter — 38% of fixes removed
      </figcaption>
    </figure>
  );
}
