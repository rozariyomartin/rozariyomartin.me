"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { IDENTITY, LINKS } from "@/data/content";
import LetterField from "@/components/visuals/LetterField";
import { ScrollTo } from "@/components/providers/SmoothScroll";
import s from "./Hero.module.css";

/**
 * The terms he actually works in, taken from his CTFtime profile and his
 * writeup repositories. This stack is the site's kinetic signature.
 */
const TERMS = [
  "FORENSICS",
  "CRYPTO",
  "OSINT",
  "STEGO",
  "WEB",
  "PWN",
  "REVERSE",
  "NETWORK",
  "EXPLOIT",
  "ACTIVE DIRECTORY",
];

const CHARS = [
  ["M", "A", "R", "T", "I", "N"],
  ["R", "O", "Z", "A", "R", "I", "Y", "O"],
  ["I."],
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  /* ---------- opening choreography ---------- */
  useEffect(() => {
    const el = root.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set("[data-hero]", { opacity: 1, y: 0, yPercent: 0 });
      gsap.set("[data-hero=line]", { scaleX: 1 });
      gsap.set("[data-hero=word]", { opacity: 1, scale: 1 });
      return;
    }

    const tl = gsap.timeline({ delay: 0.55, defaults: { ease: "expo.out" } });

    tl.fromTo(
      "[data-hero=eyebrow]",
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.8 },
      0,
    )
      .fromTo(
        "[data-hero=char]",
        { yPercent: 120, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1.3, stagger: 0.02 },
        0.06,
      )
      .fromTo(
        "[data-hero=line]",
        { scaleX: 0 },
        { scaleX: 1, duration: 1.2, transformOrigin: "left", stagger: 0.09 },
        0.2,
      )
      .fromTo(
        "[data-hero=kicker]",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.9 },
        0.44,
      )
      .fromTo(
        "[data-hero=body]",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.9 },
        0.5,
      )
      .fromTo(
        "[data-hero=cta] > *",
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.75, stagger: 0.07 },
        0.58,
      )
      .fromTo(
        "[data-hero=meta] > *",
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.05 },
        0.66,
      )
      .fromTo(
        "[data-hero=terms]",
        { opacity: 0, x: 30 },
        { opacity: 1, x: 0, duration: 1.1 },
        0.42,
      );

    return () => {
      tl.kill();
    };
  }, []);

  /* ---------- scroll choreography ---------- */
  useEffect(() => {
    const el = root.current;
    const title = titleRef.current;
    if (!el || !title) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // The stage is already pinned with CSS `position: sticky`, so nothing
      // here needs to pin. A GSAP pin on top of that double-pins the section,
      // wraps it in a spacer, and leaves the scroll feeling seized.
      //
      // Three strictly sequential phases with no overlap: a crossfade left
      // the old name, the kicker and the new statement stacked on top of one
      // another through the middle of the scroll, which is what made the
      // transition read as broken.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.35,
        },
      });

      // Phase 1 — clear the frame completely before anything else arrives.
      // Note the brackets: GSAP treats bare strings in an array as raw
      // selectors, and `data-hero=word` is not valid CSS. Unbracketed it
      // throws and takes the whole section down with it.
      //
      // `line` belongs in this list too — the cobalt rule was surviving the
      // hand-off and drawing itself straight through the statement.
      tl.to(
        [
          "[data-hero=word]",
          "[data-hero=lower]",
          "[data-hero=line]",
          "[data-hero=terms]",
          "[data-hero=eyebrow]",
        ],
        { opacity: 0, duration: 0.28, ease: "power2.in", stagger: 0.015 },
        0,
      ).to(
        "[data-hero=word]",
        { scale: 0.94, yPercent: -16, duration: 0.28, ease: "power2.in" },
        0,
      );

      // Phase 2 — the statement alone in the frame.
      tl.fromTo(
        "[data-hero=statement]",
        { opacity: 0, yPercent: 46 },
        { opacity: 1, yPercent: 0, duration: 0.3, ease: "power3.out" },
        0.33,
      );

      // Phase 3 — hand the frame back to the next section.
      tl.to(
        "[data-hero=statement]",
        { opacity: 0, yPercent: -28, duration: 0.24, ease: "power2.in" },
        0.73,
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      id="hero"
      className={s.hero}
      aria-labelledby="hero-title"
    >
      {/* Everything that makes up the frame lives inside the sticky stage.
          As siblings they scrolled up *through* the pinned composition and
          collided with it — the meta strip slicing across the statement was
          the worst of it. */}
      <div className={s.stage}>
        <LetterField density={18} className={s.field} />
        <span className={s.wash} aria-hidden="true" />

        {/* kinetic term stack */}
        <div className={s.terms} data-hero="terms" aria-hidden="true">
          <div className={s.termsTrack}>
            {[0, 1].map((dup) => (
              <ul key={dup} className={s.termsList}>
                {TERMS.map((t) => (
                  <li key={`${dup}-${t}`} className={s.term}>
                    {t}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* The frame is everything above the meta strip. The statement is
            absolutely positioned inside it, so it can never overlap the
            strip no matter how tall the strip gets at a given breakpoint. */}
        <div className={s.frame}>
          <div className={s.hero__content}>
            <div className={s.hero__eyebrow}>
              <span className="mono" data-hero="eyebrow">
                Offensive Security
              </span>
              {/* Carries the fade hook too — without it the rule stayed behind
                as a grey bar floating over the statement. */}
              <span
                className={s.eyebrowRule}
                data-hero="eyebrow"
                aria-hidden="true"
              />
              <span className={`mono ${s.eyebrowPlace}`} data-hero="eyebrow">
                {IDENTITY.location}
              </span>
              <span className={`mono ${s.eyebrowStatus}`} data-hero="eyebrow">
                <i aria-hidden="true" />
                Open to work
              </span>
            </div>

            <h1 id="hero-title" ref={titleRef} className={s.title}>
              <span className="sr-only">{IDENTITY.name}</span>
              <span
                className={s.title__row}
                data-hero="word"
                aria-hidden="true"
              >
                {CHARS.map((word, wi) => (
                  <span key={wi} className={s.title__word}>
                    {word.map((c, i) => (
                      <span
                        key={`${wi}-${c}-${i}`}
                        className={s.title__charWrap}
                      >
                        <span className={s.title__char} data-hero="char">
                          {c}
                        </span>
                      </span>
                    ))}
                    {wi < CHARS.length - 1 && (
                      <span className={s.title__gap} aria-hidden="true" />
                    )}
                  </span>
                ))}
              </span>
            </h1>

            <span
              className={s.hero__rule}
              data-hero="line"
              aria-hidden="true"
            />

            <div className={s.hero__lower} data-hero="lower">
              <div className={s.hero__pitch}>
                <p className={s.kicker} data-hero="kicker">
                  <span className="editorial">
                    I break web applications on purpose,
                  </span>{" "}
                  then write the tooling to do it faster.
                </p>

                <p className={s.body} data-hero="body">
                  Offensive security across web application security, network
                  and memory forensics, applied cryptography, and CTF challenge
                  design. Co-founder of Team Hunter.
                </p>
              </div>

              <div className={s.cta} data-hero="cta">
                <button
                  className={s.ctaPrimary}
                  onClick={() => ScrollTo("#work", -40)}
                  data-cursor="link"
                  data-cursor-label="View"
                >
                  <span>Selected work</span>
                  <span aria-hidden="true">↓</span>
                </button>

                {(
                  [
                    ["CTFtime", LINKS.ctftime, IDENTITY.handle],
                    ["GitHub", LINKS.github, "22 repos"],
                  ] as const
                ).map(([label, href, key]) => (
                  <a
                    key={label}
                    className={s.ctaGhost}
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    data-cursor="link"
                    data-cursor-label="Open"
                  >
                    <span>{label}</span>
                    <span className={`mono ${s.ctaGhost__key}`}>{key}</span>
                    <span className={s.ctaGhost__arrow} aria-hidden="true">
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* the line the scroll sequence resolves to */}
          <p className={s.statement} data-hero="statement" aria-hidden="true">
            <span>Every flag starts</span>
            <span className={s.statementAlt}>as somebody else&rsquo;s</span>
            <span>noise.</span>
          </p>
        </div>

        {/* Inside the pinned stage on purpose: as a sibling of the stage it
            scrolled up *through* the statement and collided with it. */}
        <div className={s.hero__meta}>
          {[
            { k: "Handle", v: IDENTITY.handle },
            { k: "Base", v: "Coimbatore, IN" },
            { k: "Training", v: "B.Tech Cybersecurity '27" },
            { k: "Team", v: "Team Hunter · Co-founder" },
          ].map((m) => (
            <span key={m.k} className={s.metaItem} data-hero="meta">
              <span className={`mono ${s.metaItem__k}`}>{m.k}</span>
              <span className={s.metaItem__v}>{m.v}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
