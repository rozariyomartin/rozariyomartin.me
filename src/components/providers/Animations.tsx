"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { bindReveals, REBIND_EVENT } from "./reveal";

export default function Animations() {
  useEffect(() => {
    // Binding writes inline styles onto every [data-reveal]. If that happens
    // while React is still hydrating a streamed part of the tree, React sees
    // attributes it did not render and reports a hydration mismatch — so we
    // wait for the document to finish loading before touching the DOM.
    let raf = 0;
    let t1 = 0;
    const t2 = 0;

    const run = () => {
      bindReveals(document);
      ScrollTrigger.refresh();
    };

    const start = () => {
      raf = requestAnimationFrame(run);
      // One extra pass after fonts settle so measurements are correct.
      t1 = window.setTimeout(run, 700);
    };

    if (document.readyState === "complete") {
      start();
    } else {
      window.addEventListener("load", start, { once: true });
      // Never block the reveals entirely if load is slow.
      t1 = window.setTimeout(start, 1800);
    }

    window.addEventListener(REBIND_EVENT, run);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("load", start);
      window.removeEventListener(REBIND_EVENT, run);
    };
  }, []);

  return null;
}
