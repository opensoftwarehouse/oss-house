"use client";

import { useEffect, useRef } from "react";

// The house in OSS House, drawn the way 0.security draws its building: an
// isometric volume made of dithered square dots. Each face samples a grid of
// points and keeps a share of them by its light (roof brightest, the side in
// shade darkest); lit windows are the one yellow. Points rise from the ground
// on first view; under reduced motion the house is simply there.

type Dot = { x: number; y: number; a: number; lit: boolean; z: number };

const W = 10; // along x
const D = 7; // along y
const H = 5; // wall height
const RIDGE = 4; // roof rise above the walls
const STEP = 0.2;

const C30 = Math.cos(Math.PI / 6);
const S30 = 0.5;
const iso = (x: number, y: number, z: number) => ({
  x: (x - y) * C30,
  y: (x + y) * S30 - z,
});

// a stable pseudo-random per point, so the dither never shimmers on resize
const noise = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

function build(): Dot[] {
  const dots: Dot[] = [];
  const keep = (
    x: number,
    y: number,
    z: number,
    light: number,
    lit = false,
  ) => {
    if (noise(x, y, z) > light) return;
    const p = iso(x, y, z);
    dots.push({ ...p, a: 0.35 + light * 0.65, lit, z });
  };
  const inWindow = (u: number, v: number, x0: number, w: number) =>
    u > x0 && u < x0 + w && v > 1.8 && v < 3.4;

  // ground: a sparse plate around the house
  for (let x = -3; x <= W + 3; x += STEP * 2)
    for (let y = -2; y <= D + 4; y += STEP * 2) keep(x, y, 0, 0.14);

  // front wall (y = D), lit windows and a door
  for (let x = 0; x <= W; x += STEP)
    for (let z = 0; z <= H; z += STEP) {
      const door = x > 4.4 && x < 5.8 && z < 3;
      if (door) continue;
      if (inWindow(x, z, 1.2, 2) || inWindow(x, z, 7, 2)) {
        keep(x, D, z, 0.95, true);
      } else keep(x, D, z, 0.42);
    }

  // side wall (x = W) with its gable, one window
  for (let y = 0; y <= D; y += STEP)
    for (let z = 0; z <= H + RIDGE; z += STEP) {
      const gable = H + RIDGE * (1 - Math.abs(y - D / 2) / (D / 2));
      if (z > gable) continue;
      if (inWindow(y, z, 2.4, 2.2)) keep(W, y, z, 0.95, true);
      else keep(W, y, z, 0.62);
    }

  // front roof slope, from the eave (y = D, z = H) up to the ridge
  for (let x = -0.4; x <= W + 0.4; x += STEP)
    for (let t = 0; t <= 1; t += STEP / 4.6) {
      const y = D + 0.5 - t * (D / 2 + 0.5);
      const z = H - 0.3 + t * (RIDGE + 0.3);
      keep(x, y, z, 0.88);
    }

  // chimney on the back slope, showing its front and side
  for (let x = 6.8; x <= 7.8; x += STEP)
    for (let z = H + 2.2; z <= H + RIDGE + 1.4; z += STEP) keep(x, 2.4, z, 0.5);
  for (let y = 1.4; y <= 2.4; y += STEP)
    for (let z = H + 2.2; z <= H + RIDGE + 1.4; z += STEP) keep(7.8, y, z, 0.7);

  // two crates by the door, like the scattered pieces around 0.security's tower
  for (const [cx, cy] of [
    [W + 1.2, D + 1.4],
    [-1.6, D + 2],
  ]) {
    for (let x = cx; x <= cx + 1; x += STEP)
      for (let z = 0; z <= 1; z += STEP) keep(x, cy + 1, z, 0.5);
    for (let y = cy; y <= cy + 1; y += STEP)
      for (let z = 0; z <= 1; z += STEP) keep(cx + 1, y, z, 0.7);
    for (let x = cx; x <= cx + 1; x += STEP)
      for (let y = cy; y <= cy + 1; y += STEP) keep(x, y, 1, 0.9);
  }

  return dots.sort((p, q) => p.y - q.y);
}

export function House({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dots = build();
    const xs = dots.map((d) => d.x);
    const ys = dots.map((d) => d.y);
    const box = {
      x: Math.min(...xs),
      y: Math.min(...ys),
      w: Math.max(...xs) - Math.min(...xs),
      h: Math.max(...ys) - Math.min(...ys),
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const style = getComputedStyle(canvas);
    const ink = style.getPropertyValue("--house-ink").trim() || "#fff";
    const lit = style.getPropertyValue("--house-lit").trim() || "#fd0";
    let start = 0;
    let frame = 0;
    let done = false;

    const draw = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(rect.width * dpr);
      const h = Math.round(rect.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const scale = Math.min(rect.width / box.w, rect.height / box.h) * 0.92;
      const ox = (rect.width - box.w * scale) / 2 - box.x * scale;
      const oy = (rect.height - box.h * scale) / 2 - box.y * scale;
      const size = Math.max(1.5, scale * 0.11);
      // the house rises from the ground over 1.4s, wall by wall
      const reach = still ? Infinity : ((now - start) / 1400) * (H + RIDGE + 2);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      for (const d of dots) {
        if (d.z > reach) continue;
        ctx.globalAlpha = d.a;
        ctx.fillStyle = d.lit ? lit : ink;
        ctx.fillRect(ox + d.x * scale, oy + d.y * scale, size, size);
      }
      if (reach < H + RIDGE + 2) frame = requestAnimationFrame(draw);
      else done = true;
    };

    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      start = performance.now();
      frame = requestAnimationFrame(draw);
    });
    seen.observe(canvas);
    // while it rises the running loop already picks up the new size
    const resized = new ResizeObserver(() => {
      if (done) draw(performance.now());
    });
    resized.observe(canvas);
    return () => {
      seen.disconnect();
      resized.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <canvas ref={ref} className="hs-canvas" role="img" aria-label={label} />
  );
}
