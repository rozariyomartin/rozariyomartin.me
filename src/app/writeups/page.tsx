import type { Metadata } from "next";
import Link from "next/link";
import { AUTHORED, RENDERED, WRITEUPS, writeupsByEvent } from "@/lib/writeups";
import s from "./writeups.module.css";

export const metadata: Metadata = {
  title: "Writeups",
  description:
    "Every CTF writeup, rendered in full: authored challenges and solved " +
    "ones, with the analysis intact.",
};

const kb = (n: number) => `${Math.max(1, Math.round(n / 1024))} KB`;

export default function WriteupsPage() {
  const groups = writeupsByEvent();

  return (
    <main className={s.page}>
      <div className={s.bar}>
        <div className={s.bar__inner}>
          <Link className={s.back} href="/">
            <span className={s.backMark} aria-hidden="true">
              R
            </span>
            <span>Martin Rozariyo</span>
          </Link>
          <span className={s.barCount}>
            {WRITEUPS.length} writeups · {AUTHORED} authored
          </span>
        </div>
      </div>

      <div className={s.shell}>
        <header className={s.head}>
          <span className={s.eyebrow}>The full archive</span>
          <h1 className={s.title}>Writeups, in full.</h1>
          <ul className={s.summary}>
            <li>
              <b>{WRITEUPS.length}</b> total
            </li>
            <li>
              <b>{RENDERED.length}</b> readable here
            </li>
            <li>
              <b>{AUTHORED}</b> authored by me
            </li>
            <li>
              <b>{new Set(WRITEUPS.map((w) => w.event)).size}</b> events
            </li>
          </ul>
        </header>

        {groups.map(([event, items]) => (
          <section key={event} className={s.group}>
            <div className={s.groupHead}>
              <h2 className={s.groupName}>{event}</h2>
              <span className={s.groupMeta}>
                {items.length} {items.length === 1 ? "writeup" : "writeups"}
              </span>
            </div>

            <div className={s.grid}>
              {items.map((w) => {
                const inner = (
                  <>
                    <span className={s.cardTop}>
                      <span className={`${s.chip} ${s.chipAuthor}`}>
                        {w.role === "Author" ? "Authored" : "Solved"}
                      </span>
                      <span className={s.chip}>{w.category}</span>
                      {w.place ? (
                        <span className={`${s.chip} ${s.chipPlace}`}>
                          #{w.place}
                        </span>
                      ) : null}
                    </span>

                    <span className={s.cardTitle}>{w.title}</span>

                    {w.external ? (
                      <p className={s.cardNote}>{w.summary}</p>
                    ) : (
                      <p className={s.cardNote}>
                        {w.headings?.length ?? 0} sections · read the full
                        analysis
                      </p>
                    )}

                    <span className={s.cardFoot}>
                      <span className={s.cardSize}>
                        {w.external ? "published on notion" : kb(w.bytes ?? 0)}
                      </span>
                      <span
                        className={`${s.cardGo} ${w.external ? s.cardGoStatic : ""}`}
                      >
                        {w.external ? "open ↗" : "read →"}
                      </span>
                    </span>
                  </>
                );

                return w.external ? (
                  <a
                    key={w.slug}
                    className={s.card}
                    href={w.repo}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {inner}
                  </a>
                ) : (
                  <Link key={w.slug} className={s.card} href={`/writeups/${w.slug}`}>
                    {inner}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
