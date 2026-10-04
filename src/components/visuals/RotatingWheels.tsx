"use client";

import { useState } from "react";
import s from "./RotatingWheels.module.css";

/**
 * Rotating wheels — the mechanism from Rotating Shadows
 * (L3m0nCTF 2025, authored by Martin).
 *
 * Two 26-character alphabets. Each ciphertext letter is looked up in the right
 * wheel; the letter sitting at the same index in the left wheel is the
 * plaintext. Then both wheels rotate by that index and both are mutated. The
 * state at step n+1 therefore depends on every step before it.
 *
 * This runs the real algorithm from the writeup — the wheels shown are the
 * actual state at each step, and the recovered text is the actual output.
 */

const CIPHERTEXT = "PFRLGJEUCZIVFCNGXOMTRKYH";
const LEFT_START = "GZQFHKDOVYINRUXTCALSPBEMWJ";
const RIGHT_START = "YPMRDFZKQHATVJCNWOGIBLUESX";

const rot = (a: string[], n: number) => [...a.slice(n), ...a.slice(0, n)];

function solve() {
  let L = LEFT_START.split("");
  let R = RIGHT_START.split("");
  const steps: {
    cipher: string;
    index: number;
    plain: string;
    left: string;
    right: string;
  }[] = [];

  for (const ch of CIPHERTEXT) {
    const i = R.indexOf(ch);
    const plain = L[i];
    steps.push({
      cipher: ch,
      index: i,
      plain,
      left: L.join(""),
      right: R.join(""),
    });
    L = rot(L, i);
    R = rot(R, i);
    // The wheel mutations — one index moves, one pair swaps.
    L = [...L.slice(0, 2), ...L.slice(3), L[2]];
    R = [R[0], ...R.slice(2), R[1]];
  }

  return { steps, plaintext: steps.map((x) => x.plain).join("") };
}

const { steps, plaintext } = solve();
const VISIBLE = 8; // how many steps to show before the full reveal

export default function RotatingWheels() {
  const [open, setOpen] = useState(false);
  const shown = open ? steps.length : VISIBLE;
  const revealed = steps.slice(0, shown);

  return (
    <figure className={s.wrap}>
      <figcaption className={s.cap}>
        <span className={`mono ${s.capKey}`}>CIPHERTEXT</span>
        <code className={s.capVal}>{CIPHERTEXT}</code>
      </figcaption>

      <ol className={s.steps}>
        {revealed.map((st, i) => (
          <li key={i} className={s.step}>
            <span className={`mono ${s.stepIdx}`}>
              {String(i + 1).padStart(2, "0")}
            </span>

            <span className={s.wheels}>
              <span className={s.wheel} data-side="left">
                <span className={s.wheelLabel}>L</span>
                <span className={s.ring}>
                  {st.left.split("").map((c, j) => (
                    <span
                      key={j}
                      className={s.cell}
                      data-hit={j === st.index}
                      data-align={j === st.index}
                    >
                      {c}
                    </span>
                  ))}
                </span>
              </span>

              <span className={s.wheel} data-side="right">
                <span className={s.wheelLabel}>R</span>
                <span className={s.ring}>
                  {st.right.split("").map((c, j) => (
                    <span key={j} className={s.cell} data-hit={j === st.index}>
                      {c}
                    </span>
                  ))}
                </span>
              </span>
            </span>

            <span className={s.readout}>
              <span className={`mono ${s.readKey}`}>idx</span>
              <span className={`mono ${s.readVal}`}>{st.index}</span>
              <span className={`mono ${s.readKey}`}>→</span>
              <span className={s.readPlain}>{st.plain}</span>
            </span>
          </li>
        ))}
      </ol>

      <button
        type="button"
        className={s.more}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="mono">
          {open ? "SHOW LESS" : `RUN ALL ${steps.length} STEPS`}
        </span>
      </button>

      {open && (
        <div className={s.result}>
          <span className={`mono ${s.resultKey}`}>L3m0nCTF{"{"}</span>
          <code className={s.resultVal}>{plaintext}</code>
          <span className={`mono ${s.resultKey}`}>{"}"}</span>
        </div>
      )}

      <p className={s.foot}>
        Each step reads one letter across, then rotates both wheels by the index
        it just used and mutates them — so the wheels at step{" "}
        <span className="mono">n+1</span> cannot be predicted from step{" "}
        <span className="mono">n</span> alone. The whole run has to be simulated
        in order.
      </p>
    </figure>
  );
}
