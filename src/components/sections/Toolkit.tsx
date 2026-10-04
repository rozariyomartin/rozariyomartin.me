"use client";

import { TOOLKIT, TIMELINE } from "@/data/content";
import s from "./Toolkit.module.css";

export default function Toolkit() {
  return (
    <>
      <section
        id="toolkit"
        className={`section ${s.toolkit}`}
        aria-labelledby="toolkit-title"
      >
        <div className="shell">
          <header className="head" data-reveal-group>
            <div className="head__top">
              <span className={s.kickerAlt}>What I use, and why</span>
            </div>
            <h2 id="toolkit-title" className="head__title" data-reveal>
              Tools I use.
            </h2>
          </header>

          <div className={s.grid} data-reveal-group>
            {TOOLKIT.map((group, gi) => (
              <section key={group.group} className={s.group} data-reveal>
                <h3 className={s.groupName}>
                  <span className={`mono ${s.groupIdx}`}>
                    {String(gi + 1).padStart(2, "0")}
                  </span>
                  <span>{group.group}</span>
                </h3>
                <ul className={s.items}>
                  {group.items.map((it) => (
                    <li key={it.name} className={s.item}>
                      <span className={s.itemName}>{it.name}</span>
                      <span className={s.itemNote}>{it.note}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section
        id="path"
        className={`section ${s.path}`}
        aria-labelledby="path-title"
      >
        <div className="shell">
          <header className="head" data-reveal-group>
            <div className="head__top">
              <span className={s.kickerAlt}>The path</span>
            </div>
            <h2 id="path-title" className="head__title" data-reveal>
              How I got here.
            </h2>
          </header>

          <ol className={s.timeline} data-reveal-group>
            {TIMELINE.map((t, i) => (
              <li key={t.marker} className={s.entry} data-reveal>
                <span className={`mono ${s.marker}`}>{t.marker}</span>
                <div className={s.entryBody}>
                  <h3 className={s.entryTitle}>{t.title}</h3>
                  <p className={s.entryText}>{t.body}</p>
                </div>
                <span className={s.node} aria-hidden="true">
                  <i />
                </span>
                <span className={`mono ${s.entryIndex}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
