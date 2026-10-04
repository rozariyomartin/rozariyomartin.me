"use client";

import { useState } from "react";
import s from "./ZeroWidth.module.css";

/**
 * Zero-width channel — the mechanism from The Cicada Archives
 * (L3m0nCTF 2025, authored by Martin).
 *
 * The real chain: a Word document's `footer.xml` carries a run of U+200C and
 * U+200D characters. Neither renders, neither has width, and neither shows up
 * in a diff. U+200C is 0, U+200D is 1, eight bits make a byte, and the bytes
 * spell a password.
 *
 * This component runs that exact mapping on the real recovered string rather
 * than illustrating it with invented data.
 */

const PASSWORD = "morseindocx";

const BITS = Array.from(PASSWORD, (c) =>
  c.charCodeAt(0).toString(2).padStart(8, "0"),
)
  .join("")
  .split("");

const ZWNJ = "‌"; // U+200C — renders as nothing
const ZWJ = "‍"; // U+200D — renders as nothing

const BYTES = Array.from({ length: PASSWORD.length }, (_, i) => ({
  bits: BITS.slice(i * 8, i * 8 + 8),
  char: PASSWORD[i],
  hex:
    "0x" + PASSWORD.charCodeAt(i).toString(16).padStart(2, "0").toUpperCase(),
}));

export default function ZeroWidth() {
  const [shown, setShown] = useState(false);

  return (
    <figure className={s.wrap}>
      <figcaption className={s.cap}>
        <span className={`mono ${s.capKey}`}>footer.xml</span>
        <span className={s.capVal}>
          88 characters that take up no space and render as nothing.
        </span>
      </figcaption>

      {/* ---------- what the document actually contains ---------- */}
      <div className={s.plain}>
        <code className={s.code}>
          {'<w:t xml:space="preserve">Report '}
          {ZWNJ}
          {ZWJ}
          {ZWJ}
          {ZWNJ}
          {ZWJ}
          {ZWJ}
          {ZWNJ}
          {ZWJ}
          {ZWNJ}
          {ZWJ}
          {ZWNJ}
          {ZWNJ}
          {ZWJ}
          {ZWJ}
          {ZWJ}
          {ZWNJ}
          {" final</w:t>"}
        </code>
        <p className={s.plainNote}>
          That gap before <span className="mono">final</span> is not whitespace.
          It is payload.
        </p>
      </div>

      {/* ---------- the reveal ---------- */}
      <button
        type="button"
        className={s.reveal}
        onClick={() => setShown((v) => !v)}
        aria-expanded={shown}
      >
        <span className="mono">
          {shown ? "HIDE" : "REVEAL"} U+200C / U+200D
        </span>
        <span className={`mono ${s.revealCount}`}>{BITS.length} chars</span>
      </button>

      {shown && (
        <>
          <div
            className={s.bits}
            aria-label="Zero-width characters decoded to bits"
          >
            {BITS.map((b, i) => (
              <span key={i} className={s.bit} data-bit={b}>
                {b}
              </span>
            ))}
          </div>

          <ol className={s.bytes}>
            {BYTES.map((b, i) => (
              <li key={i} className={s.byte}>
                <span className={`mono ${s.byteBits}`}>{b.bits}</span>
                <span className={`mono ${s.byteHex}`}>{b.hex}</span>
                <span className={s.byteChar}>{b.char}</span>
              </li>
            ))}
          </ol>

          <div className={s.result}>
            <span className={`mono ${s.resultKey}`}>password</span>
            <code className={s.resultVal}>{PASSWORD}</code>
          </div>
        </>
      )}

      <p className={s.foot}>
        U+200C is a zero-width non-joiner and U+200D a zero-width joiner. Both
        are legal in a WordprocessingML text run, so the document validates,
        prints identically, and differs from the clean original by nothing a
        reader can see.
      </p>
    </figure>
  );
}
