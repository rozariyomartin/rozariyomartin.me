"use client";

import { useEffect, useRef } from "react";
import s from "./SignalField.module.css";

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;

uniform vec2  u_res;
uniform float u_time;
uniform vec2  u_pointer;
uniform float u_reveal;
uniform float u_scroll;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

// Contour extraction: the classic fbm "isoline" trick.
float contour(float v, float bands) {
  float f = fract(v * bands);
  float d = min(f, 1.0 - f);
  return 1.0 - smoothstep(0.0, 0.055, d);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  vec2 p  = (gl_FragCoord.xy - 0.5 * u_res.xy) / u_res.y;
  vec2 q  = (gl_FragCoord.xy - 0.5 * u_res.xy) / u_res.y;

  float t = u_time * 0.035;

  // Domain warp: this is what turns plain noise into something that reads
  // as a flowing, structured field rather than static.
  vec2 warp = vec2(
    fbm(p * 1.7 + vec2(0.0, t)),
    fbm(p * 1.7 + vec2(5.2, 1.3 - t))
  );
  vec2 warp2 = vec2(
    fbm(p * 2.4 + warp * 1.9 + vec2(1.7, 9.2) + t * 1.4),
    fbm(p * 2.4 + warp * 1.9 + vec2(8.3, 2.8) - t * 1.1)
  );

  float field = fbm(p * 2.1 + warp2 * 2.4 + vec2(t * 2.0, 0.0));
  field = mix(field, fbm(q * 3.4 - warp * 1.2 + t), 0.35);

  float lines = contour(field, 9.0);
  float fine  = contour(field, 26.0) * 0.42;

  // Pointer lens. Pointer position arrives smoothed, in -1..1 space.
  vec2 pt = u_pointer;
  float lens = 1.0 - smoothstep(0.0, 0.62, length(p - pt * 0.34));
  lens = pow(lens, 1.7);

  // Scroll pushes the field downward so the hero feels connected to the page.
  float sc = u_scroll;

  vec3 ink   = vec3(0.031, 0.035, 0.039);
  vec3 bone  = vec3(0.914, 0.898, 0.867);
  vec3 signal = vec3(1.0, 0.239, 0.122);

  // Base field — barely there, just enough to kill the flat black.
  float base = smoothstep(0.32, 0.86, field);
  vec3 col = ink + base * 0.028;

  // Contours. Kept deliberately quiet: this is atmosphere behind the
  // headline, not a competing subject.
  float lw = lines * (0.055 + lens * 0.30) + fine * (0.028 + lens * 0.16);
  col += bone * lw;

  // Signal colour stays local to the pointer lens. Anywhere else it would
  // read as decoration rather than as a response.
  float hot = lines * lens * lens;
  col = mix(col, signal, clamp(hot * 0.34, 0.0, 0.34));

  // Subtle horizontal scan structure, like a raster.
  float scan = sin(uv.y * u_res.y * 0.55) * 0.5 + 0.5;
  col *= 0.975 + scan * 0.025;

  // Vertical weighting: the field is strongest in the upper third where the
  // headline is not, and retreats before it reaches the type.
  float band = smoothstep(0.02, 0.52, uv.y) * smoothstep(1.02, 0.62, uv.y + 0.30);
  col *= 0.30 + band * 0.85;

  // Edge falloff so the field never fights the type.
  float vig = smoothstep(1.25, 0.18, length(p * vec2(0.82, 1.0)));
  col *= mix(0.12, 1.0, vig);

  // Intro: field resolves out of nothing on load.
  col *= smoothstep(0.0, 1.0, u_reveal);

  // Scrolling away retires the field.
  col *= 1.0 - smoothstep(0.0, 0.55, sc) * 0.85;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type)!;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

/**
 * Full-bleed WebGL background. Everything here is defensive on purpose:
 * if the context is lost, WebGL is unavailable, or the device can't keep up,
 * we fall back to a static CSS gradient that still reads as intentional.
 */
export default function SignalField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const fb = fallback.current;
    if (!el || !fb) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    const gl =
      (el.getContext("webgl", {
        antialias: false,
        alpha: false,
        powerPreference: "low-power",
        failIfMajorPerformanceCaveat: true,
      }) as WebGLRenderingContext | null) ??
      (el.getContext("experimental-webgl") as WebGLRenderingContext | null);

    if (!gl) {
      fb.dataset.active = "true";
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      fb.dataset.active = "true";
      return;
    }

    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      fb.dataset.active = "true";
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uPointer = gl.getUniformLocation(prog, "u_pointer");
    const uReveal = gl.getUniformLocation(prog, "u_reveal");
    const uScroll = gl.getUniformLocation(prog, "u_scroll");

    // Render at a fraction of device pixels: this is a soft, low-frequency
    // field, so full DPR buys nothing visible and costs real battery.
    const scale = () =>
      Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.35) * 0.62;

    let w = 0;
    let h = 0;
    const resize = () => {
      const k = scale();
      w = Math.max(1, Math.floor(el.clientWidth * k));
      h = Math.max(1, Math.floor(el.clientHeight * k));
      el.width = w;
      el.height = h;
      gl.viewport(0, 0, w, h);
    };
    resize();

    /* ---- pointer ---- */
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    if (!coarse) {
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    /* ---- scroll + visibility ---- */
    let scroll = 0;
    const onScroll = () => {
      scroll = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    };
    onScroll();

    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0 },
    );
    io.observe(el);

    let reveal = 0;
    const started = performance.now();

    /* ---- render loop ---- */
    let raf = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);

      const t = now * 0.001;

      // intro reveal, eased
      reveal += (1 - reveal) * 0.018;
      if (now - started > 3200) reveal = 1;

      // pointer easing
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;

      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, reduce ? 12.0 : t);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.uniform1f(uReveal, reveal);
      gl.uniform1f(uScroll, scroll);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    if (reduce) {
      // One static frame is enough when motion is not wanted.
      reveal = 1;
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, 12.0);
      gl.uniform2f(uPointer, 0, 0);
      gl.uniform1f(uReveal, 1);
      gl.uniform1f(uScroll, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      el.dataset.static = "true";
    } else {
      raf = requestAnimationFrame(draw);
    }

    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      fb.dataset.active = "true";
    };
    el.addEventListener("webglcontextlost", onLost);

    // Pause the loop when the tab is hidden.
    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (!reduce && visible) raf = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      el.removeEventListener("webglcontextlost", onLost);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <div className={s.wrap} aria-hidden="true">
      <div ref={fallback} className={s.fallback} />
      <canvas
        ref={canvas}
        className={s.canvas}
        suppressHydrationWarning
        // Explicit 1x1 so the server-rendered markup matches the client;
        // the effect resizes it to the real render target.
        width={1}
        height={1}
      />
      <span className={s.scanlines} />
    </div>
  );
}
