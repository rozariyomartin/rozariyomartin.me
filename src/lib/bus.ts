"use client";

import { gsap } from "gsap";

/**
 * A single render bus.
 *
 * Every animated surface on this site — the WebGL field, the letter field,
 * the packet traces, the plots — shares one rAF (GSAP's ticker) and only
 * does work while it is actually on screen. That is the difference between
 * a page that feels cinematic and one that feels like it is fighting the
 * scroll.
 *
 * `dirty` lets a scene declare "nothing has changed, skip the repaint",
 * which matters a great deal for canvas work.
 */

type Handler = (dt: number, elapsed: number) => void;

const handlers = new Map<string, Set<Handler>>();
let attached = false;
let last = 0;

export function onTick(key: string, fn: Handler) {
  if (!handlers.has(key)) handlers.set(key, new Set());
  handlers.get(key)!.add(fn);

  if (!attached) {
    attached = true;
    // GSAP's ticker is already a single rAF loop; reuse it rather than
    // starting a competing one.
    gsap.ticker.add((time) => {
      if (document.hidden) return;
      const now = (time as number) * 1000;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      handlers.forEach((set) => set.forEach((f) => f(dt, now / 1000)));
    });
  }

  return () => offTick(key, fn);
}

export function offTick(key: string, fn: Handler) {
  handlers.get(key)?.delete(fn);
  if (handlers.get(key)?.size === 0) handlers.delete(key);
}

const buses = new Map<string, Set<(v: unknown) => void>>();

export function emit(event: string, payload?: unknown) {
  buses.get(event)?.forEach((fn) => fn(payload));
}

export function on(event: string, fn: (v: unknown) => void) {
  if (!buses.has(event)) buses.set(event, new Set());
  buses.get(event)!.add(fn);
  return () => {
    buses.get(event)?.delete(fn);
  };
}

/**
 * Subscribe to a render callback only while `element` is on screen.
 * Returns a cleanup function.
 */
export function onTickInView(
  el: Element,
  key: string,
  fn: Handler,
  rootMargin = "160px",
) {
  let active = false;
  let detach: (() => void) | null = null;

  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting === active) return;
      active = entry.isIntersecting;
      if (active) {
        detach = onTick(key, fn);
      } else {
        detach?.();
        detach = null;
      }
    },
    { rootMargin },
  );
  io.observe(el);

  return () => {
    io.disconnect();
    detach?.();
  };
}

/** Cheap change detector for scroll-driven canvas work. */
export function makeDirty(precision = 500) {
  let prev = Number.NaN;
  return (value: number) => {
    const q = Math.round(value * precision) / precision;
    if (q === prev) return false;
    prev = q;
    return true;
  };
}
