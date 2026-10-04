"use client";

import { useEffect, useRef, useState } from "react";
import s from "./SignalFrame.module.css";

/**
 * Digital Transition (0xfun CTF 2026) — HDMI capture reconstruction.
 *
 * signal.bin is 1,680,216 bytes. A 640x480 HDMI frame with blanking is
 * 800x525, not 640x480, and at 4 bytes per pixel that is 1,680,000. The
 * 216-byte difference is a header: slice it off, hand the rest to an image
 * decoder, and the frame appears. The flag then lives in one colour plane,
 * which is why channel isolation is the last step and not the first.
 *
 * The frame rendered here is generated to demonstrate the technique; it is
 * not the original challenge artefact.
 */

const SRC_W = 800;
const SRC_H = 525;
const HEADER_BYTES = 216;
const VIEW_W = 420;

type Plane = "rgb" | "r" | "g" | "b";

const CHANNELS: Array<{ key: Plane; label: string }> = [
  { key: "rgb", label: "RGB" },
  { key: "r", label: "R" },
  { key: "g", label: "G" },
  { key: "b", label: "B" },
];

export default function SignalFrame() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [plane, setPlane] = useState<Plane>("rgb");

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;

    const w = VIEW_W;
    const h = Math.round((VIEW_W * SRC_H) / SRC_W);
    el.width = w;
    el.height = h;

    const ctx = el.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    // Deterministic noise so the frame never flickers between renders.
    let seed = 0x2f6b19;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) & 0xffffffff;
      return (seed >>> 8) / 0xffffff;
    };

    // The hidden layer: bars written only into the blue channel.
    const barW = w * 0.026;
    const barH = (h * 0.4) / 4;
    const bars: Array<[number, number]> = [];
    const gap = w * 0.042;
    const x0 = w * 0.5 - (5 * gap) / 2 + barW / 2;
    const top = h * 0.3;
    const bot = h * 0.7;
    for (let i = 0; i < 5; i++) {
      for (let k = 0; k < 4; k++) {
        bars.push([x0 + i * gap, top + ((i + k) % 4) * ((bot - top) / 4)]);
      }
    }

    const base = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        let r = rnd() * 96;
        let g = rnd() * 96;
        let b = rnd() * 34 + 10;

        for (const [bx, by] of bars) {
          if (x >= bx - barW / 2 && x <= bx + barW / 2 && y >= by && y <= by + barH) {
            r = 8;
            g = 12;
            b = 226;
          }
        }

        base.data[i] = r;
        base.data[i + 1] = g;
        base.data[i + 2] = b;
        base.data[i + 3] = 255;
      }
    }

    // Channel isolation, applied to a fresh copy each time.
    const paint = (p: Plane) => {
      const out = ctx.createImageData(w, h);
      out.data.set(base.data);
      const d = out.data;

      if (p !== "rgb") {
        for (let i = 0; i < d.length; i += 4) {
          if (p === "r") {
            d[i + 1] = d[i];
            d[i + 2] = d[i];
          } else if (p === "g") {
            d[i] = d[i + 1];
            d[i + 2] = d[i + 1];
          } else {
            d[i] = d[i + 1] = d[i + 2];
          }
        }
      }

      ctx.putImageData(out, 0, 0);
    };

    paint(plane);
  }, [plane]);

  return (
    <figure className={s.figure}>
      <div className={s.math}>
        <div className={s.mathRow}>
          <span className="mono">signal.bin</span>
          <span className={`mono ${s.num}`}>1,680,216 B</span>
        </div>
        <div className={s.mathRow}>
          <span className="mono">{`${SRC_W} x ${SRC_H} x 4`}</span>
          <span className={`mono ${s.num}`}>1,680,000 B</span>
        </div>
        <div className={`${s.mathRow} ${s.mathStrong}`}>
          <span className="mono">header</span>
          <span className={`mono ${s.num}`}>{HEADER_BYTES} B</span>
        </div>
      </div>

      <div className={s.layout} aria-hidden="true">
        <span className={s.layoutHeader} />
        <span className={s.layoutBody} />
      </div>

      <div className={s.viewer}>
        <canvas
          ref={canvas}
          className={s.canvas}
          suppressHydrationWarning
          width={VIEW_W}
          height={275}
          role="img"
          aria-label="A reconstructed video frame filled with noise. The hidden mark is written only into the blue channel, so it is only legible once that channel is isolated."
        />
        <div className={s.planes} role="group" aria-label="Colour channel isolation">
          {CHANNELS.map((c) => (
            <button
              key={c.key}
              className={s.plane}
              data-active={plane === c.key}
              onClick={() => setPlane(c.key)}
              aria-pressed={plane === c.key}
            >
              <span className="mono">{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      <figcaption className={`mono ${s.caption}`}>
        {`account for blanking, slice ${HEADER_BYTES} B, rebuild, isolate one channel`}
      </figcaption>
    </figure>
  );
}
