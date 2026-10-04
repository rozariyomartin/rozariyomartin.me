"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let lenisSingleton: Lenis | null = null;

/** Shared Lenis instance so nav and overlays can drive the scroll. */
export function getLenis() {
  return lenisSingleton;
}

export function ScrollTo(
  target: string | number | Element,
  offset = 0,
) {
  const l = lenisSingleton;
  if (l) {
    l.scrollTo(target as never, { offset, duration: 1.25 });
    return;
  }
  // Reduced-motion / no-lenis path
  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: "auto" });
  } else if (typeof target === "string") {
    document.querySelector(target)?.scrollIntoView({ behavior: "auto" });
  } else {
    target.scrollIntoView({ behavior: "auto" });
  }
}

const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (reduceMotion()) {
      // No smooth-scroll hijack, but triggers still need to work.
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 0.95,
      touchMultiplier: 1.6,
      lerp: 0.09,
    });
    lenisSingleton = lenis;

    if (process.env.NODE_ENV !== "production") {
      // Handy for driving the page from devtools and visual QA.
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    }

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisSingleton = null;
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);

  return <>{children}</>;
}
