"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { NOTES, TEAM } from "@/data/content";
import type { Note } from "@/data/content";
import Artefact from "@/components/visuals/Artefact";
import { requestRebind } from "@/components/providers/reveal";
import { ScrollTo } from "@/components/providers/SmoothScroll";
import s from "./FieldNotes.module.css";

const FILTERS = [
  "All",
  "Forensics",
  "Network",
  "Crypto",
  "Web",
  "Hardware",
  "Misc",
] as const;

export default function FieldNotes() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [open, setOpen] = useState<string | null>(NOTES[0].id);
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const shown = useMemo(
    () =>
      filter === "All" ? NOTES : NOTES.filter((n) => n.category === filter),
    [filter],
  );

  useEffect(() => {
    requestRebind();
  }, [filter, open]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    NOTES.forEach((n) => m.set(n.category, (m.get(n.category) ?? 0) + 1));
    return m;
  }, []);

  const toggle = (id: string) => {
    setOpen((cur) => (cur === id ? null : id));
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        requestRebind();
        const el = panelRefs.current[id];
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top < 100 || r.top > window.innerHeight * 0.6) {
          ScrollTo(el, -window.innerHeight * 0.2);
        }
      });
    });
  };

  const selectFilter = (f: (typeof FILTERS)[number]) => {
    setFilter(f);
    // Keep the list anchored so filtering does not jump the page around.
    const el = document.getElementById("field");
    if (el) ScrollTo(el, -90);
  };

  return (
    <section
      id="field"
      className={`section ${s.field}`}
      aria-labelledby="field-title"
    >
      <div className="shell">
        <header className="head" data-reveal-group>
          <div className="head__top">
            <span className={s.kickerAlt}>{NOTES.length} writeups</span>
          </div>
          <h2 id="field-title" className="head__title" data-reveal>
            Writeups from CTFs.
          </h2>
        </header>

        {/* ---------------- filters ---------------- */}
        <div
          className={s.filters}
          role="group"
          aria-label="Filter writeups by category"
        >
          {FILTERS.map((f) => {
            const n = f === "All" ? NOTES.length : (counts.get(f) ?? 0);
            return (
              <button
                key={f}
                className={s.filter}
                data-active={filter === f}
                onClick={() => selectFilter(f)}
                aria-pressed={filter === f}
                disabled={n === 0}
                data-cursor="link"
              >
                <span>{f}</span>
                <span className={`mono ${s.filterCount}`}>{n}</span>
              </button>
            );
          })}
        </div>

        {/* ---------------- list ---------------- */}
        <ul className={s.list}>
          {shown.map((note, i) => (
            <NoteRow
              key={note.id}
              note={note}
              index={i}
              isOpen={open === note.id}
              onToggle={() => toggle(note.id)}
              panelRef={(el) => {
                panelRefs.current[note.id] = el;
              }}
            />
          ))}
        </ul>

        {/* Four featured here; the full set, including the ones that have no
            diagram, lives on the team archive. */}
        <div className={s.more} data-reveal>
          <p className={s.moreText}>
            These {NOTES.length} are broken down here — the chain, and the
            mechanism behind it. Everything else from the season, authored and
            solved, is on the team archive.
          </p>
          <Link
            className={s.moreBtn}
            href={TEAM.writeups}
            data-cursor="link"
            data-cursor-label="Open"
          >
            <span>All writeups</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function NoteRow({
  note,
  index,
  isOpen,
  onToggle,
  panelRef,
}: {
  note: Note;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
  panelRef: (el: HTMLDivElement | null) => void;
}) {
  const bodyId = `note-${note.id}`;

  return (
    <li className={s.row} data-open={isOpen}>
      <h3 className={s.rowHeading}>
        <button
          className={s.rowHead}
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={bodyId}
          data-cursor="link"
        >
          <span className={`mono ${s.rowIndex}`}>
            {String(index + 1).padStart(2, "0")}
          </span>

          <span className={s.rowTitleWrap}>
            <span className={s.rowTitle}>{note.title}</span>
            <span className={s.rowBlurb}>{note.blurb}</span>
          </span>

          <span className={s.rowMeta}>
            <span className={`mono ${s.rowCat}`}>{note.category}</span>
            <span className={`mono ${s.rowEvent}`}>
              {note.event} · {note.year}
            </span>
            {/* Stated, never implied — two of these he designed himself. */}
            <span className={`mono ${s.rowRole}`} data-role={note.role}>
              {note.role === "Author" ? "Authored" : "Solved"}
            </span>
          </span>

          <span className={s.rowToggle} aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </h3>

      <div
        id={bodyId}
        ref={panelRef}
        className={s.panel}
        data-open={isOpen}
        role="region"
        aria-label={`${note.title} solve chain`}
        hidden={!isOpen}
      >
        <div className={s.panelInner}>
          <div className={s.panelGrid}>
            {/* ---- the chain ---- */}
            <div className={s.block} data-reveal="fade">
              <h4 className={s.label}>The chain</h4>
              <ol className={s.chain}>
                {note.stages.map((stage, si) => (
                  <li key={si} className={s.step}>
                    <span className={`mono ${s.stepNum}`}>
                      {String(si + 1).padStart(2, "0")}
                    </span>
                    <span className={s.stepText}>{stage}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* ---- the artefact ---- */}
            <div className={`${s.block} ${s.blockArtefact}`} data-reveal="fade">
              <h4 className={s.label}>The mechanism</h4>
              <Artefact kind={note.artefact} />
            </div>
          </div>

          {/* ---- insight + link ---- */}
          <div className={s.footRow}>
            <figure className={s.insight}>
              <blockquote className={s.insightQuote}>
                <p className="editorial">{note.insight}</p>
              </blockquote>
              <figcaption className={`mono ${s.insightCap}`}>
                The part worth remembering
              </figcaption>
            </figure>

            {/* Renders on this site now, so it navigates rather than opening
                a tab. */}
            <Link className={s.repo} href={note.repo} data-cursor="link" data-cursor-label="Read">
              <span className="mono">Read the writeup</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </li>
  );
}
