// Procedural isometric dot buildings, one family per landscape (barn, works,
// habitat, cabin, beach house, adobe). Every type is a short recipe over the
// same primitives (box, roof from a profile, cylinder, dome, rail, ...) drawn
// in one iso projection with one light. Points are stable per position, so
// dots never shimmer. Faces keep a share of their points by light (a dither
// texture); silhouettes, roof lines and frames are solid lines so the shape
// reads crisp at the landscape's cell size. Hidden points are culled by depth.

import type { LandscapeName } from "./scene/landscapes";

export type Dot = {
  x: number;
  y: number;
  a: number;
  lit: boolean;
  t: number; // build time, 0..1
  g: boolean; // ground (footprint, plate, dust): faintly visible before the build
  j: number; // stable jitter 0..1
  l: number; // light of a face dot: its share of the dither
  e: boolean; // solid (edge, frame, lit window): never dithered
  s: boolean; // smoke: drifts upward and fades, on a loop
};
export type Box = { x: number; y: number; w: number; h: number };
export type Structure = { dots: Dot[]; box: Box };

/** a roof as a polyline of (distance across the span, height above the walls) */
type Prof = [number, number][];
type Op = {
  kind: "win" | "door" | "garage";
  s0: number;
  s1: number;
  z0: number;
  z1: number;
  arch: boolean;
  lit: boolean;
  rank: number;
};
type Vol = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  z0: number;
  /** wall top */
  h: number;
  prof: Prof | null;
  /** the ridge runs along x (the span is across y) */
  ridgeX: boolean;
  ov: number;
  /** parapet above a flat roof */
  par: number;
  /** rounded wall ends */
  rd: number;
};
type Cand = {
  x: number;
  y: number;
  depth: number;
  z: number;
  a: number;
  lit: boolean;
  g: boolean;
  j: number;
  l: number;
  e: boolean;
  s: boolean;
  keep: boolean;
  w?: Op;
};
type PutOpts = {
  force?: boolean;
  lit?: boolean;
  g?: boolean;
  w?: Op;
  a?: number;
  s?: boolean;
};

const STEP = 0.2;
const TAU = Math.PI * 2;
const A0 = -Math.PI / 4; // the visible half of a round thing faces +x +y
const A1 = Math.PI * 0.75;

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

// ---- roof profiles, across a span s
const gable = (s: number, rise: number): Prof => [
  [0, 0],
  [s / 2, rise],
  [s, 0],
];
const gambrel = (s: number, rise: number): Prof => [
  [0, 0],
  [s * 0.17, rise * 0.64],
  [s / 2, rise],
  [s * 0.83, rise * 0.64],
  [s, 0],
];
const saw = (s: number, n: number, rise: number): Prof => {
  const p: Prof = [[0, 0]];
  for (let i = 1; i <= n; i++) {
    p.push([(s * i) / n, rise], [(s * i) / n, 0]);
  }
  return p;
};
const grow = (P: Prof, ov: number): Prof => {
  if (!ov) return P;
  const a = P[0];
  const b = P[1];
  const y = P[P.length - 1];
  const x = P[P.length - 2];
  const s0 = b[0] === a[0] ? 0 : (b[1] - a[1]) / (b[0] - a[0]);
  const s1 = y[0] === x[0] ? 0 : (y[1] - x[1]) / (y[0] - x[0]);
  return [[a[0] - ov, a[1] - s0 * ov], ...P, [y[0] + ov, y[1] + s1 * ov]];
};
const interp = (P: Prof, c: number) => {
  if (c <= P[0][0]) return P[0][1];
  for (let i = 0; i < P.length - 1; i++) {
    const [c0, h0] = P[i];
    const [c1, h1] = P[i + 1];
    if (c <= c1)
      return c1 === c0 ? h1 : h0 + ((h1 - h0) * (c - c0)) / (c1 - c0);
  }
  return P[P.length - 1][1];
};

function makeKit(seed: number) {
  const R = rng(seed);
  const r = (a: number, b: number) => a + R() * (b - a);
  const chance = (p: number) => R() < p;
  const pick = <T>(a: readonly T[]) => a[Math.floor(R() * a.length)];
  const cands: Cand[] = [];
  const wins: Op[] = [];
  const foots: { x0: number; y0: number; x1: number; y1: number }[] = [];
  const outlines: { x0: number; y0: number; x1: number; y1: number }[] = [];
  const bb = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const extend = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    base = true,
  ) => {
    bb.x0 = Math.min(bb.x0, x0);
    bb.y0 = Math.min(bb.y0, y0);
    bb.x1 = Math.max(bb.x1, x1);
    bb.y1 = Math.max(bb.y1, y1);
    if (base) foots.push({ x0, y0, x1, y1 });
  };

  const put = (
    x: number,
    y: number,
    z: number,
    light: number,
    o: PutOpts = {},
  ) => {
    const p = iso(x, y, z);
    cands.push({
      x: p.x,
      y: p.y,
      depth: x + y + z,
      z,
      a:
        o.lit || o.w
          ? 1
          : (o.a ?? (o.force ? 0.6 + light * 0.4 : 0.75 + light * 0.25)),
      lit: !!o.lit,
      g: !!o.g,
      j: noise(z, x, y),
      l: light,
      e: !!(o.force || o.lit || o.w),
      s: !!o.s,
      keep: true,
      w: o.w,
    });
  };
  const line = (
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    l = 0.9,
  ) => {
    const n = Math.max(
      1,
      Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 0.1),
    );
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, l, {
        force: true,
      });
    }
  };
  const arc = (
    cx: number,
    cy: number,
    z: number,
    rr: number,
    a0: number,
    a1: number,
    l = 0.9,
  ) => {
    const da = 0.1 / Math.max(rr, 0.2);
    for (let a = a0; a <= a1 + 1e-6; a += da)
      put(cx + rr * Math.cos(a), cy + rr * Math.sin(a), z, l, { force: true });
  };
  /** a post a little thicker than a line */
  const post = (x: number, y: number, z0: number, z1: number, l = 0.8) => {
    line(x, y, z0, x, y, z1, l);
    line(x + 0.2, y, z0, x + 0.2, y, z1, l);
  };

  // ---- volumes and their openings
  const vol = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    h: number,
    o: Partial<Vol> = {},
  ): Vol => ({
    x0,
    y0,
    x1,
    y1,
    z0: 0,
    h,
    prof: null,
    ridgeX: true,
    ov: 0.3,
    par: 0.5,
    rd: 0,
    ...o,
  });
  const rh = (v: Vol, x: number, y: number) =>
    v.prof ? interp(v.prof, v.ridgeX ? y - v.y0 : x - v.x0) : 0;
  const topFn =
    (v: Vol, axis: "x" | "y", a0: number, a1: number) => (s: number) => {
      let t =
        v.h +
        (v.prof ? (axis === "y" ? rh(v, s, v.y1) : rh(v, v.x1, s)) : v.par);
      const d = Math.min(s - a0, a1 - s);
      if (v.rd && d < v.rd)
        t -= v.rd - Math.sqrt(v.rd * v.rd - (v.rd - d) ** 2);
      return t;
    };
  const op = (
    kind: Op["kind"],
    s0: number,
    s1: number,
    z0: number,
    z1: number,
    arch = false,
  ): Op => ({ kind, s0, s1, z0, z1, arch, lit: false, rank: 0 });
  const inOp = (o: Op, s: number, z: number, inset = 0) => {
    const a = o.s0 + inset;
    const b = o.s1 - inset;
    const lo = o.z0 + inset;
    const hi = o.z1 - inset;
    if (s <= a || s >= b || z < lo || z > hi) return false;
    if (!o.arch) return true;
    const rr = (b - a) / 2;
    const zc = hi - rr;
    return z <= zc || (s - (a + b) / 2) ** 2 + (z - zc) ** 2 <= rr * rr;
  };
  /** a regular row of windows (and a door) along a wall of length len */
  const plan = (
    s0: number,
    len: number,
    v: Vol,
    top: (s: number) => number,
    o: {
      door?: boolean;
      arch?: boolean;
      cols?: number;
      zs?: number[];
      ww?: number;
      wh?: number;
      dw?: number;
    } = {},
  ) => {
    const ops: Op[] = [];
    let door = s0 + len / 2;
    const hv = v.h - v.z0;
    const cols = o.cols ?? Math.max(1, Math.floor((len - 0.6) / 2.4));
    const cell = len / cols;
    const ww = o.ww ?? Math.min(1.15, cell * 0.5);
    const wh = o.wh ?? 1.3;
    const zs = o.zs ?? (hv >= 4.4 ? [0.9, 3.1] : [Math.max(0.8, hv * 0.35)]);
    const doorCol = o.door ? Math.floor(cols / 2) : -1;
    const dw = o.dw ?? 1.2;
    for (let c = 0; c < cols; c++) {
      const mid = s0 + (c + 0.5) * cell;
      zs.forEach((zo, row) => {
        const z0 = v.z0 + zo;
        if (c === doorCol && row === 0) {
          door = mid;
          ops.push(
            op("door", mid - dw / 2, mid + dw / 2, v.z0, v.z0 + 2.3, o.arch),
          );
        } else {
          const z1 = z0 + wh;
          if (Math.min(top(mid - ww / 2), top(mid + ww / 2)) - 0.4 > z1)
            ops.push(op("win", mid - ww / 2, mid + ww / 2, z0, z1));
        }
      });
    }
    return { ops, door };
  };
  /** windows for the front (y) and right (x) walls of a volume */
  const planFront = (v: Vol, o: Parameters<typeof plan>[4] = {}) =>
    plan(v.x0, v.x1 - v.x0, v, topFn(v, "y", v.x0, v.x1), o);
  const planRight = (v: Vol, o: Parameters<typeof plan>[4] = {}) =>
    plan(v.y0, v.y1 - v.y0, v, topFn(v, "x", v.y0, v.y1), o);

  const wall = (
    axis: "x" | "y",
    c: number,
    a0: number,
    a1: number,
    v: Vol,
    ops: Op[],
    light: number,
  ) => {
    const top = topFn(v, axis, a0, a1);
    const xy = (s: number, z: number) =>
      axis === "y" ? ([s, c, z] as const) : ([c, s, z] as const);
    const n = Math.round((a1 - a0) / STEP);
    for (let i = 0; i <= n; i++) {
      const s = a0 + i * STEP;
      const m = Math.floor((top(s) - v.z0) / STEP + 1e-6);
      for (let k = 0; k <= m; k++) {
        const z = v.z0 + k * STEP;
        const [x, y] = xy(s, z);
        const o = ops.find((q) => inOp(q, s, z));
        if (!o) {
          put(x, y, z, light);
          continue;
        }
        const ring = !inOp(o, s, z, 0.2);
        if (o.kind === "win") {
          if (ring) put(x, y, z, 0.7, { force: true });
          else put(x, y, z, 1, { w: o });
        } else if (o.kind === "door")
          put(x, y, z, ring ? 0.9 : 0.14, { force: ring });
        else put(x, y, z, ring ? 0.8 : 0.2, { force: ring });
      }
    }
    // solid silhouette: the top line, the two corners and the foot
    for (let s = a0; s <= a1 + 1e-6; s += 0.1) {
      const [x, y, z] = xy(s, top(s));
      put(x, y, z, 0.95, { force: true });
    }
    for (const s of [a0, a1]) {
      const [x, y] = xy(s, 0);
      line(x, y, v.z0, x, y, top(s), 0.95);
    }
    const [xa, ya] = xy(a0, 0);
    const [xb, yb] = xy(a1, 0);
    line(xa, ya, v.z0, xb, yb, v.z0, 0.9);
  };

  const flatRoof = (v: Vol) => {
    const { x0, y0, x1, y1, h, par } = v;
    for (let x = x0; x <= x1 + 1e-6; x += STEP)
      for (let y = y0; y <= y1 + 1e-6; y += STEP) put(x, y, h, par ? 0.5 : 0.9);
    line(x0, y0, h + par, x1, y0, h + par);
    line(x0, y0, h + par, x0, y1, h + par);
  };

  const roof = (v: Vol) => {
    const P = v.prof;
    if (!P) return flatRoof(v);
    const [u0, u1] = v.ridgeX ? [v.x0, v.x1] : [v.y0, v.y1];
    const c0 = v.ridgeX ? v.y0 : v.x0;
    const G = grow(P, v.ov);
    const pt = (u: number, c: number) =>
      v.ridgeX ? ([u, c0 + c] as const) : ([c0 + c, u] as const);
    const vis = (i: number) =>
      G[i + 1][1] - G[i][1] < G[i + 1][0] - G[i][0] - 1e-6;
    for (let i = 0; i < G.length - 1; i++) {
      if (!vis(i)) continue;
      const [ca, ha] = G[i];
      const [cb, hb] = G[i + 1];
      const dc = cb - ca;
      const dh = hb - ha;
      const l = dc === 0 ? 0.42 : dh < 0 ? (v.ridgeX ? 0.88 : 0.92) : 0.6;
      const n = Math.ceil(Math.hypot(dc, dh) / (STEP * 0.8));
      for (let j = 0; j <= n; j++) {
        const c = ca + (dc * j) / n;
        const hh = v.h + ha + (dh * j) / n;
        for (let u = u0 - v.ov; u <= u1 + v.ov + 1e-6; u += STEP) {
          const [x, y] = pt(u, c);
          put(x, y, hh, l);
        }
      }
    }
    // crisp ridge, eave and fold lines along the span, and the two rakes
    G.forEach(([c, hh], i) => {
      if (!((i > 0 && vis(i - 1)) || (i < G.length - 1 && vis(i)))) return;
      const [xa, ya] = pt(u0 - v.ov, c);
      const [xb, yb] = pt(u1 + v.ov, c);
      line(xa, ya, v.h + hh, xb, yb, v.h + hh);
    });
    for (const u of [u0 - v.ov, u1 + v.ov])
      for (let i = 0; i < G.length - 1; i++) {
        if (!vis(i)) continue;
        const [xa, ya] = pt(u, G[i][0]);
        const [xb, yb] = pt(u, G[i + 1][0]);
        line(xa, ya, v.h + G[i][1], xb, yb, v.h + G[i + 1][1]);
      }
  };

  /** walls and roof; the first op list is the front, the second the right side */
  const block = (
    v: Vol,
    front: Op[] = [],
    right: Op[] = [],
    lf = 0.58,
    lr = 0.78,
  ) => {
    extend(v.x0 - v.ov, v.y0 - v.ov, v.x1 + v.ov, v.y1 + v.ov, v.z0 === 0);
    if (v.z0 === 0 && (v.x1 - v.x0) * (v.y1 - v.y0) >= 5)
      outlines.push({ x0: v.x0, y0: v.y0, x1: v.x1, y1: v.y1 });
    for (const o of [...front, ...right]) if (o.kind === "win") wins.push(o);
    roof(v);
    wall("y", v.y1, v.x0, v.x1, v, front, lf);
    wall("x", v.x1, v.y0, v.y1, v, right, lr);
  };
  /** a plain slab or crate */
  const crate = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    z0: number,
    z1: number,
  ) => block(vol(x0, y0, x1, y1, z1, { z0, par: 0, ov: 0 }));

  // ---- round things
  const cyl = (
    cx: number,
    cy: number,
    r0: number,
    r1: number,
    z0: number,
    z1: number,
    o: {
      l?: number;
      band?: number;
      hoop?: number;
      flat?: boolean;
      lit?: boolean;
    } = {},
  ) => {
    extend(cx - r0, cy - r0, cx + r0, cy + r0, z0 === 0);
    const rAt = (z: number) => r0 + (r1 - r0) * ((z - z0) / (z1 - z0));
    for (let z = z0; z <= z1 + 1e-6; z += STEP) {
      const rr = rAt(z);
      if (rr < 0.05) continue;
      const stripe = o.band && Math.floor((z - z0) / o.band) % 2 ? 0.4 : 1;
      for (let a = A0; a <= A1 + 1e-6; a += STEP / rr)
        put(
          cx + rr * Math.cos(a),
          cy + rr * Math.sin(a),
          z,
          ((o.l ?? 0.58) + 0.22 * Math.cos(a)) * stripe,
          { lit: o.lit },
        );
    }
    if (o.flat)
      for (let gx = -r1; gx <= r1 + 1e-6; gx += STEP)
        for (let gy = -r1; gy <= r1 + 1e-6; gy += STEP)
          if (gx * gx + gy * gy <= r1 * r1) put(cx + gx, cy + gy, z1, 0.9);
    for (const a of [A0, A1])
      line(
        cx + r0 * Math.cos(a),
        cy + r0 * Math.sin(a),
        z0,
        cx + r1 * Math.cos(a),
        cy + r1 * Math.sin(a),
        z1,
      );
    arc(cx, cy, z0, r0, A0, A1);
    if (o.flat) arc(cx, cy, z1, r1, 0, TAU);
    if (o.hoop)
      for (let z = z0 + o.hoop; z < z1 - 0.1; z += o.hoop)
        arc(cx, cy, z, rAt(z) + 0.02, A0, A1, 0.6);
  };
  const dome = (
    cx: number,
    cy: number,
    cz: number,
    rr: number,
    seams = false,
  ) => {
    extend(cx - rr, cy - rr, cx + rr, cy + rr, cz === 0);
    const L = [0.55, 0.35, 0.75];
    const dp = (STEP * 0.8) / rr;
    for (let p = 0; p <= Math.PI / 2 + 1e-6; p += dp) {
      const sp = Math.sin(p);
      const dt = sp < 0.02 ? TAU : (STEP * 0.8) / (rr * sp);
      for (let t = 0; t < TAU; t += dt) {
        const nx = sp * Math.cos(t);
        const ny = sp * Math.sin(t);
        const nz = Math.cos(p);
        if (nx + ny + nz <= 0) continue;
        const lit = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
        put(cx + rr * nx, cy + rr * ny, cz + rr * nz, 0.22 + 0.7 * lit);
      }
    }
    // silhouette: the great circle across the view, and the front of the foot
    for (let t = 0; t < TAU; t += 0.1 / rr) {
      const c = Math.cos(t) / Math.SQRT2;
      const s = Math.sin(t) / Math.sqrt(6);
      const nz = -2 * s;
      if (nz >= 0)
        put(cx + rr * (c + s), cy + rr * (-c + s), cz + rr * nz, 0.9, {
          force: true,
        });
    }
    arc(cx, cy, cz, rr, A0, A1);
    if (seams) {
      for (const p of [Math.PI / 6, Math.PI / 3])
        for (let t = 0; t < TAU; t += 0.1 / (rr * Math.sin(p))) {
          const nx = Math.sin(p) * Math.cos(t);
          const ny = Math.sin(p) * Math.sin(t);
          const nz = Math.cos(p);
          if (nx + ny + nz > 0)
            put(cx + rr * nx, cy + rr * ny, cz + rr * nz, 0.5, { force: true });
        }
      for (let t = 0; t < TAU; t += Math.PI / 4)
        for (let p = 0; p <= Math.PI / 2; p += 0.1 / rr) {
          const nx = Math.sin(p) * Math.cos(t);
          const ny = Math.sin(p) * Math.sin(t);
          const nz = Math.cos(p);
          if (nx + ny + nz > 0)
            put(cx + rr * nx, cy + rr * ny, cz + rr * nz, 0.5, { force: true });
        }
    }
  };
  /** a round window on a dome, a window like the others for lighting */
  const porthole = (
    cx: number,
    cy: number,
    cz: number,
    rr: number,
    t: number,
    p: number,
  ) => {
    const nx = Math.sin(p) * Math.cos(t);
    const ny = Math.sin(p) * Math.sin(t);
    const nz = Math.cos(p);
    const e2 = [
      Math.cos(p) * Math.cos(t),
      Math.cos(p) * Math.sin(t),
      -Math.sin(p),
    ];
    const o = op("win", 0, 0, 0, 0);
    wins.push(o);
    for (let u = -2; u <= 2; u++)
      for (let w = -2; w <= 2; w++) {
        const x = cx + rr * nx + u * 0.2 * -Math.sin(t) + w * 0.2 * e2[0];
        const y = cy + rr * ny + u * 0.2 * Math.cos(t) + w * 0.2 * e2[1];
        const z = cz + rr * nz + w * 0.2 * e2[2];
        if (Math.abs(u) === 2 || Math.abs(w) === 2)
          put(x, y, z, 0.8, { force: true });
        else put(x, y, z, 1, { w: o });
      }
  };

  // ---- small things
  const rail = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    z: number,
    h = 0.9,
  ) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 1));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const y = y0 + ((y1 - y0) * i) / n;
      line(x, y, z, x, y, z + h, 0.8);
    }
    line(x0, y0, z + h, x1, y1, z + h, 0.9);
    line(x0, y0, z + h * 0.5, x1, y1, z + h * 0.5, 0.55);
  };
  const fenceX = (x0: number, x1: number, y: number, h = 1.1) =>
    rail(x0, y, x1, y, 0, h);
  const fenceY = (x: number, y0: number, y1: number, h = 1.1) =>
    rail(x, y0, x, y1, 0, h);
  const smoke = (x: number, y: number, z: number, n = 6) => {
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      const spread = 0.2 + k * 0.9;
      for (let q = 0; q < 2 + Math.floor(k * 3); q++) {
        const d = (R() - 0.5) * spread;
        put(
          x + i * 0.22 + d,
          y - i * 0.22 - d,
          z + i * 0.5 + (R() - 0.5) * spread,
          1,
          {
            force: true,
            a: 0.9 * (1 - k * 0.6),
            s: true,
          },
        );
      }
    }
  };
  /** a lit lamp, the one small light: a few yellow dots facing the front */
  const lamp = (x: number, y: number, z: number) => {
    for (let u = 0; u < 3; u++)
      for (let w = 0; w < 3; w++)
        put(x + u * 0.2, y, z + w * 0.2, 1, { lit: true });
  };
  const tree = (x: number, y: number, hh: number) => {
    line(x, y, 0, x, y, 0.8, 0.7);
    for (let i = 0; i < 3; i++)
      cyl(
        x,
        y,
        1.6 - 0.28 * i,
        0.12,
        0.6 + i * hh * 0.27,
        0.6 + (i + 1.5) * hh * 0.27,
        { l: 0.5 },
      );
    extend(x - 1.2, y - 1.2, x + 1.2, y + 1.2);
  };
  const dish = (x: number, y: number, z: number, rr: number) => {
    const n = [0.55, 0.3, 0.78];
    const m = Math.hypot(n[0], n[1], n[2]);
    const nx = n[0] / m;
    const ny = n[1] / m;
    const nz = n[2] / m;
    const q = Math.hypot(ny, nx);
    const ax = -ny / q;
    const ay = nx / q;
    const bx = -ay * nz;
    const by = ax * nz;
    const bz = ay * nx - ax * ny;
    for (let rho = 0; rho <= rr; rho += STEP)
      for (let t = 0; t < TAU; t += STEP / Math.max(rho, 0.2)) {
        const c = Math.cos(t) * rho;
        const s = Math.sin(t) * rho;
        put(x + c * ax + s * bx, y + c * ay + s * by, z + s * bz, 0.55);
      }
    for (let t = 0; t < TAU; t += 0.1 / rr) {
      const c = Math.cos(t) * rr;
      const s = Math.sin(t) * rr;
      put(x + c * ax + s * bx, y + c * ay + s * by, z + s * bz, 0.9, {
        force: true,
      });
    }
    line(x, y, z, x + nx * rr * 0.9, y + ny * rr * 0.9, z + nz * rr * 0.9, 0.8);
  };
  const panel = (
    x: number,
    y: number,
    z: number,
    len: number,
    wid: number,
    tilt: number,
  ) => {
    extend(x, y, x + len, y + wid);
    for (let u = 0; u <= len + 1e-6; u += STEP)
      for (let v = 0; v <= wid + 1e-6; v += STEP)
        put(x + u, y + v, z + (wid - v) * tilt, 0.6);
    const c = (u: number, v: number) =>
      [x + u, y + v, z + (wid - v) * tilt] as const;
    for (const [a, b] of [
      [c(0, 0), c(len, 0)],
      [c(0, wid), c(len, wid)],
      [c(0, 0), c(0, wid)],
      [c(len, 0), c(len, wid)],
    ])
      line(a[0], a[1], a[2], b[0], b[1], b[2]);
    line(x + len * 0.3, y + wid, 0, x + len * 0.3, y + wid, z);
    line(x + len * 0.7, y + wid, 0, x + len * 0.7, y + wid, z);
  };

  const finish = (): Structure => {
    // sparse yellow: about a third of the windows, at least one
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

    // ground: footprint outlines, a sparse plate and a little dust
    const g = { force: true, g: true };
    for (const v of outlines) {
      for (let x = v.x0 - 0.15; x <= v.x1 + 0.15; x += STEP * 2) {
        put(x, v.y1 + 0.15, 0, 0.95, g);
        put(x, v.y0 - 0.15, 0, 0.95, g);
      }
      for (let y = v.y0 - 0.15; y <= v.y1 + 0.15; y += STEP * 2) {
        put(v.x1 + 0.15, y, 0, 0.95, g);
        put(v.x0 - 0.15, y, 0, 0.95, g);
      }
    }
    const gx0 = bb.x0 - 0.6;
    const gx1 = bb.x1 + 0.6;
    const gy0 = bb.y0 - 0.6;
    const gy1 = bb.y1 + 0.4;
    for (let x = gx0; x <= gx1; x += 0.4)
      for (let y = gy0; y <= gy1; y += 0.4)
        if (
          !foots.some(
            (v) =>
              x > v.x0 - 0.3 &&
              x < v.x1 + 0.3 &&
              y > v.y0 - 0.3 &&
              y < v.y1 + 0.3,
          )
        )
          put(x, y, 0, 0.1, { g: true });
    for (let i = 0; i < 8; i++)
      put(gx0 + R() * (gx1 - gx0), gy0 + R() * (gy1 - gy0), 0, 0, {
        force: true,
        g: true,
        a: 0.4,
      });

    // hide what stands behind something nearer
    const key = (c: Cand) =>
      (Math.round(c.x / 0.2) + 5000) * 10000 + Math.round(c.y / 0.2) + 5000;
    const front = new Map<number, number>();
    for (const c of cands)
      front.set(key(c), Math.max(front.get(key(c)) ?? -Infinity, c.depth));
    const seen = cands.filter(
      (c) =>
        c.keep &&
        (!c.w || c.w.lit) &&
        c.depth >= (front.get(key(c)) as number) - 0.7,
    );
    let zTop = 1;
    for (const c of seen) if (!c.g) zTop = Math.max(zTop, c.z);
    const dots: Dot[] = seen.map((c) => {
      const lit = c.lit || !!c.w;
      const t = c.g
        ? 0
        : c.w
          ? 0.8 + (0.17 * c.w.rank) / Math.max(1, litN)
          : c.lit
            ? 0.9
            : Math.max(0, 0.08 + 0.66 * (c.z / zTop) + (c.j - 0.5) * 0.05);
      return {
        x: c.x,
        y: c.y,
        a: c.a,
        lit,
        t,
        g: c.g,
        j: c.j,
        l: c.l,
        e: c.e || lit,
        s: c.s,
      };
    });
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
  };

  return {
    r,
    chance,
    pick,
    put,
    line,
    arc,
    post,
    vol,
    op,
    plan,
    planFront,
    planRight,
    rh,
    topFn,
    block,
    crate,
    cyl,
    dome,
    porthole,
    rail,
    fenceX,
    fenceY,
    smoke,
    lamp,
    tree,
    dish,
    panel,
    extend,
    finish,
  };
}
type Kit = ReturnType<typeof makeKit>;

// A barn: gambrel roof, big braced door, a hayloft window, usually a silo,
// a cupola on the ridge, a bit of fence and a bale.
const farm = (k: Kit) => {
  const { r, chance, pick } = k;
  const w = r(8.5, 11);
  const d = r(6.4, 7.8);
  const h = r(3.7, 4.4);
  const rise = r(2.3, 2.9);
  const v = k.vol(0, 0, w, d, h, { prof: gambrel(d, rise), ov: 0.4 });
  const dw = r(2.8, 3.6);
  const dx = pick([0.35, 0.5, 0.65]) * w;
  const front = [k.op("garage", dx - dw / 2, dx + dw / 2, 0, 3.1)];
  for (const c of [dx - dw / 2 - 1.3, dx + dw / 2 + 1.3])
    if (c > 0.9 && c < w - 0.9)
      front.push(k.op("win", c - 0.5, c + 0.5, 1.2, 2.3));
  const right = [
    k.op("win", d / 2 - 0.65, d / 2 + 0.65, h + 0.4, h + 1.6),
    k.op("win", d * 0.2 - 0.5, d * 0.2 + 0.5, 1.2, 2.3),
    k.op("win", d * 0.8 - 0.5, d * 0.8 + 0.5, 1.2, 2.3),
  ];
  k.block(v, front, right);
  const a = front[0];
  k.line(a.s0, d, 0, a.s1, d, 3.1, 0.8);
  k.line(a.s0, d, 3.1, a.s1, d, 0, 0.8);
  k.line((a.s0 + a.s1) / 2, d, 0, (a.s0 + a.s1) / 2, d, 3.1, 0.8);
  // cupola with a vane
  const cx = w * r(0.3, 0.7);
  k.block(
    k.vol(cx - 0.5, d / 2 - 0.5, cx + 0.5, d / 2 + 0.5, h + rise + 0.7, {
      z0: h + rise - 0.1,
      prof: gable(1, 0.5),
      ov: 0.15,
    }),
  );
  k.line(cx, d / 2, h + rise + 1.2, cx, d / 2, h + rise + 2);
  k.line(cx - 0.4, d / 2, h + rise + 1.7, cx + 0.4, d / 2, h + rise + 1.7, 0.8);
  if (chance(0.8)) {
    const rr = r(1, 1.3);
    const left = chance(0.5);
    const sx = left ? -1.4 - rr : w + 1.4 + rr;
    const sy = d * r(0.35, 0.6);
    const sh = h + rise + r(1.2, 2.6);
    k.cyl(sx, sy, rr, rr, 0, sh, { hoop: 1, l: 0.62 });
    k.dome(sx, sy, sh, rr);
  }
  if (chance(0.7)) k.fenceX(-1, w * 0.45, d + 1.6);
  if (chance(0.6)) k.crate(w - 2.4, d + 0.8, w - 1.4, d + 1.8, 0, 0.7);
};

// A works: sawtooth roof with glazed faces, a loading door with a canopy and
// a lamp, tall stacks with smoke, pipes, maybe a tank or a low annex.
const industry = (k: Kit) => {
  const { r, chance } = k;
  const w = r(10, 12.5);
  const d = r(5.8, 7);
  const h = r(3.4, 4.2);
  const n = Math.round(w / 3.4);
  const v = k.vol(0, 0, w, d, h, {
    prof: saw(w, n, r(1.3, 1.9)),
    ridgeX: false,
    ov: 0,
  });
  const dw = r(3.2, 3.8);
  const gc = r(0.3, 0.7) * w;
  const g = k.op("garage", gc - dw / 2, gc + dw / 2, 0, 2.9);
  const wins = k
    .plan(0, w, v, k.topFn(v, "y", 0, w), {
      cols: Math.round(w / 2.6),
      zs: [h - 1.9],
      wh: 1,
    })
    .ops.filter((o) => o.s1 < g.s0 - 0.3 || o.s0 > g.s1 + 0.3);
  const right = k.plan(0, d, v, k.topFn(v, "x", 0, d), {
    cols: 2,
    zs: [1.2],
    wh: 1.2,
  }).ops;
  k.block(v, [g, ...wins], right);
  for (let i = 1; i < 4; i++)
    k.line(g.s0, d, (2.9 * i) / 4, g.s1, d, (2.9 * i) / 4, 0.5);
  k.block(
    k.vol(g.s0 - 0.4, d, g.s1 + 0.4, d + 1.3, 3.15, { z0: 3, par: 0, ov: 0 }),
  );
  k.lamp(gc - 0.2, d + 0.05, 3.4);
  // pipes down the side
  k.line(w + 0.2, 1, 2.3, w + 0.2, d - 1, 2.3, 0.6);
  k.line(w + 0.2, d - 1, 2.3, w + 0.2, d - 1, h + 0.4, 0.6);
  // stacks
  const sx = r(1.2, w * 0.3);
  const top = h + 1.9 + r(3.2, 5);
  k.cyl(sx, 1.4, 0.65, 0.45, 0, top, { hoop: 1.1, flat: true, l: 0.58 });
  k.smoke(sx - 0.2, 1.2, top + 0.3, 5);
  if (chance(0.6)) {
    const t2 = h + 1.9 + r(1.2, 2.4);
    k.cyl(sx + 1.8, 0.8, 0.45, 0.35, 0, t2, { hoop: 1, flat: true, l: 0.58 });
  }
  if (chance(0.5)) {
    // low annex on the left
    const a = k.vol(-3.4, d - 3.6, 0, d, 2.4, { rd: 0 });
    k.block(a, [k.op("door", -2.2, -1.2, 0, 2.1)], [], 0.58, 0.78);
  }
  if (chance(0.5))
    k.cyl(w + 2.3, d * r(0.3, 0.6), 1.1, 1.1, 0, 2.4, {
      hoop: 0.8,
      flat: true,
    });
  if (chance(0.7))
    k.crate(gc + dw / 2 + 1, d + 0.9, gc + dw / 2 + 2, d + 1.9, 0, 0.9);
};

// A habitat: a ribbed dome on a pad, an airlock, a side module, a mast with a
// dish and a small light at its tip, sometimes a solar array.
const cosmos = (k: Kit) => {
  const { r, chance } = k;
  const rr = r(3.5, 4.3);
  const pad = rr + 1;
  k.cyl(0, 0, pad, pad, 0, 0.3, { l: 0.5, flat: true });
  k.dome(0, 0, 0.3, rr, true);
  const phi = r(0.9, 1.15);
  k.porthole(0, 0, 0.3, rr, Math.PI * 0.25 + r(-0.35, 0.1), phi);
  if (chance(0.6))
    k.porthole(0, 0, 0.3, rr, Math.PI * 0.25 + r(0.45, 0.75), phi + 0.1);
  // airlock at the front
  const aw = r(1.8, 2.4);
  const ay = rr * 0.85;
  const lock = k.vol(-aw / 2, ay, aw / 2, ay + r(1.6, 2.2), 2.1, {
    rd: 0.5,
    par: 0.15,
    z0: 0.3,
  });
  k.block(lock, [k.op("door", -0.55, 0.55, 0.3, 1.9, true)], [], 0.58, 0.78);
  k.lamp(-0.2, ay + 2.3, 2.3);
  // a side module on the pad, with the mast and dish
  const s = chance(0.5) ? 1 : -1;
  const mx = s > 0 ? rr + 1.8 : -rr - 3.8;
  const mod = k.vol(mx, -1.2, mx + 2, 1.4, 2.6, { rd: 0.5, par: 0.2, z0: 0.3 });
  const mo = k.planFront(mod, { cols: 1, zs: [0.8], wh: 1 });
  k.block(mod, mo.ops, []);
  const bx = mx + 1;
  k.line(bx, 0.1, 2.9, bx, 0.1, 4.4);
  k.dish(bx, 0.1, 4.8, r(1, 1.3));
  // antenna on the crown, its light at the tip
  k.line(0, 0, 0.3 + rr, 0, 0, 0.3 + rr + 1.8, 0.8);
  k.lamp(-0.1, 0, 0.3 + rr + 1.9);
  if (chance(0.6)) {
    const px = s > 0 ? -rr - 3.4 : rr + 1.2;
    k.panel(px, -3.2, 0.9, 2.2, 1.4, 0.5);
    k.panel(px, -1.4, 0.9, 2.2, 1.4, 0.5);
  }
};

// A cabin: an A-frame with a glazed front, or a chalet with a steep roof, a
// stone chimney with smoke, a deck and pines.
const mountains = (k: Kit) => {
  const { r, chance } = k;
  if (chance(0.55)) {
    const w = r(6.6, 8);
    const d = r(7, 9);
    const rise = r(5.6, 6.6);
    const v = k.vol(0, 0, w, d, 0.6, {
      prof: gable(w, rise),
      ridgeX: false,
      ov: 0,
    });
    const top = k.topFn(v, "y", 0, w);
    const front = [k.op("door", w / 2 - 0.6, w / 2 + 0.6, 0, 2.2)];
    const add = (s0: number, s1: number, z0: number, z1: number) => {
      if (Math.min(top(s0), top(s1)) - 0.4 > z1)
        front.push(k.op("win", s0, s1, z0, z1));
    };
    add(w / 2 - 1.1, w / 2 + 1.1, 2.7, 4.3);
    add(w / 2 - 0.55, w / 2 + 0.55, 4.7, 5.6);
    add(w * 0.2 - 0.4, w * 0.2 + 0.4, 1.0, 2.0);
    add(w * 0.8 - 0.4, w * 0.8 + 0.4, 1.0, 2.0);
    const right = [
      k.op("win", d * 0.35, d * 0.35 + 1, 1, 2.2),
      k.op("win", d * 0.65, d * 0.65 + 1, 1, 2.2),
    ];
    k.block(v, front, right);
    const cy = d * 0.6;
    const cx = w * 0.65;
    const base = Math.max(k.rh(v, cx, cy), k.rh(v, cx + 0.9, cy));
    const ct = 0.6 + base + 1.3;
    k.block(
      k.vol(cx, cy, cx + 0.9, cy + 0.9, ct, {
        z0: 0.6 + base - 0.4,
        par: 0,
        ov: 0,
      }),
    );
    k.smoke(cx + 0.4, cy + 0.4, ct + 0.3, 5);
    k.crate(w + 0.5, d * 0.25, w + 1.3, d * 0.25 + 2.4, 0, 0.9);
  } else {
    const w = r(8, 10);
    const d = r(6, 7.4);
    const h = r(2.6, 3.2);
    const rise = r(3, 3.8);
    const v = k.vol(0, 0, w, d, h, { prof: gable(d, rise), ov: 0.5 });
    const f = k.planFront(v, { door: true, cols: 3 });
    k.block(v, f.ops, k.planRight(v, { cols: 2 }).ops);
    // stone chimney up the gable
    const cx = w * 0.18;
    const cy = d * 0.3;
    const z1 = h + rise + 1.2;
    k.block(
      k.vol(cx, cy, cx + 1, cy + 1, z1, {
        z0: h + k.rh(v, cx, cy + 1) - 0.2,
        par: 0,
        ov: 0,
      }),
    );
    k.smoke(cx + 0.5, cy + 0.5, z1 + 0.3, 5);
    // deck with a rail and steps
    k.block(k.vol(f.door - 2, d, f.door + 2, d + 1.6, 0.35, { par: 0, ov: 0 }));
    k.rail(f.door - 2, d + 1.6, f.door + 2, d + 1.6, 0.35);
    k.rail(f.door + 2, d, f.door + 2, d + 1.6, 0.35);
    k.crate(w + 0.5, d * 0.3, w + 1.3, d * 0.3 + 2.4, 0, 0.9);
  }
  k.tree(-2.6, r(1, 3), r(4, 5.5));
  if (chance(0.6)) k.tree(r(10.8, 11.8), r(3, 5), r(3.5, 5));
};

// A beach house on stilts with a deck and stairs, or a keeper's cottage with
// its striped lighthouse and a lit lantern.
const coast = (k: Kit) => {
  const { r, chance } = k;
  if (chance(0.55)) {
    const w = r(7.5, 9.5);
    const d = r(6, 7);
    const z0 = r(2.2, 2.8);
    const h = z0 + r(2.6, 3.1);
    const shed = chance(0.4);
    const v = k.vol(0, 0, w, d, h, {
      z0,
      prof: shed ? gable(d, 1.2) : gable(d, r(1.7, 2.3)),
      ov: 0.4,
    });
    const f = k.planFront(v, { door: true });
    k.block(v, f.ops, k.planRight(v, { cols: 2 }).ops);
    for (const x of [0.3, w / 2, w - 0.3]) {
      k.post(x, d - 0.3, 0, z0);
      k.post(x, 0.3, 0, z0);
    }
    k.line(0.3, d - 0.3, 0.3, w / 2, d - 0.3, z0 - 0.2, 0.6);
    k.line(w - 0.3, d - 0.3, 0.3, w / 2, d - 0.3, z0 - 0.2, 0.6);
    k.extend(-0.3, -0.3, w + 0.3, d + 0.3);
    // the deck, its rail and the stairs down
    k.block(k.vol(-0.4, d, w, d + 2.2, z0, { z0: z0 - 0.2, par: 0, ov: 0 }));
    for (const x of [0.4, w - 0.6]) k.post(x, d + 2, 0, z0 - 0.2, 0.7);
    k.rail(-0.4, d + 2.2, w, d + 2.2, z0);
    k.rail(w, d, w, d + 2.2, z0);
    const sx = w * 0.5 + 0.2;
    for (let i = 0; i < 4; i++) {
      const zt = ((z0 - 0.3) * (3 - i)) / 4 + 0.2;
      k.crate(sx, d + 2.2 + i * 0.5, sx + 1.4, d + 2.7 + i * 0.5, 0, zt);
    }
  } else {
    const w = r(7, 8.5);
    const d = r(5.6, 6.4);
    const h = 2.8;
    const v = k.vol(0, 0, w, d, h, { prof: gable(d, r(1.8, 2.4)), ov: 0.4 });
    const f = k.planFront(v, { door: true });
    k.block(v, f.ops, k.planRight(v, { cols: 2 }).ops);
    k.block(
      k.vol(f.door - 1.6, d, f.door + 1.6, d + 1.4, 0.3, { par: 0, ov: 0 }),
    );
    k.rail(f.door - 1.6, d + 1.4, f.door + 1.6, d + 1.4, 0.3, 0.8);
    // the tower, with a gallery and a lit lantern
    const tx = -2.3;
    const ty = d * 0.45;
    const th = r(8.5, 10);
    k.cyl(tx, ty, 1.45, 0.95, 0, th, { band: 1.2, l: 0.78 });
    k.cyl(tx, ty, 1.5, 1.5, th, th + 0.2, { flat: true, l: 0.7 });
    k.cyl(tx, ty, 0.62, 0.62, th + 0.2, th + 1.1, { lit: true });
    k.cyl(tx, ty, 0.8, 0.05, th + 1.1, th + 1.8, { l: 0.6 });
  }
};

// An adobe house: rounded flat roofs, vigas, an arched door, a water tank on
// stilts, a beehive oven, sometimes a ramada.
const desert = (k: Kit) => {
  const { r, chance } = k;
  const w = r(8, 10);
  const d = r(6, 7.2);
  const h = r(3, 3.6);
  const low = k.vol(0, 0, w, d, h, { rd: 0.55, ov: 0 });
  const f = k.planFront(low, {
    door: true,
    arch: true,
    ww: 0.9,
    wh: 1,
    cols: 3,
    dw: 1.5,
  });
  const rw = k.planRight(low, { cols: 2, ww: 0.9, wh: 1 });
  k.block(low, f.ops, rw.ops);
  if (chance(0.9)) {
    const uw = w * r(0.45, 0.6);
    const up = k.vol(0, 0, uw, d * r(0.5, 0.65), h + r(2.2, 2.7), {
      z0: h + 0.5,
      rd: 0.5,
      ov: 0,
    });
    const u = k.planFront(up, { cols: 1, zs: [0.7], ww: 0.9, wh: 1 });
    k.block(up, u.ops, []);
  }
  // vigas poking out under the parapet
  for (let x = 0.9; x < w - 0.5; x += 1.2)
    k.line(x, d, h - 0.5, x, d + 0.5, h - 0.5, 0.8);
  for (let y = 0.9; y < d - 0.5; y += 1.2)
    k.line(w, y, h - 0.5, w + 0.5, y, h - 0.5, 0.8);
  // the tank on a stand
  const tx = chance(0.5) ? w + 2.4 : -2.4;
  const ty = d * 0.45;
  for (const [dx, dy] of [
    [-0.9, -0.9],
    [0.9, -0.9],
    [0.9, 0.9],
    [-0.9, 0.9],
  ])
    k.post(tx + dx, ty + dy, 0, 2.6, 0.7);
  k.cyl(tx, ty, 1.2, 1.2, 2.6, 4.3, { hoop: 0.6, l: 0.58 });
  k.cyl(tx, ty, 1.2, 0.3, 4.3, 4.8, { flat: true, l: 0.7 });
  k.extend(tx - 1.2, ty - 1.2, tx + 1.2, ty + 1.2);
  // beehive oven
  const ox = tx > 0 ? -2.2 : w + 2.2;
  k.dome(ox, d * 0.75, 0, 1);
  if (chance(0.5)) {
    const px = w - 3.6;
    for (const [x, y] of [
      [px, d + 2],
      [w, d + 2],
    ])
      k.post(x, y, 0, 2.5, 0.7);
    for (let x = px - 0.2; x <= w + 0.2; x += 0.4)
      k.line(x, d, 2.55, x, d + 2.2, 2.55, 0.7);
    k.extend(px, d, w, d + 2.2);
  }
};

const TYPES: Record<LandscapeName, (k: Kit) => void> = {
  farm,
  industry,
  cosmos,
  mountains,
  coast,
  desert,
};

export function generate(seed: number, kind: LandscapeName): Structure {
  const k = makeKit(seed);
  TYPES[kind](k);
  return k.finish();
}
