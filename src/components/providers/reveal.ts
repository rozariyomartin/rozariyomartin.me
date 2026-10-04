"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const REBIND_EVENT = "signal:bind-reveals";

const reduce = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let triggers: ScrollTrigger[] = [];
let context: gsap.Context | null = null;

const FROM: Record<string, gsap.TweenVars> = {
  rise: { opacity: 0, y: 26 },
  fade: { opacity: 0, y: 0 },
  scale: { opacity: 0, scale: 1.04, y: 0 },
  mask: { opacity: 1, yPercent: 108 },
};

/**
 * Binds every `[data-reveal]` inside `root` to a one-shot ScrollTrigger.
 *
 * Content that is revealed later — an expanded case study, a swapped panel —
 * is `hidden` at bind time and therefore measures as zero-height, so its
 * triggers would be created against the wrong position. Components emit
 * `signal:bind-reveals` once the content is on screen and everything is
 * rebuilt from scratch.
 */
export function bindReveals(root: ParentNode = document) {
  if (reduce()) return;

  // Tear down the previous pass so repeated binds cannot stack triggers.
  triggers.forEach((t) => t.kill());
  triggers = [];
  context?.revert();
  context = null;

  context = gsap.context(() => {
    const items = gsap.utils
      .toArray<HTMLElement>("[data-reveal]", root)
      // Anything inside a collapsed panel sits in a subtree React has not
      // hydrated yet — writing inline styles there trips a hydration
      // mismatch. Those elements are picked up by the rebind that runs when
      // the panel opens.
      .filter((el) => !el.closest("[hidden]"));
    const vh = window.innerHeight;

    items.forEach((el) => {
      const kind = el.dataset.reveal || "rise";
      const group = el.closest<HTMLElement>("[data-reveal-group]");
      const siblings = group
        ? gsap.utils.toArray<HTMLElement>("[data-reveal]", group)
        : null;

      const i = siblings ? Math.max(0, siblings.indexOf(el)) : 0;
      const delay = siblings ? Math.min(i * 0.075, 0.5) : 0;

      gsap.set(el, FROM[kind] ?? FROM.rise);

      // Anything already at or above the trigger line — because the visitor
      // arrived on an anchor, restored scroll position, or a deep link — is
      // revealed immediately rather than waiting for a scroll that will
      // never come.
      if (el.getBoundingClientRect().top < vh * 0.88) {
        gsap.set(el, { opacity: 1, y: 0, yPercent: 0, scale: 1 });
        el.style.willChange = "auto";
        return;
      }

      const st = ScrollTrigger.create({
        trigger: group || el,
        start: "top 88%",
        once: true,
        onEnter: () => {
          gsap.to(el, {
            opacity: 1,
            y: 0,
            yPercent: 0,
            scale: 1,
            duration: kind === "mask" ? 1.15 : 0.95,
            delay,
            ease: kind === "mask" ? "expo.out" : "power3.out",
            overwrite: true,
            onComplete: () => {
              el.style.willChange = "auto";
            },
          });
        },
      });
      triggers.push(st);
    });

    /* ---- parallax hooks ---- */
    gsap.utils.toArray<HTMLElement>("[data-parallax]", root).forEach((el) => {
      const amount = parseFloat(el.dataset.parallax || "0.1");
      triggers.push(
        ScrollTrigger.create({
          trigger: el.closest("section") || el,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            gsap.set(el, { y: amount * -100 * self.progress });
          },
        }),
      );
    });
  });
}

export function requestRebind() {
  window.dispatchEvent(new CustomEvent(REBIND_EVENT));
}
