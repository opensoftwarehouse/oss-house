"use client";

import { useEffect, useRef } from "react";
import "./house.css";

// The house in OSS House, drawn the way 0.security draws its building: an
// isometric volume made of dithered square dots. Here it is procedural: a small
// grammar (main volume, roof, wing or garage, tower, chimney, porch, windows on
// a grid with a sparse lit subset) grows a different house per visit, or per
// `seed`. Faces keep a share of their points by light (roof brightest, the
// front in shade darkest) using a stable per-point noise, so dots never shimmer
// on resize. It builds when the canvas is 35% in view (ground, walls by layer,
// roof, then windows), replays after it fully leaves, and regenerates every
// ~12s with the dots flowing from the old house into the new one.

type Dot = {
  x: number;
  y: number;
  a: number;
  lit: boolean;
  t: number; // build time, 0..1
  g: boolean; // ground (footprint, plate, dust): faintly visible before the build
  j: number; // stable jitter 0..1
};
type Box = { x: number; y: number; w: number; h: number };
type Structure = { dots: Dot[]; box: Box };
type Roof = "gable" | "hip" | "shed" | "flat";
type Op = {
  kind: "win" | "door" | "garage";
  s0: number;
  s1: number;
  z0: number;
  z1: number;
  lit: boolean;
  rank: number;
};
type Vol = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  z0: number;
  h: number;
  kind: Roof;
  rise: number;
  ridgeX: boolean;
  ov: number;
};

const STEP = 0.2;
const BUILD_MS = 2000;
const MORPH_MS = 1600;
const REGEN_MS = 12000;
const HOVER_R = 60;

const C30 = Math.cos(Math.PI / 6);
const iso = (x: number, y: number, z: number) => ({
  x: (x - y) * C30,
  y: (x + y) * 0.5 - z,
});

// a stable pseudo-random per point
const noise = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const hash32 = (n: number) => {
  let h = (n ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

// roof height above the wall top at a world point
function rhOf(v: Vol, x: number, y: number) {
  const { x0, y0, x1, y1, rise, kind, ridgeX } = v;
  if (kind === "gable") {
    const [v0, v1, c] = ridgeX ? [y0, y1, y] : [x0, x1, x];
    const hd = (v1 - v0) / 2;
    return rise * (1 - Math.abs(c - (v0 + v1) / 2) / hd);
  }
  if (kind === "hip") {
    const d0 = Math.min(x - x0, x1 - x, y - y0, y1 - y);
    return rise * Math.min(1, d0 / (Math.min(x1 - x0, y1 - y0) / 2));
  }
  if (kind === "shed") {
    const [v0, v1, c] = ridgeX ? [y0, y1, y] : [x0, x1, x];
    return 0.3 + rise * (1 - (c - v0) / (v1 - v0));
  }
  return 0;
}

function planOps(
  s0: number,
  len: number,
  v: Vol,
  top: (s: number) => number,
  o: { door?: boolean; garage?: boolean; win?: boolean },
) {
  const ops: Op[] = [];
  let door = s0 + len / 2;
  const mk = (kind: Op["kind"], a: number, b: number, z0: number, z1: number) =>
    ops.push({ kind, s0: a, s1: b, z0, z1, lit: false, rank: 0 });
  if (o.garage) {
    const gw = len * 0.62;
    mk("garage", s0 + (len - gw) / 2, s0 + (len + gw) / 2, v.z0, v.z0 + 2.1);
    return { ops, door };
  }
  const hv = v.h - v.z0;
  const cols = Math.max(1, Math.floor((len - 0.6) / 2.4));
  const cell = len / cols;
  const ww = Math.min(1.15, cell * 0.5);
  const zs = hv >= 4.4 ? [0.9, 3.1] : [Math.max(0.8, hv * 0.35)];
  const doorCol = o.door ? Math.floor(cols / 2) : -1;
  for (let c = 0; c < cols; c++) {
    const mid = s0 + (c + 0.5) * cell;
    zs.forEach((zo, row) => {
      const z0 = v.z0 + zo;
      if (c === doorCol && row === 0) {
        door = mid;
        mk("door", mid - 0.6, mid + 0.6, v.z0, v.z0 + 2.3);
      } else if (o.win !== false) {
        const z1 = z0 + 1.3;
        if (Math.min(top(mid - ww / 2), top(mid + ww / 2)) - 0.4 > z1)
          mk("win", mid - ww / 2, mid + ww / 2, z0, z1);
      }
    });
  }
  return { ops, door };
}

function generate(seed: number): Structure {
  const R = rng(seed);
  const r = (a: number, b: number) => a + R() * (b - a);
  const chance = (p: number) => R() < p;
  const dots: Dot[] = [];
  const put = (
    x: number,
    y: number,
    z: number,
    light: number,
    t: number,
    lit = false,
    g = false,
  ) => {
    if (noise(x, y, z) > light) return;
    const p = iso(x, y, z);
    const j = noise(z, x, y);
    dots.push({
      x: p.x,
      y: p.y,
      a: lit ? 1 : 0.35 + light * 0.65,
      lit,
      t: g ? 0 : Math.max(0, t + (j - 0.5) * 0.05),
      g,
      j,
    });
  };

  // ---- plan the volumes
  const w = r(7, 10.5);
  const d = r(5, 7.2);
  const h = r(4, 5.4);
  const kr = R();
  const kind: Roof =
    kr < 0.5 ? "gable" : kr < 0.7 ? "hip" : kr < 0.85 ? "shed" : "flat";
  const ridgeX = w >= d ? chance(0.8) : chance(0.2);
  const hd = ridgeX ? d / 2 : w / 2;
  const rise =
    kind === "gable"
      ? r(2, Math.min(4.2, hd * 1.1))
      : kind === "hip"
        ? r(1.6, Math.min(3, Math.min(w, d) / 2))
        : kind === "shed"
          ? r(1, 2.2)
          : 0;
  const main: Vol = {
    x0: 0,
    y0: 0,
    x1: w,
    y1: d,
    z0: 0,
    h,
    kind,
    rise,
    ridgeX,
    ov: 0.35,
  };
  const vols: Vol[] = [main];

  let wing: Vol | null = null;
  let wingRight = false;
  let garage = false;
  if (chance(0.55)) {
    garage = chance(0.4);
    wingRight = chance(0.5);
    const ww = r(3, 4.6);
    const wd = r(d * 0.6, d);
    const wk: Roof = (["flat", "shed", "gable"] as const)[Math.floor(R() * 3)];
    const wx = ww >= wd;
    wing = {
      x0: wingRight ? w : -ww,
      x1: wingRight ? w + ww : 0,
      y0: d - wd,
      y1: d,
      z0: 0,
      h: Math.min(h - 1, r(2.8, 3.5)),
      kind: wk,
      rise:
        wk === "gable"
          ? r(1.2, Math.min(2.2, (wx ? wd : ww) / 2))
          : wk === "shed"
            ? r(0.8, 1.4)
            : 0,
      ridgeX: wx,
      ov: 0,
    };
    vols.push(wing);
  }

  let tower: Vol | null = null;
  if (kind !== "shed" && chance(0.25)) {
    const tw = r(2, 2.6);
    const right = chance(0.5);
    const tx = right ? w - tw : 0.3;
    const top = h + rise + r(1, 2);
    tower = {
      x0: tx,
      x1: tx + tw,
      y0: 0.4,
      y1: 0.4 + tw,
      z0: h,
      h: top,
      kind: chance(0.6) ? "hip" : "flat",
      rise: 1.2,
      ridgeX: true,
      ov: 0.2,
    };
  }

  const wallTop = (v: Vol, face: "y" | "x") => (s: number) =>
    v.h + Math.max(0, face === "y" ? rhOf(v, s, v.y1) : rhOf(v, v.x1, s));

  // ---- openings
  const front = planOps(0, w, main, wallTop(main, "y"), { door: true });
  const right = planOps(0, d, main, wallTop(main, "x"), {});
  if (wing && wingRight)
    right.ops = right.ops.filter(
      (o) => !(o.s1 > (wing as Vol).y0 && o.z0 < (wing as Vol).h),
    );
  const wingFront = wing
    ? planOps(
        wing.x0,
        wing.x1 - wing.x0,
        wing,
        wallTop(wing, "y"),
        garage ? { garage: true } : {},
      )
    : null;
  const wingRightOps =
    wing && wingRight && !garage
      ? planOps(wing.y0, wing.y1 - wing.y0, wing, wallTop(wing, "x"), {})
      : null;
  const towerFront = tower
    ? planOps(tower.x0, tower.x1 - tower.x0, tower, wallTop(tower, "y"), {})
    : null;
  const towerRight = tower
    ? planOps(tower.y0, tower.y1 - tower.y0, tower, wallTop(tower, "x"), {})
    : null;

  // sparse yellow: about a third of the windows, at least one
  const wins = [
    front.ops,
    right.ops,
    wingFront?.ops ?? [],
    wingRightOps?.ops ?? [],
    towerFront?.ops ?? [],
    towerRight?.ops ?? [],
  ]
    .flat()
    .filter((o) => o.kind === "win");
  const order = wins
    .map((o) => ({ o, k: R() }))
    .sort((p, q) => p.k - q.k)
    .map((e) => e.o);
  const litN = Math.min(
    wins.length,
    Math.max(1, Math.round(wins.length * 0.3)),
  );
  order.slice(0, litN).forEach((o, i) => {
    o.lit = true;
    o.rank = i;
  });

  // chimney
  let chim: { x: number; y: number; z0: number; z1: number } | null = null;
  if (chance(kind === "flat" ? 0.2 : 0.65)) {
    const cx = w * r(0.2, ridgeX ? 0.75 : 0.55);
    const cy = d * r(0.15, 0.45);
    const z0 = h + Math.max(0, rhOf(main, cx + 0.9, cy + 0.9)) - 0.15;
    const z1 = Math.max(
      z0 + 1.4,
      Math.min(z0 + 3, h + rise + (kind === "shed" ? 0.3 : 0) + r(0.8, 1.3)),
    );
    chim = { x: cx, y: cy, z0, z1 };
  }

  const Z = Math.max(
    ...vols.map((v) => v.h + v.rise + 0.5),
    tower ? tower.h + tower.rise : 0,
    chim?.z1 ?? 0,
  );
  const wallT = (z: number) => 0.1 + 0.38 * (z / Z);
  const litT = (rank: number) => 0.8 + (0.17 * rank) / Math.max(1, litN);
  const roofT = (z: number, v: Vol) =>
    0.5 + 0.22 * clamp01((z - v.h) / (v.rise + 0.5));

  // ---- emit
  const wall = (
    axis: "x" | "y",
    c: number,
    a0: number,
    a1: number,
    v: Vol,
    ops: Op[],
    light: number,
    cut?: (y: number, z: number) => boolean,
  ) => {
    const top = wallTop(v, axis);
    const n = Math.round((a1 - a0) / STEP);
    for (let i = 0; i <= n; i++) {
      const s = a0 + i * STEP;
      const m = Math.floor((top(s) - v.z0) / STEP + 1e-6);
      for (let k = 0; k <= m; k++) {
        const z = v.z0 + k * STEP;
        const x = axis === "y" ? s : c;
        const y = axis === "y" ? c : s;
        if (cut?.(y, z)) continue;
        const op = ops.find(
          (o) => s > o.s0 && s < o.s1 && z >= o.z0 && z <= o.z1,
        );
        const t = wallT(z);
        if (!op) {
          put(x, y, z, light, t);
          continue;
        }
        const ring =
          s - op.s0 < 0.2 ||
          op.s1 - s < 0.2 ||
          z - op.z0 < 0.2 ||
          op.z1 - z < 0.2;
        if (op.kind === "win") {
          if (op.lit) put(x, y, z, 1, litT(op.rank), true);
          else if (ring) put(x, y, z, 0.7, t);
        } else if (op.kind === "door") put(x, y, z, ring ? 0.9 : 0.14, t);
        else put(x, y, z, ring ? 0.8 : 0.2, t);
      }
    }
  };

  const emitRoof = (v: Vol, skip?: (x: number, y: number) => boolean) => {
    const { x0, y0, x1, y1, h: vh, kind: k, rise: rs, ridgeX: rx, ov } = v;
    const at = (x: number, y: number, z: number, l: number) => {
      if (!skip?.(x, y)) put(x, y, z, l, roofT(z, v));
    };
    if (k === "flat") {
      for (let x = x0; x <= x1 + 1e-6; x += STEP)
        for (let y = y0; y <= y1 + 1e-6; y += STEP) at(x, y, vh, 0.5);
      for (let x = x0; x <= x1 + 1e-6; x += STEP) {
        for (let z = vh; z <= vh + 0.5 + 1e-6; z += STEP) at(x, y1, z, 0.5);
        at(x, y0, vh + 0.5, 0.85);
      }
      for (let y = y0; y <= y1 + 1e-6; y += STEP) {
        for (let z = vh; z <= vh + 0.5 + 1e-6; z += STEP) at(x1, y, z, 0.7);
        at(x0, y, vh + 0.5, 0.85);
      }
      return;
    }
    if (k === "gable") {
      const [u0, u1, v0, v1] = rx ? [x0, x1, y0, y1] : [y0, y1, x0, x1];
      const vm = (v0 + v1) / 2;
      const dv = STEP / Math.max(1, rs / ((v1 - v0) / 2));
      for (let u = u0 - ov; u <= u1 + ov + 1e-6; u += STEP)
        for (let c = vm; c <= v1 + ov + 1e-6; c += dv) {
          const x = rx ? u : c;
          const y = rx ? c : u;
          at(x, y, vh + rhOf(v, x, y), rx ? 0.88 : 0.92);
        }
      return;
    }
    for (let x = x0 - ov; x <= x1 + ov + 1e-6; x += STEP)
      for (let y = y0 - ov; y <= y1 + ov + 1e-6; y += STEP) {
        const dF = y1 - y;
        const dR = x1 - x;
        if (k === "hip") {
          if (Math.min(dF, dR) > Math.min(y - y0, x - x0) + 1e-6) continue;
          at(x, y, vh + rhOf(v, x, y), dF < dR ? 0.8 : 0.92);
        } else at(x, y, vh + rhOf(v, x, y), 0.9);
      }
  };

  const slab = (
    xa: number,
    xb: number,
    ya: number,
    yb: number,
    zt: number,
    t: number,
  ) => {
    for (let x = xa; x <= xb + 1e-6; x += STEP) {
      for (let y = ya; y <= yb + 1e-6; y += STEP) put(x, y, zt, 0.9, t);
      for (let z = 0; z <= zt + 1e-6; z += STEP) put(x, yb, z, 0.5, t);
    }
    for (let y = ya; y <= yb + 1e-6; y += STEP)
      for (let z = 0; z <= zt + 1e-6; z += STEP) put(xb, y, z, 0.7, t);
  };

  emitRoof(
    main,
    tower
      ? (x, y) =>
          x >= (tower as Vol).x0 - 0.1 &&
          x <= (tower as Vol).x1 + 0.1 &&
          y >= (tower as Vol).y0 - 0.1 &&
          y <= (tower as Vol).y1 + 0.1
      : undefined,
  );
  wall("y", main.y1, 0, w, main, front.ops, 0.58);
  wall(
    "x",
    main.x1,
    0,
    d,
    main,
    right.ops,
    0.78,
    wing && wingRight
      ? (y, z) => y > (wing as Vol).y0 - 0.01 && z < (wing as Vol).h + 0.01
      : undefined,
  );
  if (wing && wingFront) {
    emitRoof(wing);
    wall("y", wing.y1, wing.x0, wing.x1, wing, wingFront.ops, 0.58);
    if (wingRight)
      wall("x", wing.x1, wing.y0, wing.y1, wing, wingRightOps?.ops ?? [], 0.78);
  }
  if (tower && towerFront && towerRight) {
    emitRoof(tower);
    wall("y", tower.y1, tower.x0, tower.x1, tower, towerFront.ops, 0.58);
    wall("x", tower.x1, tower.y0, tower.y1, tower, towerRight.ops, 0.78);
  }

  if (chim) {
    const { x, y, z0, z1 } = chim;
    const t = 0.74;
    for (let i = 0; i <= 4; i++) {
      for (let z = z0; z <= z1 + 1e-6; z += STEP) {
        put(x + i * STEP, y + 0.9, z, 0.5, t);
        put(x + 0.9, y + i * STEP, z, 0.7, t);
      }
    }
    for (let a = 0; a <= 0.9 + 1e-6; a += STEP)
      for (let b = 0; b <= 0.9 + 1e-6; b += STEP) put(x + a, y + b, z1, 0.9, t);
  }

  // porch (with or without a roof) or plain steps at the door
  const dx = front.door;
  if (chance(0.7)) {
    slab(dx - 1.4, dx + 1.4, d, d + 1.1, 0.3, 0.14);
    slab(dx - 1, dx + 1, d + 1.1, d + 1.7, 0.15, 0.12);
    if (chance(0.5)) {
      for (let z = 0.3; z <= 2.85; z += STEP) {
        put(dx - 1.5, d + 1.2, z, 0.75, 0.58);
        put(dx + 1.5, d + 1.2, z, 0.75, 0.58);
      }
      for (let x = dx - 1.7; x <= dx + 1.7 + 1e-6; x += STEP) {
        for (let y = d; y <= d + 1.3 + 1e-6; y += STEP)
          put(x, y, 3, 0.85, 0.62);
        for (let z = 2.85; z <= 3; z += STEP) put(x, d + 1.3, z, 0.5, 0.62);
      }
    }
  } else slab(dx - 1, dx + 1, d, d + 0.9, 0.2, 0.14);

  // ground: footprint outlines, a sparse plate and a little dust
  const base = vols.filter((v) => v.z0 === 0);
  for (const v of base) {
    for (let x = v.x0 - 0.15; x <= v.x1 + 0.15; x += STEP * 2) {
      put(x, v.y1 + 0.15, 0, 0.95, 0, false, true);
      put(x, v.y0 - 0.15, 0, 0.95, 0, false, true);
    }
    for (let y = v.y0 - 0.15; y <= v.y1 + 0.15; y += STEP * 2) {
      put(v.x1 + 0.15, y, 0, 0.95, 0, false, true);
      put(v.x0 - 0.15, y, 0, 0.95, 0, false, true);
    }
  }
  const gx0 = Math.min(...base.map((v) => v.x0)) - 1.6;
  const gx1 = Math.max(...base.map((v) => v.x1)) + 1.6;
  const gy0 = -1.6;
  const gy1 = d + 2.6;
  for (let x = gx0; x <= gx1; x += 0.4)
    for (let y = gy0; y <= gy1; y += 0.4)
      if (
        !base.some(
          (v) =>
            x > v.x0 - 0.3 &&
            x < v.x1 + 0.3 &&
            y > v.y0 - 0.3 &&
            y < v.y1 + 0.3,
        )
      )
        put(x, y, 0, 0.14, 0, false, true);
  for (let i = 0; i < 14; i++) {
    const p = iso(r(gx0, gx1), r(gy0, gy1), 0);
    dots.push({ x: p.x, y: p.y, a: 0.4, lit: false, t: 0, g: true, j: R() });
  }

  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of dots) {
    x0 = Math.min(x0, p.x);
    x1 = Math.max(x1, p.x);
    y0 = Math.min(y0, p.y);
    y1 = Math.max(y1, p.y);
  }
  return { dots, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } };
}

// match every dot of the old house to a dot of the new one; extras fade
function pairUp(a: Dot[], b: Dot[]) {
  const sort = (l: Dot[]) =>
    [...l].sort(
      (p, q) => Math.round(p.x * 2) - Math.round(q.x * 2) || p.y - q.y,
    );
  const sa = sort(a);
  const sb = sort(b);
  const N = Math.max(sa.length, sb.length);
  const out: { a: Dot; b: Dot; ra: boolean; rb: boolean }[] = [];
  let pi = -1;
  let pj = -1;
  for (let k = 0; k < N; k++) {
    const i = Math.floor((k * sa.length) / N);
    const j = Math.floor((k * sb.length) / N);
    out.push({ a: sa[i], b: sb[j], ra: i !== pi, rb: j !== pj });
    pi = i;
    pj = j;
  }
  return out;
}

const fit = (b: Box, W: number, H: number) => {
  const s = Math.min(W / b.w, H / b.h) * 0.92;
  return {
    s,
    ox: (W - b.w * s) / 2 - b.x * s,
    oy: (H - b.h * s) / 2 - b.y * s,
  };
};

const todaySeed = () => {
  let h = 2166136261;
  for (const c of new Date().toDateString())
    h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h ^ Math.floor(Math.random() * 4294967296)) >>> 0;
};

export function House({ label, seed }: { label: string; seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const style = getComputedStyle(canvas);
    const ink = style.getPropertyValue("--house-ink").trim() || "#fff";
    const lit = style.getPropertyValue("--house-lit").trim() || "#fd0";

    let seedNow = seed ?? todaySeed();
    let counter = 0;
    let cur = generate(seedNow);
    let morph: {
      next: Structure;
      pairs: ReturnType<typeof pairUp>;
      start: number;
    } | null = null;
    let state: "idle" | "building" | "built" = still ? "built" : "idle";
    let visible = still;
    let start = 0;
    let raf = 0;
    let regen = 0;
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

      const fA = fit(cur.box, rect.width, rect.height);
      let sizeScale = fA.s;
      let mm = 0;
      let fB = fA;
      if (morph) {
        mm = clamp01((now - morph.start) / MORPH_MS);
        fB = fit(morph.next.box, rect.width, rect.height);
        sizeScale = lerp(fA.s, fB.s, smooth(mm));
      }
      const sz = Math.max(1, Math.round(sizeScale * 0.13 * dpr));
      const lift = sizeScale * 0.5;
      let color = "";
      const plot = (px: number, py: number, a: number, isLit: boolean) => {
        let yy = py;
        let aa = a;
        if (hover.k > 0.003) {
          const dx = px - hover.x;
          const dy = py - hover.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < HOVER_R * HOVER_R) {
            const f = (1 - Math.sqrt(d2) / HOVER_R) * hover.k;
            aa = Math.min(1, a + f * 0.6);
            if (!still) yy -= f * 2;
          }
        }
        if (aa < 0.02) return;
        const c = isLit ? lit : ink;
        if (c !== color) {
          ctx.fillStyle = c;
          color = c;
        }
        ctx.globalAlpha = aa;
        ctx.fillRect(Math.round(px * dpr), Math.round(yy * dpr), sz, sz);
      };

      if (morph) {
        for (const q of morph.pairs) {
          const e = smooth(clamp01((mm - q.a.j * 0.3) / 0.7));
          plot(
            lerp(fA.ox + q.a.x * fA.s, fB.ox + q.b.x * fB.s, e),
            lerp(fA.oy + q.a.y * fA.s, fB.oy + q.b.y * fB.s, e),
            lerp(q.ra ? q.a.a : 0, q.rb ? q.b.a : 0, e),
            e < 0.5 ? q.a.lit : q.b.lit,
          );
        }
        if (mm >= 1) {
          cur = morph.next;
          morph = null;
          armRegen();
        }
      } else {
        let p = 1.1;
        if (state === "building") {
          const s = clamp01((now - start) / BUILD_MS);
          p = (1 - (1 - s) * (1 - s)) * 1.1;
          if (s >= 1) {
            state = "built";
            armRegen();
          }
        }
        for (const d of cur.dots) {
          let a = d.a;
          let yo = 0;
          if (state === "idle") {
            if (!d.g) continue;
            a *= 0.4;
          } else if (state === "building") {
            if (d.g) a *= 0.4 + 0.6 * clamp01(p / 0.1);
            else {
              const f = clamp01((p - d.t) / 0.07);
              if (f <= 0) continue;
              a *= f;
              yo = (1 - f) * lift;
            }
          }
          plot(fA.ox + d.x * fA.s, fA.oy + d.y * fA.s + yo, a, d.lit);
        }
      }
      ctx.globalAlpha = 1;
    };

    const live = () => visible && !document.hidden;
    const frame = (now: number) => {
      raf = 0;
      hover.k += (hover.t - hover.k) * 0.18;
      if (Math.abs(hover.t - hover.k) < 0.004) hover.k = hover.t;
      render(now);
      if (live() && (state === "building" || morph || hover.k !== hover.t))
        raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && live()) raf = requestAnimationFrame(frame);
    };

    function armRegen() {
      window.clearTimeout(regen);
      if (still || seed !== undefined || !live()) return;
      regen = window.setTimeout(() => {
        if (state !== "built" || morph || !live()) return;
        counter += 1;
        seedNow = hash32(seedNow + counter * 0x9e3779b9);
        const next = generate(seedNow);
        morph = {
          next,
          pairs: pairUp(cur.dots, next.dots),
          start: performance.now(),
        };
        kick();
      }, REGEN_MS);
    }

    const seen = still
      ? null
      : new IntersectionObserver(
          (entries) => {
            const e = entries[entries.length - 1];
            if (!e.isIntersecting || e.intersectionRatio === 0) {
              visible = false;
              window.clearTimeout(regen);
              cancelAnimationFrame(raf);
              raf = 0;
              if (morph) {
                cur = morph.next;
                morph = null;
              }
              state = "idle";
              render(performance.now());
              return;
            }
            visible = true;
            if (state === "idle" && e.intersectionRatio >= 0.35) {
              state = "building";
              start = performance.now();
            } else if (state === "built") armRegen();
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
        window.clearTimeout(regen);
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        if (state === "built") armRegen();
        kick();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    render(performance.now());
    return () => {
      seen?.disconnect();
      resized.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(regen);
      cancelAnimationFrame(raf);
    };
  }, [seed]);

  return (
    <canvas ref={ref} className="hs-canvas" role="img" aria-label={label} />
  );
}
