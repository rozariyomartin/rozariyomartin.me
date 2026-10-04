"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import s from "./Cursor.module.css";

/**
 * Two-part cursor: an instant dot and a lagging ring that expands into a
 * labelled state over anything interactive. Pointer-events are never
 * captured, and the whole thing is torn down on touch or reduced motion,
 * so it never becomes a usability tax.
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<"default" | "link" | "view" | "drag">("default");
  const [text, setText] = useState("");

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    // Client-only by design: the cursor must not exist in the server HTML,
    // so the flag flips after mount rather than during render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnabled(true);
    document.documentElement.classList.add("has-custom-cursor");

    const dotEl = dot.current;
    const ringEl = ring.current;
    if (!dotEl || !ringEl) return;

    const dx = gsap.quickTo(dotEl, "x", { duration: 0.08, ease: "power3" });
    const dy = gsap.quickTo(dotEl, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(ringEl, "x", { duration: 0.42, ease: "power3" });
    const ry = gsap.quickTo(ringEl, "y", { duration: 0.42, ease: "power3" });

    let visible = false;
    const move = (e: PointerEvent) => {
      if (!visible) {
        visible = true;
        gsap.to([dotEl, ringEl], { opacity: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };

    const leave = () => {
      visible = false;
      gsap.to([dotEl, ringEl], { opacity: 0, duration: 0.25 });
    };

    // Interactive affordances are declared in markup, so the cursor stays
    // in sync with focus state and works for keyboard users too.
    const OVER = "[data-cursor]";
    const over = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(OVER);
      if (!el) {
        setMode("default");
        setText("");
        return;
      }
      const m = (el.dataset.cursor || "link") as typeof mode;
      setMode(m);
      setText(el.dataset.cursorLabel || "");
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerleave", leave, { passive: true });

    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div ref={dot} className={s.dot} aria-hidden="true" />
      <div
        ref={ring}
        className={s.ring}
        data-mode={mode}
        data-has-label={text ? "true" : "false"}
        aria-hidden="true"
      >
        <span ref={label} className={`mono ${s.ring__label}`}>
          {text}
        </span>
      </div>
    </>
  );
}
