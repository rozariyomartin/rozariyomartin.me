"use client";

import { useState } from "react";
import { DOCTRINE } from "@/data/content";
import s from "./Doctrine.module.css";

/**
 * The engagement spine. On desktop the list and the detail are two columns:
 * pointing at a phase reveals it on the right. On narrow screens it
 * collapses to a plain accordion, because hover reveals are not an
 * interaction that survives on touch.
 */
export default function Doctrine() {
  const [active, setActive] = useState(0);
  const item = DOCTRINE[active];

  return (
    <section
      id="doctrine"
      className={`section ${s.doctrine}`}
      aria-labelledby="doctrine-title"
    >
      <div className="shell">
        <header className="head" data-reveal-group>
          <div className="head__top">
            <span className={s.kickerAlt}>The process</span>
          </div>
          <h2 id="doctrine-title" className="head__title" data-reveal>
            How I work.
          </h2>
        </header>

        <div className={s.grid}>
          {/* ---- phase list ---- */}
          <ol
            className={s.list}
            onMouseLeave={() => setActive(0)}
            data-reveal-group
          >
            {DOCTRINE.map((d, i) => (
              <li key={d.id}>
                <button
                  className={s.row}
                  data-active={active === i}
                  data-signal={d.signal}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  aria-describedby={`doctrine-detail-${d.id}`}
                >
                  <span className={`mono ${s.row__index}`}>{d.index}</span>
                  <span className={s.row__phase}>{d.phase}</span>
                  <span className={s.row__marker} aria-hidden="true">
                    <i />
                  </span>
                </button>
              </li>
            ))}
          </ol>

          {/* ---- detail ---- */}
          <div
            className={s.detail}
            id={`doctrine-detail-${item.id}`}
            role="region"
            aria-live="polite"
          >
            <p className={`editorial ${s.detail__claim}`} data-reveal="fade">
              {item.claim}
            </p>

            <p className={s.detail__body} data-reveal="fade">
              {item.detail}
            </p>

            <ul className={s.outputs} data-reveal-group>
              {item.outputs.map((o) => (
                <li key={o} className={s.output}>
                  <span className={s.output__arrow} aria-hidden="true">
                    →
                  </span>
                  <span className="mono">{o}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
