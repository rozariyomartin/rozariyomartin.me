"use client";

import { TEAM, CTF_PROFILE, LINKS } from "@/data/content";
import LetterField from "@/components/visuals/LetterField";
import s from "./Arena.module.css";

export default function Arena() {
  const podium = TEAM.finishes.filter((f) => f.place <= 7).length;

  return (
    <section
      id="arena"
      className={`section ${s.arena}`}
      aria-labelledby="arena-title"
    >
      <LetterField density={22} className={s.field} />

      <div className="shell">
        <header className="head" data-reveal-group>
          <div className="head__top">
            <span className={s.kickerAlt}>Updated {TEAM.snapshot}</span>
          </div>
          <h2 id="arena-title" className="head__title" data-reveal>
            Competition.
          </h2>
        </header>

        {/* ---------------- headline numbers ---------------- */}
        <div className={s.stats} data-reveal-group>
          <div className={s.stat}>
            <span className={`mono ${s.statNum}`}>
              <span className={s.statHash}>#</span>
              {TEAM.overallPlace}
            </span>
            <span className={`mono ${s.statLabel}`}>Overall rank</span>
          </div>
          <div className={s.stat}>
            <span className={`mono ${s.statNum}`}>
              <span className={s.statHash}>#</span>
              {TEAM.countryPlace}
            </span>
            <span className={`mono ${s.statLabel}`}>Country rank</span>
          </div>
          <div className={s.stat}>
            <span className={`mono ${s.statNum}`}>{TEAM.overallPoints}</span>
            <span className={`mono ${s.statLabel}`}>
              Points · {TEAM.season}
            </span>
          </div>
          <div className={s.stat}>
            <span className={`mono ${s.statNum}`}>
              {podium}
              <span className={s.statOf}> / {TEAM.finishes.length}</span>
            </span>
            <span className={`mono ${s.statLabel}`}>Top-7 finishes</span>
          </div>
        </div>

        {/* ---------------- team + profile ---------------- */}
        <div className={s.split}>
          <div className={s.team} data-reveal>
            <p className={`mono ${s.teamAlias}`}>{TEAM.alias}</p>
            <h3 className={s.teamName}>{TEAM.name}</h3>
            <dl className={s.teamMeta}>
              <div className={s.teamRow}>
                <dt className="mono">Role</dt>
                <dd>{TEAM.role}</dd>
              </div>
              <div className={s.teamRow}>
                <dt className="mono">Base</dt>
                <dd>{TEAM.institution}</dd>
              </div>
              <div className={s.teamRow}>
                <dt className="mono">Profile</dt>
                <dd>{CTF_PROFILE.since}</dd>
              </div>
            </dl>
            <div className={s.teamLinks}>
              <a
                className={s.link}
                href={TEAM.site}
                target="_blank"
                rel="noreferrer noopener"
                data-cursor="link"
                data-cursor-label="Open"
              >
                <span>team-hunter.tech</span>
                <span aria-hidden="true">↗</span>
              </a>
              <a
                className={s.link}
                href={TEAM.ctftime}
                target="_blank"
                rel="noreferrer noopener"
                data-cursor="link"
                data-cursor-label="Open"
              >
                <span>CTFtime profile</span>
                <span aria-hidden="true">↗</span>
              </a>
              {/* The two events we have writeups for. They lived in the
                  results table, which is gone — a first-place finish with no
                  link out of it would be a dead end. */}
              {TEAM.finishes
                .filter((f) => f.url)
                .map((f) => (
                  <a
                    key={f.event}
                    className={s.link}
                    href={f.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    data-cursor="link"
                    data-cursor-label="Open"
                  >
                    <span>{f.event} writeup</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ))}
            </div>
          </div>

          <div className={s.profile} data-reveal>
            <p className={`mono ${s.profileHandle}`}>{CTF_PROFILE.handle}</p>
            <p className={s.profileLede}>
              Personal specialisations, exactly as listed on CTFtime.
            </p>
            <ul className={s.tags}>
              {CTF_PROFILE.strengths.map((t, i) => (
                <li
                  key={t}
                  className={s.tagItem}
                  style={{ ["--i" as string]: i }}
                >
                  <span className="mono">{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={s.ctaRow} data-reveal>
          <p className={s.ctaText}>
            Looking for a team that takes offensive work seriously — or a
            problem worth breaking?
          </p>
          <a
            className={s.ctaBtn}
            href={LINKS.ctftime}
            target="_blank"
            rel="noreferrer noopener"
            data-cursor="link"
            data-cursor-label="Open"
          >
            <span>Find me on CTFtime</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
