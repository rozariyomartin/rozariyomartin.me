"use client";

import { useEffect, useRef } from "react";
import { onTickInView, makeDirty } from "@/lib/bus";
import s from "./PacketTrace.module.css";

/**
 * Dead Frequency (KICTF 2026) — ICMP covert channel.
 *
 * The real structure of the solve, drawn rather than described: a capture in
 * which 1,384 ICMP packets carry `DE AD ‖ 2-byte index ‖ 32 bytes`, masked
 * with the repeating key `D34DC2C2`. Frames that XOR to all zeros are
 * padding; the rest are the message.
 *
 * Each packet is rendered as its actual layout — magic, index, then the byte
 * grid — so the diagram is a picture of the protocol, not a bar chart.
 */

const FRAMES = 16;
const BYTES = 32;
const COLS = 8;
const ROWS = BYTES / COLS;

const MESSAGE =
  "SIGNAL WAS NEVER IN DNS. IT WAS IN THE PINGS. " +
  "REPEAT THE KEY, XOR THE REST.";

function mulberry(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function PacketTrace() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let w = 0;
    let h = 0;
    const resize = () => {
      const r = el.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      el.width = Math.floor(w * dpr);
      el.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // Which frames are padding — deterministic, so the picture never changes.
    const noise = Array.from({ length: FRAMES }, (_, i) => i % 6 === 2 || i % 9 === 5);
    const rnd = mulberry(0xdead1);
    const bytes = Array.from({ length: FRAMES * BYTES }, () => rnd());

    const dirty = makeDirty(200);
    let t = 0;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      const padX = 16;
      const axisY = h - 42;
      const innerW = w - padX * 2;
      const gap = innerW / FRAMES;
      const fw = Math.max(14, gap - 5);

      const head = reduce ? FRAMES + 6 : (6 + t * 2.4) % (FRAMES + 7);

      // ---- axis ----
      ctx.strokeStyle = "rgba(233,229,221,0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, axisY + 0.5);
      ctx.lineTo(w - padX, axisY + 0.5);
      ctx.stroke();

      const fh = Math.min(axisY - 34, 168);
      const top = axisY - fh;
      // Frame layout, top to bottom: magic, index, then the byte grid.
      const magicH = 7;
      const magicGap = 5;
      const idxY = top + magicH + magicGap;
      const idxH = 4;
      const gridTop = idxY + idxH + 7;
      const gridH = axisY - 7 - gridTop;

      for (let i = 0; i < FRAMES; i++) {
        const x = padX + i * gap;
        const arrived = reduce ? true : i < head;
        const age = reduce ? 1 : Math.min(1, Math.max(0, (head - i) / 2.5));
        const isNoise = noise[i];

        if (isNoise) {
          // Padding frame: present, but decodes to all zeros.
          ctx.fillStyle = `rgba(233,229,221,${arrived ? 0.09 + age * 0.05 : 0.06})`;
          ctx.fillRect(x, axisY - 4, fw, 4);
          continue;
        }

        // ---- 32-byte payload grid ----
        const cw = (fw - 2) / COLS;
        const chh = gridH / ROWS;
        for (let b = 0; b < BYTES; b++) {
          const cx = x + 1 + (b % COLS) * cw;
          const cy = gridTop + Math.floor(b / COLS) * chh;
          const v = bytes[i * BYTES + b];
          const a = arrived
            ? (0.14 + v * 0.46) * (0.3 + age * 0.7)
            : 0.07;
          ctx.fillStyle = `rgba(233,229,221,${a.toFixed(3)})`;
          ctx.fillRect(cx, cy, Math.max(1, cw - 1.5), Math.max(1, chh - 2));
        }

        // ---- 2-byte index ----
        ctx.fillStyle = `rgba(233,229,221,${arrived ? 0.34 + age * 0.4 : 0.13})`;
        ctx.fillRect(x + 1, idxY, fw - 2, idxH);

        // ---- DE AD magic ----
        const my = top;
        ctx.fillStyle = `rgba(255,61,31,${arrived ? 0.45 + age * 0.55 : 0.13})`;
        ctx.fillRect(x + 1, my, (fw - 5) * 0.36, magicH);
        ctx.fillRect(x + 1 + (fw - 5) * 0.44, my, (fw - 5) * 0.3, magicH);

        // ---- frame outline ----
        ctx.strokeStyle = `rgba(233,229,221,${arrived ? 0.14 + age * 0.18 : 0.06})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, top + 0.5, fw - 1, fh - 1);

        // the frame currently being decoded gets a signal marker
        if (!reduce && Math.abs(i - head) < 1.2) {
          ctx.fillStyle = "rgba(255,61,31,0.95)";
          ctx.fillRect(x, axisY - 2, fw, 2);
        }
      }

      // ---- decoded stream ----
      ctx.font = "9px ui-monospace, SFMono-Regular, monospace";
      ctx.textBaseline = "top";

      const decodedChars = reduce
        ? 26
        : Math.floor(Math.max(0, head - 1) * 2.4);
      let out = "";
      let bi = 0;
      for (let i = 0; i < FRAMES && out.length < decodedChars; i++) {
        if (noise[i]) continue;
        for (let b = 0; b < BYTES / 2 && out.length < decodedChars; b++) {
          out += MESSAGE[(bi++) % MESSAGE.length];
        }
      }

      ctx.fillStyle = "rgba(233,229,221,0.78)";
      ctx.fillText(out, padX, axisY + 12);

      // key annotation
      ctx.fillStyle = "rgba(255,61,31,0.9)";
      ctx.fillText("XOR KEY  D3 4D C2 C2", padX, axisY + 24);
      ctx.fillStyle = "rgba(233,229,221,0.32)";
      const rt = "DE AD ‖ IDX ‖ 32B";
      ctx.fillText(rt, w - padX - ctx.measureText(rt).width, axisY + 24);
    };

    if (reduce) {
      draw();
    } else {
      const stop = onTickInView(el, "packettrace", (dt) => {
        t += dt;
        if (!dirty(t)) return;
        draw();
      });
      return () => {
        stop();
        ro.disconnect();
      };
    }

    return () => ro.disconnect();
  }, []);

  return (
    <figure className={s.figure}>
      <canvas
        ref={canvas}
        className={s.canvas}
        // The effect resizes this to the device-pixel box; React would
        // otherwise report the mutated attributes as a hydration mismatch.
        suppressHydrationWarning
        // Rendered so the server and client agree; the effect resizes these to
        // the real device-pixel box. Without them React reports a hydration
        // mismatch on every canvas.
        width={600}
        height={250}
        role="img"
        aria-label="Diagram of an ICMP covert channel. Packets arriving from the right carry a DE AD magic header, a two-byte index, and a 32-byte payload masked with the repeating XOR key D3 4D C2 C2. Frames that decode to all zeros appear as thin bars and are dropped as padding; the rest resolve into a readable message."
      />
      <figcaption className={`mono ${s.caption}`}>
        ICMP channel · 3,374 packets · 1,384 ICMP · repeating-key XOR
      </figcaption>
    </figure>
  );
}
