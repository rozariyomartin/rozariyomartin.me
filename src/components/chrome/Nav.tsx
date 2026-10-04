"use client";

import { useEffect, useRef, useState } from "react";
import { NAV, IDENTITY, LINKS } from "@/data/content";
import { ScrollTo, getLenis } from "@/components/providers/SmoothScroll";
import s from "./Nav.module.css";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const bar = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const progress = useRef<HTMLElement>(null);

  /* --- scroll state + active section ---------------------------- */
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        setScrolled(y > 40);

        if (progress.current) {
          const max = document.documentElement.scrollHeight - window.innerHeight;
          const pct = max > 0 ? Math.min(1, y / max) : 0;
          progress.current.style.transform = `scaleX(${pct})`;
        }

        const probe = y + window.innerHeight * 0.38;
        let current = "";
        for (const item of NAV) {
          const el = document.getElementById(item.id);
          if (el && el.offsetTop <= probe) current = item.id;
        }
        // Snap to the last section whose top has passed the probe line.
        setActive(current);
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  /* --- lock body while the mobile panel is open ----------------- */
  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);

    // Move focus into the panel so the keyboard path is sane.
    const id = requestAnimationFrame(() => panel.current?.focus());

    // Captured now: reading the ref inside cleanup would read whatever it
    // points at by then, which is not necessarily the button that opened it.
    const trigger = toggle.current;

    return () => {
      lenis?.start();
      document.removeEventListener("keydown", onKey);
      cancelAnimationFrame(id);
      trigger?.focus();
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    // Let the overlay finish closing before scrolling.
    requestAnimationFrame(() => ScrollTo(`#${id}`, -40));
  };

  return (
    <>
      <header
        ref={bar}
        className={s.nav}
        data-scrolled={scrolled}
        data-open={open}
      >
        <div className={s.nav__inner}>
          <button
            className={s.brand}
            onClick={() => ScrollTo(0)}
            data-cursor="link"
          >
            <span className={s.brand__mark} aria-hidden="true">
              <span>R</span>
            </span>
            <span className={s.brand__text}>
              <span className={s.brand__name}>{IDENTITY.shortName}</span>
              <span className={`mono ${s.brand__sub}`}>{IDENTITY.handle}</span>
            </span>
            {/* The accessible name has to contain the visible text, so the
                purpose is added visually-hidden rather than as an aria-label
                that replaces it. */}
            <span className="sr-only">— back to top</span>
          </button>

          <nav className={s.links} aria-label="Sections">
            {NAV.map((item) => (
              <button
                key={item.id}
                className={s.link}
                data-active={active === item.id}
                onClick={() => go(item.id)}
                aria-current={active === item.id ? "true" : undefined}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className={s.actions}>
            <a
              className={s.gh}
              href={LINKS.github}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="GitHub profile"
              data-cursor="link"
              data-cursor-label="View"
            >
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.93-.89-1.18-.89-1.18-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.72 1.23 1.89.87 2.35.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.7 7.7 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.19c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
                />
              </svg>
            </a>

            <button
              ref={toggle}
              className={s.burger}
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="nav-panel"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              <span className={s.burger__lines} aria-hidden="true">
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
        <span className={s.progress} aria-hidden="true">
          <i ref={progress} />
        </span>
      </header>

      {/* Mobile panel */}
      <div
        id="nav-panel"
        ref={panel}
        className={s.panel}
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        tabIndex={-1}
        hidden={!open}
      >
        <nav className={s.panel__nav} aria-label="Mobile sections">
          {NAV.map((item, i) => (
            <button
              key={item.id}
              className={s.panel__link}
              style={{ ["--i" as string]: i }}
              onClick={() => go(item.id)}
            >
              <span className={`mono ${s.panel__idx}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={s.panel__label}>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className={s.panel__foot}>
          <a href={LINKS.github} target="_blank" rel="noreferrer noopener">
            GitHub
          </a>
          <a href={LINKS.linkedin} target="_blank" rel="noreferrer noopener">
            LinkedIn
          </a>
          <a href={LINKS.ctftime} target="_blank" rel="noreferrer noopener">
            CTFtime
          </a>
        </div>
      </div>
    </>
  );
}
