"use client";

import { useEffect, useRef } from "react";
import "./house.css";
import { type Box, type Dot, generate } from "./house-gen";
import { BAYER8 } from "./scene/engine";
import type { LandscapeName } from "./scene/landscapes";

const BUILD_MS = 2000;
const HOVER_R = 60;
// smoke loops: one rise takes this long, redrawn at about 10 fps
const SMOKE_MS = 4200;
const SMOKE_FRAME = 100;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

// The house in OSS House, drawn the way 0.security draws its building: an
// isometric volume made of dithered square dots. It is procedural (see
// house-gen.ts): the building type follows the landscape it stands in (`kind`)
// and a seeded recipe varies it per visit; it never changes until the page
// reloads. Dots never shimmer on resize. It builds when the canvas is 35% in view (ground, walls by layer,
// roof, then windows) and replays after it fully leaves. With `cell` it is
// drawn on the landscape's dot lattice (same size, same grid), standing on the
// bottom edge of its canvas, so it can sit in the scene instead of floating.

// Free-standing (centred, with air) or, on the lattice, standing on the
// canvas's bottom edge so the parent can seat it on a ground line.
const fit = (b: Box, W: number, H: number, onGround: boolean) => {
  const s = Math.min(W / b.w, H / b.h) * (onGround ? 0.98 : 0.92);
  return {
    s,
    ox: (W - b.w * s) / 2 - b.x * s,
    oy: (onGround ? H - b.h * s : (H - b.h * s) / 2) - b.y * s,
  };
};

/** The dots on the landscape's lattice: one per cell, faces dithered by the same
 *  Bayer matrix as the landscape, edges and frames always on. */
const snap = (dots: Dot[], cell: number, f: ReturnType<typeof fit>) => {
  const best = new Map<number, { d: Dot; ci: number; cj: number; s: number }>();
  for (const d of dots) {
    const ci = Math.round((f.ox + d.x * f.s) / cell);
    const cj = Math.round((f.oy + d.y * f.s) / cell);
    if (!d.e && Math.min(1, d.l * 1.15 + 0.12) <= BAYER8[cj & 7][ci & 7])
      continue;
    const s = d.lit ? 3 + d.a : d.e ? 2 + d.a : d.l;
    const key = (cj + 4096) * 8192 + ci + 4096;
    const o = best.get(key);
    if (!o || s > o.s) best.set(key, { d, ci, cj, s });
  }
  return [...best.values()].map(({ d, ci, cj }) => ({
    ...d,
    x: (ci * cell - f.ox) / f.s,
    y: (cj * cell - f.oy) / f.s,
  }));
};

const todaySeed = () => {
  let h = 2166136261;
  for (const c of new Date().toDateString())
    h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h ^ Math.floor(Math.random() * 4294967296)) >>> 0;
};

export function House({
  label,
  seed,
  kind = "farm",
  cell,
}: {
  label: string;
  seed?: number;
  /** the landscape it stands in: picks the building type */
  kind?: LandscapeName;
  /** css px per landscape dot: draw on that lattice, standing on the bottom edge */
  cell?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const style = getComputedStyle(canvas);
    const ink = style.getPropertyValue("--house-ink").trim() || "#fff";
    const lit = style.getPropertyValue("--house-lit").trim() || "#fd0";

    const cur = generate(seed ?? todaySeed(), kind);
    let cache: { key: string; dots: Dot[] } | null = null;
    let state: "idle" | "building" | "built" = still ? "built" : "idle";
    let visible = still;
    let start = 0;
    let raf = 0;
    let drawn = 0;
    const smoky = !still && !!cell && cur.dots.some((d) => d.s);
    const hover = { x: 0, y: 0, k: 0, t: 0 };

    const render = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.max(1, Math.round(rect.width * dpr));
      const ch = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      if (!rect.width || !rect.height) return;

      const f = fit(cur.box, rect.width, rect.height, !!cell);
      const key = `${rect.width}|${rect.height}`;
      if (!cache || cache.key !== key)
        cache = {
          key,
          dots: cell
            ? snap(cur.dots, cell, f)
            : cur.dots.filter((d) => d.e || d.j <= d.l),
        };
      const sz = cell
        ? Math.max(1, Math.round(cell * dpr))
        : Math.max(1, Math.round(f.s * 0.13 * dpr));
      const lift = f.s * 0.5;
      let color = "";
      const plot = (px: number, py: number, a: number, isLit: boolean) => {
        let yy = py;
        let aa = a;
        if (hover.k > 0.003) {
          const dx = px - hover.x;
          const dy = py - hover.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < HOVER_R * HOVER_R) {
            const g = (1 - Math.sqrt(d2) / HOVER_R) * hover.k;
            aa = Math.min(1, a + g * 0.6);
            if (!still && !cell) yy -= g * 2;
          }
        }
        if (aa < 0.02) return;
        const c = isLit ? lit : ink;
        if (c !== color) {
          ctx.fillStyle = c;
          color = c;
        }
        ctx.globalAlpha = aa;
        // on the lattice a dot lands on a whole landscape cell
        const x = cell ? Math.round(px / cell) * cell : px;
        const y = cell ? Math.round(yy / cell) * cell : yy;
        ctx.fillRect(Math.round(x * dpr), Math.round(y * dpr), sz, sz);
      };

      let p = 1.1;
      if (state === "building") {
        const s = clamp01((now - start) / BUILD_MS);
        p = (1 - (1 - s) * (1 - s)) * 1.1;
        if (s >= 1) state = "built";
      }
      for (const d of cache.dots) {
        let a = d.a;
        let yo = 0;
        let xo = 0;
        if (d.s && state === "built" && smoky) {
          // a puff rises and thins out, then starts again
          const k = (now / SMOKE_MS + d.j * 7) % 1;
          a *= Math.sin(k * Math.PI);
          yo = -k * f.s * 1.8;
          xo = k * f.s * 0.5;
        } else if (state === "idle") {
          if (!d.g) continue;
          a *= 0.4;
        } else if (state === "building") {
          if (d.g) a *= 0.4 + 0.6 * clamp01(p / 0.1);
          else {
            const k = clamp01((p - d.t) / 0.07);
            if (k <= 0) continue;
            a *= k;
            yo = (1 - k) * lift;
          }
        }
        plot(f.ox + d.x * f.s + xo, f.oy + d.y * f.s + yo, a, d.lit);
      }
      ctx.globalAlpha = 1;
    };

    const live = () => visible && !document.hidden;
    const frame = (now: number) => {
      raf = 0;
      hover.k += (hover.t - hover.k) * 0.18;
      if (Math.abs(hover.t - hover.k) < 0.004) hover.k = hover.t;
      const busy = state === "building" || hover.k !== hover.t;
      if (busy || !smoky || now - drawn >= SMOKE_FRAME) {
        drawn = now;
        render(now);
      }
      if (live() && (busy || (smoky && state === "built")))
        raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && live()) raf = requestAnimationFrame(frame);
    };

    const seen = still
      ? null
      : new IntersectionObserver(
          (entries) => {
            const e = entries[entries.length - 1];
            if (!e.isIntersecting || e.intersectionRatio === 0) {
              visible = false;
              cancelAnimationFrame(raf);
              raf = 0;
              state = "idle";
              render(performance.now());
              return;
            }
            visible = true;
            if (state === "idle" && e.intersectionRatio >= 0.35) {
              state = "building";
              start = performance.now();
            }
            kick();
          },
          { threshold: [0, 0.35] },
        );
    seen?.observe(canvas);

    const resized = new ResizeObserver(() => {
      if (!raf) render(performance.now());
    });
    resized.observe(canvas);

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      hover.x = e.clientX - rect.left;
      hover.y = e.clientY - rect.top;
      hover.t = 1;
      kick();
    };
    const leave = () => {
      hover.t = 0;
      kick();
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else kick();
    };
    document.addEventListener("visibilitychange", onVisibility);

    render(performance.now());
    return () => {
      seen?.disconnect();
      resized.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(raf);
    };
  }, [seed, kind, cell]);

  return (
    <canvas ref={ref} className="hs-canvas" role="img" aria-label={label} />
  );
}
