"use client";

import { IDENTITY, LINKS } from "@/data/content";
import SignalField from "@/components/visuals/SignalField";
import { ScrollTo } from "@/components/providers/SmoothScroll";
import s from "./Contact.module.css";

const CHANNELS = [
  {
    label: "Email",
    value: "rozariyomartin@gmail.com",
    href: LINKS.email,
    key: "mailto",
  },
  {
    label: "GitHub",
    value: "github.com/rozariyomartin",
    href: LINKS.github,
    key: "src",
  },
  {
    label: "LinkedIn",
    value: "in/martin-rozariyo-i",
    href: LINKS.linkedin,
    key: "cv",
  },
  {
    label: "CTFtime",
    value: "ctftime.org/user/221722",
    href: LINKS.ctftime,
    key: "R0z4r1y0",
  },
  {
    label: "TryHackMe",
    value: "tryhackme.com/p/rozariyomartin",
    href: LINKS.tryhackme,
    key: "lab",
  },
  {
    label: "Hack The Box",
    value: "profile.hackthebox.com",
    href: LINKS.hackthebox,
    key: "htb",
  },
];

export default function Contact() {
  return (
    <section
      id="contact"
      className={`section ${s.contact}`}
      aria-labelledby="contact-title"
    >
      <SignalField />

      <div className="shell">
        <div className={s.inner}>
          <header className={s.head} data-reveal-group>
            <h2 id="contact-title" className={s.title} data-reveal>
              <span className={s.titleLine}>
                <span className={s.titleMask} data-reveal="mask">
                  <span>Break something.</span>
                </span>
              </span>
              <span className={s.titleLine}>
                <span className={s.titleMask} data-reveal="mask">
                  <span className={s.titleAlt}>Then tell me how.</span>
                </span>
              </span>
            </h2>
          </header>

          <ul className={s.channels} data-reveal-group>
            {CHANNELS.map((c, i) => (
              <li key={c.label} data-reveal>
                <a
                  className={s.channel}
                  href={c.href}
                  target={c.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={
                    c.href.startsWith("mailto:")
                      ? undefined
                      : "noreferrer noopener"
                  }
                  data-cursor="link"
                  data-cursor-label="Open"
                >
                  <span className={`mono ${s.channelIdx}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={s.channelLabel}>{c.label}</span>
                  <span className={`mono ${s.channelValue}`}>{c.value}</span>
                  <span className={s.channelKey} aria-hidden="true">
                    {c.key}
                  </span>
                  <span className={s.channelArrow} aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <div className={s.foot} data-reveal>
            <button
              className={s.backTop}
              onClick={() => ScrollTo(0)}
              data-cursor="link"
              data-cursor-label="Top"
            >
              <span className="mono">Back to top</span>
              <span aria-hidden="true">↑</span>
            </button>

            <p className={`mono ${s.colophon}`}>
              {IDENTITY.name} · {IDENTITY.handle} · Coimbatore, IN
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
