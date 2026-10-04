"use client";

import { useId, useRef, useState } from "react";
import { PROJECTS } from "@/data/content";
import Glyph from "@/components/visuals/Glyph";
import { requestRebind } from "@/components/providers/reveal";
import { ScrollTo } from "@/components/providers/SmoothScroll";
import s from "./Work.module.css";

export default function Work() {
  const [open, setOpen] = useState<string | null>(PROJECTS[0].id);
  const baseId = useId();
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const toggle = (id: string) => {
    setOpen((cur) => (cur === id ? null : id));
    // The panel was `hidden` while the reveal pass ran, so its triggers
    // measured zero-height. Rebuild once React has actually mounted it.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        requestRebind();
        const el = panelRefs.current[id];
        if (!el) return;
        const top = el.getBoundingClientRect().top;
        if (top < 90 || top > window.innerHeight - 140) {
          ScrollTo(el, -window.innerHeight * 0.22);
        }
      });
    });
  };

  return (
    <section
      id="work"
      className={`section ${s.work}`}
      aria-labelledby="work-title"
    >
      <div className="shell">
        <header className="head" data-reveal-group>
          <div className="head__top">
            <span className={s.kickerAlt}>What the work involved</span>
          </div>
          <h2 id="work-title" className="head__title" data-reveal>
            Selected work.
          </h2>
        </header>

        <div className={s.stack} data-reveal-group>
          {PROJECTS.map((p) => {
            const isOpen = open === p.id;
            const panelId = `${baseId}-${p.id}`;
            const btnId = `${panelId}-btn`;

            return (
              <article
                key={p.id}
                className={s.card}
                data-open={isOpen}
                data-diagram={p.diagram}
              >
                {/* ---------------- summary ---------------- */}
                <div className={s.card__head}>
                  <div className={s.card__glyph} aria-hidden="true">
                    <Glyph kind={p.diagram} index={p.index} />
                  </div>

                  <div className={s.card__ident}>
                    <div className={s.card__meta}>
                      <span className={`mono ${s.card__index}`}>{p.index}</span>
                      <span className={`mono ${s.card__kind}`}>{p.kind}</span>
                      <span className={`mono ${s.card__year}`}>{p.year}</span>
                    </div>
                    <h3 className={s.card__name}>{p.name}</h3>
                    <p className={s.card__headline}>{p.headline}</p>
                  </div>

                  <div className={s.card__actions}>
                    {p.upstream && (
                      <a
                        className={s.repo}
                        href={p.upstream}
                        target="_blank"
                        rel="noreferrer noopener"
                        data-cursor="link"
                        data-cursor-label="Open"
                      >
                        {/* Credited on the card, not buried — this is a fork
                            and the original author is not going anywhere. */}
                        <span className="mono">upstream</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    {p.repo && (
                      <a
                        className={s.repo}
                        href={p.repo}
                        target="_blank"
                        rel="noreferrer noopener"
                        data-cursor="link"
                        data-cursor-label="Open"
                      >
                        <span className="mono">repo</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    <button
                      id={btnId}
                      className={s.expand}
                      onClick={() => toggle(p.id)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      data-cursor="link"
                    >
                      <span className="mono">
                        {isOpen ? "Collapse" : "Open case"}
                      </span>
                      <span className={s.expand__icon} aria-hidden="true">
                        <i />
                        <i />
                      </span>
                    </button>
                  </div>
                </div>

                <p className={s.card__summary}>{p.summary}</p>

                <ul className={s.chips} aria-label="Technologies">
                  {p.stack.map((t) => (
                    <li key={t} className={`mono ${s.chip}`}>
                      {t}
                    </li>
                  ))}
                </ul>

                {/* ---------------- expanded case study ---------------- */}
                <div
                  id={panelId}
                  ref={(el) => {
                    panelRefs.current[p.id] = el;
                  }}
                  className={s.panel}
                  data-open={isOpen}
                  role="region"
                  aria-labelledby={btnId}
                  hidden={!isOpen}
                >
                  <div className={s.panel__grid}>
                    <div className={s.panel__block} data-reveal="fade">
                      <h4 className={s.label}>The problem</h4>
                      <p className={s.prose}>{p.problem}</p>
                    </div>

                    <div className={s.panel__block} data-reveal="fade">
                      <h4 className={s.label}>Approach</h4>
                      <ol className={s.approach}>
                        {p.approach.map((a, i) => (
                          <li key={i} className={s.approachItem}>
                            <span className={`mono ${s.approachItem__n}`}>
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <span>{a}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {p.architecture && (
                      <div
                        className={`${s.panel__block} ${s.panel__blockWide}`}
                        data-reveal="fade"
                      >
                        <h4 className={s.label}>Structure</h4>
                        <dl className={s.arch}>
                          {p.architecture.map((a) => (
                            <div key={a.label} className={s.arch__row}>
                              <dt className="mono">{a.label}</dt>
                              <dd>{a.detail}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}

                    <div className={s.panel__block} data-reveal="fade">
                      <h4 className={s.label}>What it does</h4>
                      <ul className={s.outcomes}>
                        {p.outcomes.map((o) => (
                          <li key={o} className={s.outcome}>
                            <span
                              className={s.outcome__tick}
                              aria-hidden="true"
                            />
                            <span>{o}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <figure
                      className={`${s.panel__block} ${s.lesson}`}
                      data-reveal="fade"
                    >
                      <blockquote className={s.lesson__quote}>
                        <p className="editorial">{p.lesson}</p>
                      </blockquote>
                      <figcaption className={`mono ${s.lesson__cap}`}>
                        What it taught me
                      </figcaption>
                    </figure>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
