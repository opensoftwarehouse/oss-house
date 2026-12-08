// Procedural landscapes in the dither engine's language: each is a pure
// brightness function of (u, v, t), turned into dots by a Bayer threshold.
// u runs 0..1 across, v 0..1 down; geometry that must stay round works in
// X = u * aspect. Ported from oss-board.
//
// Every scene is laid out the same way: one ground plane at `ground`, the
// house on it at the right, one landmark of its own in the lane between the
// copy and the house, a path linking the two. Far layers are dim, near ones
// bright.

import { clamp, fract, hash, noise, smooth } from "./engine";

export const LANDSCAPES = [
  "farm",
  "industry",
  "cosmos",
  "mountains",
  "coast",
  "desert",
] as const;
export type LandscapeName = (typeof LANDSCAPES)[number];

export type Land = {
  /** brightness 0..1 */
  b(u: number, v: number, t: number): number;
  /** signal-yellow mask 0..1: a share of the dots in the area, not a flat fill */
  a?(u: number, v: number, t: number): number;
  /** v of the ground line the house stands on, at the plot's u */
  ground: number;
  /** v of the terrain's top edge at u, where it differs from `ground` */
  at?(u: number): number;
  /** u of the lane's landmark: the path to the house starts there */
  link?: number;
};

/** Where the house stands and what stays clear around it. All in u / v units. */
export type Plot = {
  /** centre of the house */
  u: number;
  /** half its width */
  hw: number;
  /** the free stretch of terrain between the copy and the house */
  lane: [number, number];
  /** where the sun, moon or planet hangs: never over the house or the copy */
  sun: { u: number; v: number };
};

/** One plot per layout, from the scene's css width. Both the worker (what to
 *  leave clear) and the page (where to seat the house) read it. */
export const plotFor = (width: number): Plot => {
  if (width >= 1024) {
    const u = 0.78;
    const hw = Math.min(230, Math.max(150, width * 0.12)) / width;
    const lane: [number, number] = [0.42, u - hw - 0.05];
    return { u, hw, lane, sun: { u: (lane[0] + lane[1]) / 2, v: 0.2 } };
  }
  const hwPx = Math.min(170, Math.max(125, width * 0.33));
  const hw = hwPx / width;
  const u = 1 - hw - 0.04;
  const lane: [number, number] = [0.04, u - hw - 0.04];
  // keep the sun, moon or planet whole on a narrow screen
  const sun = { u: Math.max((lane[0] + lane[1]) / 2, 0.28), v: 0.2 };
  return { u, hw, lane, sun };
};

type Make = (seed: number, aspect: number, plot: Plot) => Land;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 1 across [a, b], easing to 0 over `ease` outside it */
const level = (u: number, a: number, b: number, ease: number) =>
  smooth(1 - Math.max(a - u, u - b, 0) / ease);
/** a sun, moon or lamp as a share of dots, so it dithers like the rest */
const SUN_A = 0.25;

const TAU = Math.PI * 2;
const fbm = (x: number, y: number, s: number) =>
  noise(x, y, s) * 0.5 +
  noise(x * 2.1, y * 2.1, s + 1) * 0.3 +
  noise(x * 4.3, y * 4.3, s + 2) * 0.2;
/** a night sky: almost empty at the top, hazier toward the horizon */
const sky = (v: number) => 0.12 * v * v;
function seg(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
) {
  const dx = bx - ax;
  const dy = by - ay;
  const k = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1));
  return Math.hypot(px - ax - dx * k, py - ay - dy * k);
}
/** inside the ellipse at (cx, cy) with radii (rx, ry): 0..1, 1 at the centre */
const ell = (
  x: number,
  y: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
) => 1 - Math.hypot((x - cx) / rx, (y - cy) / ry);

// Rolling hills levelled into one long ridge, a windmill turning, round hay
// bales and a fence leading to the barn that is the house; furrows run to the
// horizon, clouds drift past a low sun.
const farm: Make = (s, A, p) => {
  const sunX = (p.sun.u + (hash(s, 1) - 0.5) * 0.03) * A;
  const sunV = p.sun.v + hash(s, 2) * 0.04;
  const [lo, hi] = p.lane;
  const gp = 0.7;
  const flat = (u: number) => level(u, lo - 0.02, p.u + p.hw * 1.3, 0.22);
  const far0 = (u: number) =>
    0.68 + 0.05 * Math.sin(u * 5 + (s % 7)) + 0.06 * (noise(u * 4, 0, s) - 0.5);
  const far = (u: number) => lerp(far0(u), gp, flat(u));
  const near = (u: number) => 0.83 + 0.04 * Math.sin(u * 3.1 + 1 + (s % 5));
  const millU = Math.max(lo + (hi - lo) * (0.08 + hash(s, 4) * 0.1), 0.15 / A);
  const hubX = millU * A;
  const hubV = gp - 0.24;
  const baleR = 0.03;
  const baleU = lo + (hi - lo) * (0.52 + hash(s, 3) * 0.12);
  const baleX = baleU * A;
  const bales = [
    [baleX, gp - baleR],
    [baleX + baleR * 2.1, gp - baleR],
    [baleX + baleR * 1.05, gp - baleR * 2.8],
  ];
  const fenceLo = baleU + (baleR * 3.6) / A;
  const blades = [0, 0, 0, 0, 0, 0, 0, 0];
  let bladesAt = Number.NaN;
  return {
    ground: gp,
    at: far,
    link: millU,
    b(u, v, t) {
      const X = u * A;
      const ds = Math.hypot(X - sunX, v - sunV);
      if (ds < 0.06) return 0.7;
      let out = sky(v) + 0.22 * clamp(1 - ds / 0.3) ** 2;
      if (v < 0.5) {
        const c = fbm(X * 1.4 - t * 0.1, v * 5, s + 5);
        if (c > 0.58) out = Math.max(out, 0.3 + (c - 0.58) * 1.8);
      }
      // the windmill: a tapering tower, four sails
      const tw = 0.004 + (v - hubV) * 0.022;
      if (Math.abs(X - hubX) < tw && v > hubV && v < gp)
        return fract(v * 30) < 0.15 ? 0.95 : 0.78;
      if (t !== bladesAt) {
        bladesAt = t;
        for (let k = 0; k < 4; k++) {
          const a = t * 1.1 + (k * TAU) / 4;
          blades[k * 2] = hubX + Math.cos(a) * 0.11;
          blades[k * 2 + 1] = hubV + Math.sin(a) * 0.11;
        }
      }
      if (Math.abs(X - hubX) < 0.12 && Math.abs(v - hubV) < 0.12) {
        if (Math.hypot(X - hubX, v - hubV) < 0.01) return 1;
        for (let k = 0; k < 4; k++) {
          const d = seg(X, v, hubX, hubV, blades[k * 2], blades[k * 2 + 1]);
          if (d < 0.0085) return 0.95;
        }
      }
      // round hay bales
      if (Math.abs(X - baleX - baleR * 1.05) < baleR * 3 && v > gp - 0.1)
        for (const [bx, by] of bales) {
          const d = Math.hypot(X - bx, v - by);
          if (d < baleR)
            return d > baleR * 0.85 ? 0.95 : fract(d * 80) < 0.45 ? 0.8 : 0.4;
        }
      // a fence from the bales toward the house
      if (u > fenceLo && u < hi + 0.03 && v > gp - 0.034 && v < gp) {
        if (fract(u * 55) < 0.13) return 0.9;
        if (
          Math.abs(v - (gp - 0.013)) < 0.0032 ||
          Math.abs(v - (gp - 0.028)) < 0.0032
        )
          return 0.75;
      }
      // hills: a bright rim, haze that thickens toward the viewer
      const f = far(u);
      if (v > f)
        out =
          v - f < 0.008
            ? 0.9
            : 0.08 + (v - f) * 0.7 + 0.08 * noise(X * 12, v * 24, s + 6);
      // furrows converge on a point above the horizon
      const n = near(u);
      if (v > n) {
        const depth = v - n;
        if (depth < 0.008) return 0.95;
        const row = fract(((u - 0.5) / (depth + 0.07)) * 0.85 + s * 0.13);
        out = (row < 0.36 ? 0.85 : 0.08) * (0.55 + depth * 2.4);
      }
      return out;
    },
    a(u, v) {
      return Math.hypot(u * A - sunX, v - sunV) < 0.06 ? SUN_A : 0;
    },
  };
};

// A skyline of works: sawtooth roofs, lit windows, chimneys pouring smoke that
// drifts off with the wind and blink a beacon, a freight train rolling past
// along the railway. The house stands in a gap in the skyline.
const industry: Make = (s, A, p) => {
  const W = 0.055;
  const ground = 0.84;
  const track = ground + 0.04;
  const gapLo = p.u - p.hw - 0.035;
  const gapHi = p.u + p.hw + 0.035;
  const [lo, hi] = p.lane;
  const top = (k: number) => {
    const c = (k + 0.5) * W;
    if (c > gapLo && c < gapHi) return ground;
    // lower under the copy, tallest toward the house
    const rise = 0.35 + 0.65 * clamp(c / 0.5);
    return ground - 0.1 - 0.34 * hash(k, s) * rise;
  };
  const stacks = [0, 1, 2].map((i) => {
    const u = lo + (hi - lo) * (0.1 + 0.38 * i + hash(i, s, 9) * 0.1);
    const k = Math.floor(u / W);
    return {
      x: u * A,
      k,
      top: top(k) - 0.13 - hash(i, s, 8) * 0.08,
      ph: hash(i, s, 7) * TAU,
    };
  });
  /** a window's light 0..1 under (u, v), or -1 outside any window */
  const window = (u: number, v: number) => {
    const k = Math.floor(u / W);
    const tp = top(k);
    if (v <= tp + 0.02 || v >= ground) return -1;
    const col = Math.floor((u / W) * 4);
    const row = Math.floor((v - tp) / 0.035);
    const wx = fract((u / W) * 4);
    const wy = fract((v - tp) / 0.035);
    if (wx < 0.3 || wx > 0.7 || wy < 0.3 || wy > 0.7) return -1;
    return hash(k, col, row, s);
  };
  const beacon = (c: (typeof stacks)[number], t: number) =>
    Math.sin(t * 3 + c.ph) > 0.35;
  return {
    ground,
    link: stacks[2].x / A,
    b(u, v, t) {
      const X = u * A;
      let out = sky(v) + 0.07 * fbm(X * 2 + t * 0.05, v * 3, s);
      for (const c of stacks) {
        if (v < c.top) {
          const rise = c.top - v;
          const drift = rise * 0.9 + 0.02 * Math.sin(t * 0.9 + rise * 9);
          const d = Math.abs(X - c.x - drift) / (0.014 + rise * 0.3);
          if (d < 1) {
            const puff = fbm(X * 9 - t * 0.7, v * 9 + t * 1.1, s + 3);
            out = Math.max(out, (1 - d) * puff * 1.7 * clamp(1 - rise / 0.55));
          }
        }
        if (Math.abs(X - c.x) < 0.013 && v >= c.top && v < top(c.k) + 0.01)
          return fract(v * 40) < 0.18 ? 1 : 0.8;
      }
      // the railway, and the freight train on it
      if (v >= ground) {
        if (v < track && v > track - 0.03) {
          const q = fract((X + t * 0.14) / 0.085);
          if (q < 0.88) {
            if (v < track - 0.026) return 0.9;
            if (v > track - 0.008) return 0.25;
            return fract(q * 6) < 0.2 ? 0.25 : 0.7;
          }
        }
        if (Math.abs(v - track) < 0.004) return 0.85;
        if (Math.abs(v - track - 0.016) < 0.003 && fract(X * 36) < 0.3)
          return 0.5;
        return 0.14 + (v - ground) * 0.9;
      }
      const k = Math.floor(u / W);
      const tp = top(k);
      if (v > tp) {
        const lit = window(u, v);
        if (lit >= 0) return lit > 0.5 ? 1 : 0.04;
        if (v - tp < 0.008) return 0.9;
        // far blocks are dim, the ones near the ground catch more light
        return 0.14 + 0.12 * hash(k, s, 2) + (v - tp) * 0.25;
      }
      // sawtooth roofs on about half the buildings
      if (
        tp < ground &&
        hash(k, s, 5) > 0.5 &&
        v > tp - 0.035 * fract((u / W) * 3)
      )
        return 0.4;
      return out;
    },
    a(u, v, t) {
      const X = u * A;
      for (const c of stacks)
        if (beacon(c, t) && Math.hypot(X - c.x, v - c.top + 0.01) < 0.01)
          return 1;
      const lit = window(u, v);
      return lit > 0.96 && Math.sin(t * 0.6 + lit * 50) > -0.2 ? 0.7 : 0;
    },
  };
};

// A ringed gas giant lit from the upper left, a nebula, twinkling stars and a
// shooting star every few seconds. A flying saucer hovers over the moon, its
// rim lights chasing, beaming up an alien beside the habitat.
const cosmos: Make = (s, A, p) => {
  const px = (p.sun.u + (hash(s, 1) - 0.5) * 0.03) * A;
  const pv = p.sun.v + 0.02;
  const pr = 0.12;
  const tilt = -0.4 + hash(s, 2) * 0.25;
  const cr = Math.cos(tilt);
  const sr = Math.sin(tilt);
  const G = 0.045;
  const gp = 0.76;
  const [lo, hi] = p.lane;
  /** the moon's curved horizon */
  const surf = (u: number) => gp + 0.12 * ((u - p.u) * A) ** 2;
  /** a faint galactic band across the sky: denser stars and a little haze */
  const milky = (X: number, v: number) =>
    clamp(1 - Math.abs(v - (0.55 - 0.35 * (X / A - 0.3))) / 0.16) ** 1.5;
  /** a star's brightness at X, v, and whether it is one of the rare gold ones */
  const star = (X: number, v: number, t: number) => {
    const ci = Math.floor(X / G);
    const cj = Math.floor(v / G);
    const h = hash(ci, cj, s);
    if (h < 0.93 - 0.26 * milky(X, v) - 0.1 * noise(X * 1.3, v * 1.3, s + 9))
      return { b: 0, gold: false };
    const sx = (ci + hash(ci, cj, s + 1)) * G;
    const sy = (cj + hash(ci, cj, s + 2)) * G;
    const d = Math.hypot(X - sx, v - sy);
    if (d > 0.006 + (h > 0.95 ? 0.006 : 0)) return { b: 0, gold: false };
    return {
      b: 0.4 + 0.6 * Math.max(0, Math.sin(t * (1.5 + h * 3) + h * 40)),
      gold: h > 0.993,
    };
  };

  // the saucer: hovers over the lane, bobbing; the alien stands in its beam
  const U0 = (lo + (hi - lo) * 0.5) * A;
  const UV = 0.54;
  const pos = (t: number) => ({
    x: U0 + 0.006 * Math.sin(t * 0.5),
    y: UV + 0.008 * Math.sin(t * 1.3),
  });
  /** the saucer's scale, and the alien's */
  const Z = 1.5;
  const AZ = 1.25;
  const LIGHTS = 5;
  const lightAt = (i: number) => (i - (LIGHTS - 1) / 2) * 0.027;
  const ufo = (X: number, v: number, t: number) => {
    const { x, y } = pos(t);
    const dx = (X - x) / Z;
    const dy = (v - y) / Z;
    if (Math.abs(dx) > 0.075 || dy < -0.04) return -1;
    // the saucer, over the beam
    const dome = dy < -0.004 ? ell(dx, dy, 0, -0.006, 0.03, 0.026) : -1;
    if (dome > 0)
      return dome < 0.2 ? 0.95 : dx < -0.008 && dy < -0.012 ? 0.75 : 0.32;
    const disc = ell(dx, dy, 0, 0.004, 0.07, 0.016);
    if (disc > 0) {
      for (let i = 0; i < LIGHTS; i++)
        if (Math.hypot(dx - lightAt(i), dy - 0.006) < 0.0072) return 0;
      if (Math.abs(dy - 0.004) < 0.0035) return 1;
      return dy < 0.004 ? 0.82 : 0.5;
    }
    if (dy > 0.012 && ell(dx, dy, 0, 0.018, 0.034, 0.012) > 0) return 0.6;
    // the beam: a cone of rising bands down to the moon
    const g = surf(x / A);
    if (dy > 0.025 && v < g) {
      const hw = 0.022 + (dy - 0.025) * 0.3;
      if (Math.abs(dx) < hw) {
        // the alien, floating a little above the ground
        const ax = (X - x) / AZ;
        const ay = (v - (g - 0.006 - 0.004 * Math.sin(t * 1.5))) / AZ;
        if (Math.abs(ax) < 0.04 && ay > -0.1 && ay < 0.002) {
          const head = ell(ax, ay, 0, -0.062, 0.019, 0.015);
          if (head > 0) {
            const eye = ell(Math.abs(ax), ay, 0.007, -0.06, 0.005, 0.0065);
            return eye > 0 ? 0 : 0.97;
          }
          if (ell(ax, ay, 0, -0.03, 0.01, 0.02) > 0) return 0.9;
          if (Math.abs(Math.abs(ax) - 0.005) < 0.0025 && ay > -0.012)
            return 0.85;
          const a = 1 + 0.6 * Math.sin(t * 5);
          if (
            seg(ax, ay, 0.007, -0.074, 0.016, -0.094) < 0.0022 ||
            seg(ax, ay, -0.007, -0.074, -0.016, -0.094) < 0.0022 ||
            Math.hypot(Math.abs(ax) - 0.0165, ay + 0.0965) < 0.0045 ||
            seg(ax, ay, -0.009, -0.042, -0.026, -0.03) < 0.002 ||
            seg(
              ax,
              ay,
              0.009,
              -0.042,
              0.009 + 0.021 * Math.cos(a),
              -0.042 - 0.021 * Math.sin(a),
            ) < 0.002
          )
            return 0.95;
        }
        if (Math.abs(dx) > hw - 0.004) return 0.7;
        return fract(v * 26 - t * 1.6) < 0.5 ? 0.34 : 0.14;
      }
    }
    return -1;
  };
  return {
    ground: gp,
    at: surf,
    link: U0 / A,
    b(u, v, t) {
      const X = u * A;
      const sf = surf(u);
      if (v >= sf) {
        // the lit glow where the beam lands, then regolith brightening toward us
        const { x } = pos(t);
        const glow = Math.abs(X - x) < 0.05 && v - sf < 0.012 ? 0.5 : 0;
        return v - sf < 0.008
          ? 0.9
          : Math.max(
              glow,
              0.09 + (v - sf) * 0.7 + 0.1 * noise(X * 14, v * 28, s + 6),
            );
      }
      const w = ufo(X, v, t);
      if (w >= 0) return w;
      const dx = (X - px) / pr;
      const dy = (v - pv) / pr;
      const rx = dx * cr + dy * sr;
      const ry = (-dx * sr + dy * cr) / 0.26;
      const rr = Math.hypot(rx, ry);
      const ring = rr > 1.35 && rr < 1.85 && fract(rr * 6) > 0.25;
      const d2 = dx * dx + dy * dy;
      if (d2 < 1) {
        // the ring's near half crosses in front of the planet
        if (ring && ry > 0) return 0.85;
        const nz = Math.sqrt(1 - d2);
        // a smooth terminator, soft straight bands, a thin lit rim
        const lit = clamp(dx * -0.55 + dy * -0.45 + nz * 0.7) ** 1.4;
        const band = 0.05 * Math.sin(dy * 11 + noise(dx, dy, s) * 1.2);
        const rim = d2 > 0.93 ? 0.18 * clamp(dx * -0.7 + dy * -0.5) : 0;
        return clamp(0.06 + lit * 0.88 + band + rim);
      }
      if (ring) return 0.7;
      let out =
        0.02 +
        0.15 * smooth((fbm(X * 1.5 + t * 0.03, v * 2, s + 4) - 0.45) / 0.35) +
        0.07 * milky(X, v) * fbm(X * 6, v * 6, s + 8);
      out = Math.max(out, star(X, v, t).b);
      const cycle = Math.floor(t / 7);
      const phase = fract(t / 7);
      if (phase < 0.18) {
        const k = phase / 0.18;
        const hx = hash(cycle, s) * A * 0.7 + k * 0.5;
        const hy = 0.05 + hash(cycle, s, 1) * 0.25 + k * 0.18;
        if (seg(X, v, hx - 0.16, hy - 0.058, hx, hy) < 0.004) {
          const along = 1 - Math.hypot(X - hx, v - hy) / 0.17;
          out = Math.max(out, clamp(along) * (1 - k * 0.3));
        }
      }
      return out;
    },
    a(u, v, t) {
      const X = u * A;
      const { x, y } = pos(t);
      if (
        Math.abs(X - x) < 0.07 * Z &&
        Math.abs(v - y - 0.006 * Z) < 0.008 * Z
      ) {
        const on = Math.floor(t * 3) % LIGHTS;
        for (let i = 0; i < LIGHTS; i++)
          if (
            Math.hypot(X - x - lightAt(i) * Z, v - y - 0.006 * Z) <
            0.0072 * Z
          )
            return i === on ? 1 : 0.15;
      }
      return star(X, v, t).gold ? SUN_A : 0;
    },
  };
};

// Three ranges fading into haze, snow on the far peaks, a moon, and a lake
// that mirrors it all with a slow ripple. The house stands on the near shore,
// pines along it, a rowboat out on the water, fireflies in the trees.
const mountains: Make = (s, A, p) => {
  const lake = 0.8;
  const gp = lake - 0.08;
  const [lo, hi] = p.lane;
  const moonX = (p.sun.u + (hash(s, 1) - 0.5) * 0.03) * A;
  const moonV = p.sun.v + hash(s, 2) * 0.03;
  const shoreLo = p.u - p.hw * 1.3;
  const flat = (u: number) => level(u, shoreLo, 2, 0.1);
  const shore = (u: number) => lake - 0.08 * flat(u);
  const ridge = (X: number, i: number) => {
    const n = 1 - Math.abs(noise(X * (1.1 + i * 0.7), i * 5, s + i) * 2 - 1);
    const n2 = noise(X * (4 + i), i, s + 10 + i);
    return (
      [0.58, 0.65, 0.72][i] - [0.32, 0.18, 0.1][i] * (n * 0.85 + n2 * 0.25)
    );
  };
  // pines on the shore, tallest nearest the house
  const pines = [0, 1, 2].map((i) => {
    const u = shoreLo + 0.02 - i * (0.032 + hash(s, i, 4) * 0.01);
    return {
      x: u * A,
      base: shore(u) + 0.006,
      h: 0.17 - i * 0.03,
      w: 0.04 - i * 0.006,
    };
  });
  const boatU = lo + (hi - lo) * 0.28;
  const above = (X: number, v: number, t: number) => {
    const dm = Math.hypot(X - moonX, v - moonV);
    if (dm < 0.05) return 0.7;
    let out = sky(v) + 0.2 * clamp(1 - dm / 0.26) ** 2;
    const fog = 0.12 * fbm(X * 2 + t * 0.08, v * 6, s + 7);
    const r2 = ridge(X, 2);
    const r1 = ridge(X, 1);
    const r0 = ridge(X, 0);
    // each range: a rim of light along the crest, haze behind; far = dim
    if (v > r2)
      return v - r2 < 0.007
        ? 0.95
        : 0.15 + (v - r2) * 0.5 + 0.06 * noise(X * 20, v * 30, s);
    if (v > r1) return v - r1 < 0.007 ? 0.8 : 0.1 + fog * 0.6;
    if (v > r0) {
      if (v - r0 < 0.007) return 0.65;
      // snow on the highest peaks
      return v - r0 < 0.05 && r0 < 0.38 ? 0.5 : 0.07 + fog * 0.5;
    }
    out += v > 0.4 ? fog : 0;
    return out;
  };
  /** the rowboat, riding the swell: where it floats, then its drawing */
  const boatAt = (t: number) => ({
    x: boatU * A + 0.006 * Math.sin(t * 0.4),
    y: lake + 0.03 + 0.003 * Math.sin(t * 1.1),
  });
  const boat = (X: number, v: number, t: number) => {
    const { x, y } = boatAt(t);
    const dx = X - x;
    const dy = v - y;
    if (Math.abs(dx) > 0.04 || Math.abs(dy) > 0.03) return -1;
    // a hull that narrows toward the keel, a pole for the lantern
    if (dy > -0.012 && dy < 0.004 && Math.abs(dx) < 0.03 + dy * 1.5) return 0.9;
    if (Math.abs(dx - 0.026) < 0.0016 && dy < -0.01 && dy > -0.022) return 0.85;
    return -1;
  };
  return {
    ground: gp,
    at: shore,
    link: pines[1].x / A,
    b(u, v, t) {
      const X = u * A;
      // pines in silhouette against the haze, with a lit side
      for (const c of pines) {
        const dy = v - (c.base - c.h);
        if (dy > 0 && dy < c.h && Math.abs(X - c.x) < c.w) {
          const hw = c.w * (dy / c.h) * (0.75 + 0.25 * fract((dy / c.h) * 5));
          if (Math.abs(X - c.x) < hw)
            return X < c.x ? 0.95 : fract(dy * 40) < 0.5 ? 0.65 : 0.3;
        }
        if (
          Math.abs(X - c.x) < 0.0035 &&
          v >= c.base - 0.012 &&
          v < c.base + 0.01
        )
          return 0.4;
      }
      // the near shore: a rise out of the water, filled to the bottom
      const top = shore(u);
      if (v >= top && top < lake - 0.001)
        return v - top < 0.008
          ? 0.95
          : 0.1 + (v - top) * 0.5 + 0.08 * noise(X * 12, v * 24, s + 6);
      if (v <= lake) return above(X, v, t);
      const bt = boat(X, v, t);
      if (bt >= 0) return bt;
      const ripple = 0.007 * Math.sin(v * 90 + t * 1.8);
      const mirrored = above(X + ripple, 2 * lake - v, t) * 0.6;
      const glint = noise(X * 30, v * 80 + t * 1.5, s) > 0.8 ? 0.3 : 0;
      return clamp(mirrored + glint + (v - lake) * 0.15);
    },
    a(u, v, t) {
      const X = u * A;
      if (v < lake && Math.hypot(X - moonX, v - moonV) < 0.05) return SUN_A;
      // the boat's lantern, and fireflies drifting among the pines
      const bt = boatAt(t);
      if (Math.hypot(X - bt.x - 0.026, v - bt.y + 0.026) < 0.006) return 0.9;
      for (let i = 0; i < 6; i++) {
        const c = pines[i % 3];
        const fx =
          c.x + (hash(i, s, 1) - 0.5) * 0.12 + 0.012 * Math.sin(t * 0.7 + i);
        const fy =
          c.base -
          0.03 -
          hash(i, s, 2) * 0.1 +
          0.01 * Math.sin(t * 0.9 + i * 2);
        if (Math.hypot(X - fx, v - fy) < 0.005 && Math.sin(t * 2.2 + i * 4) > 0)
          return 1;
      }
      return 0;
    },
  };
};

// Night at the coast: a striped lighthouse on the cliff sweeping its beam over
// a moving sea, the moon's path glittering on the water. The house stands on
// the same headland, a boardwalk between them.
const coast: Make = (s, A, p) => {
  const horizon = 0.58;
  const gp = 0.72;
  const [lo, hi] = p.lane;
  const lu = lo + (hi - lo) * (0.3 + hash(s, 1) * 0.15);
  const lx = lu * A;
  const ly = gp - 0.3;
  const moonX = (p.sun.u + (hash(s, 2) - 0.5) * 0.03) * A;
  const moonV = p.sun.v;
  const flat = (u: number) => level(u, lu - 0.05, 2, 0.13);
  /** the headland: one plateau, falling in rocky steps to the sea on the left */
  const head = (u: number) =>
    gp +
    (1 - flat(u)) ** 1.5 * 0.3 +
    0.012 * (noise(u * A * 14, 0, s + 3) - 0.5) * (1 - flat(u));
  return {
    ground: gp,
    at: head,
    link: lu,
    b(u, v, t) {
      const X = u * A;
      // the lighthouse: tapering tower, gallery, lantern, cap
      const half = 0.016 + (v - ly) * 0.05;
      if (v > ly && v < gp + 0.01 && Math.abs(X - lx) < half)
        return fract((v - ly) * 20) < 0.5 ? 0.98 : 0.4;
      if (Math.abs(v - ly) < 0.005 && Math.abs(X - lx) < 0.03) return 0.9;
      if (Math.hypot(X - lx, v - ly + 0.016) < 0.02) return 1;
      if (
        v < ly - 0.03 &&
        v > ly - 0.052 &&
        Math.abs(X - lx) < 0.022 * (1 - (ly - 0.03 - v) / 0.026)
      )
        return 0.9;
      // the headland
      const hd = head(u);
      if (v >= hd) {
        if (v - hd < 0.008) return 0.95;
        const strata = fract((v - hd) * 22 + noise(X * 5, 0, s + 4) * 2) < 0.16;
        return (
          (strata ? 0.42 : 0.14) +
          0.08 * noise(X * 12, v * 24, s + 6) +
          (v - hd) * 0.2
        );
      }
      const dm = Math.hypot(X - moonX, v - moonV);
      if (dm < 0.045) return 0.7;
      let out = sky(v) + 0.16 * clamp(1 - dm / 0.22) ** 2;
      const g = 0.05;
      const ci = Math.floor(X / g);
      const cj = Math.floor(v / g);
      if (v < horizon && hash(ci, cj, s) > 0.86) {
        const sx = (ci + hash(ci, cj, s + 1)) * g;
        const sy = (cj + hash(ci, cj, s + 2)) * g;
        if (Math.hypot(X - sx, v - sy) < 0.005)
          out = 0.35 + 0.5 * Math.max(0, Math.sin(t * 2 + ci * 3 + cj));
      }
      // the beam turns: its reach shrinks to nothing as it faces away
      const c = Math.cos(t * 0.9);
      const dx = X - lx;
      const reach = 1.4 * Math.abs(c);
      if (Math.sign(dx) === Math.sign(c) && Math.abs(dx) < reach) {
        const spread = 0.01 + Math.abs(dx) * 0.07;
        if (Math.abs(v - ly + 0.016) < spread)
          out = Math.max(out, 0.65 * (1 - Math.abs(dx) / reach) + 0.12);
      }
      if (v > horizon) {
        const z = v - horizon;
        const q = 0.8 / (z + 0.03) - t * 0.5;
        const sway = Math.sin((X * 9) / (1 + z * 6) + t * 0.9) * 0.1;
        const row = fract(q + sway);
        const w =
          Math.sin((X * 14) / (1 + z * 8) + t * 1.6 + Math.floor(q) * 2.7) *
            0.5 +
          0.5;
        out = row < 0.2 && w > 0.3 ? 0.4 + z * 1.2 : 0.1 + z * 0.3;
        // the horizon shimmers
        if (z < 0.05)
          out +=
            0.25 *
            (1 - z / 0.05) *
            (0.5 + 0.5 * Math.sin(X * 150 + t * 2.4 + noise(X * 40, t, s) * 6));
        if (z < 0.006) out = 0.8;
        if (
          Math.abs(X - moonX) < 0.015 + z * 0.22 &&
          noise(X * 60, v * 90 + t * 2, s) > 0.66
        )
          out = 0.9;
      }
      return out;
    },
    a(u, v) {
      const lamp = Math.hypot(u * A - lx, v - ly + 0.016) < 0.02;
      const moon = Math.hypot(u * A - moonX, v - moonV) < 0.045;
      return lamp || moon ? SUN_A : 0;
    },
  };
};

// Dunes under a striped setting sun, saguaros in silhouette, a tumbleweed
// rolling by, the air shimmering above the sand. The house stands on a
// levelled middle dune with the cactus beside it.
const desert: Make = (s, A, p) => {
  const sunX = (p.sun.u + (hash(s, 1) - 0.5) * 0.03) * A;
  const sunV = 0.5;
  const sr = 0.085;
  const [lo, hi] = p.lane;
  const dune0 = (X: number, i: number) =>
    [0.62, 0.74, 0.88][i] +
    [0.05, 0.05, 0.04][i] * Math.sin(X * [3, 4.4, 6][i] + hash(i, s) * TAU) +
    0.02 * (noise(X * 3, i, s + i) - 0.5);
  const gp = 0.74;
  const flat = (X: number) => level(X / A, lo - 0.04, p.u + p.hw * 1.3, 0.2);
  const dune = (X: number, i: number) =>
    i === 1 ? lerp(dune0(X, 1), gp, flat(X)) : dune0(X, i);
  const slope = (X: number, i: number) => dune(X + 0.01, i) - dune(X - 0.01, i);
  const cactusX = (lo + (hi - lo) * (0.74 + hash(s, 4) * 0.1)) * A;
  const ct = gp;
  // a tumbleweed crosses the lane, small at its ends
  const rollEnd = (p.u - p.hw * 0.9) * A;
  const wr = 0.016;
  const saguaro = (cx: number, v: number, h: number) =>
    (Math.abs(cx) < 0.013 * h && v > ct - 0.17 * h && v < ct + 0.01) ||
    (cx > -0.045 * h &&
      cx < -0.013 * h &&
      Math.abs(v - (ct - 0.085 * h)) < 0.009 * h) ||
    (cx > -0.045 * h &&
      cx < -0.031 * h &&
      v > ct - 0.135 * h &&
      v < ct - 0.08 * h) ||
    (cx > 0.013 * h &&
      cx < 0.04 * h &&
      Math.abs(v - (ct - 0.06 * h)) < 0.009 * h) ||
    (cx > 0.026 * h &&
      cx < 0.04 * h &&
      v > ct - 0.11 * h &&
      v < ct - 0.055 * h);
  return {
    ground: gp,
    at: (u) => dune(u * A, 1),
    link: cactusX / A,
    b(u, v, t) {
      let X = u * A;
      // heat shimmer just above the far dunes
      X += 0.006 * Math.sin(v * 70 + t * 3) * smooth((v - 0.45) / 0.15);
      // saguaros: lit trunks with spines, a small one behind
      const cx = X - cactusX;
      if (saguaro(cx, v, 1.3) || saguaro(cx + 0.12, v, 0.7))
        return fract(cx * 110) < 0.5 ? 0.98 : 0.6;
      // the tumbleweed
      const k = fract(t * 0.035 + hash(s, 9));
      const wx = rollEnd * (1 - k);
      const wy = gp + 0.03 - Math.abs(Math.sin(t * 3)) * 0.012;
      const r = wr * Math.min(1, k * 8, (1 - k) * 8);
      if (Math.abs(X - wx) < r && Math.abs(v - wy) < r) {
        const d = Math.hypot(X - wx, v - wy);
        if (d < r) {
          const a = t * 5;
          return d > r * 0.7 ||
            seg(X, v, wx, wy, wx + Math.cos(a) * r, wy + Math.sin(a) * r) <
              0.0025 ||
            seg(
              X,
              v,
              wx,
              wy,
              wx - Math.cos(a + 1) * r,
              wy - Math.sin(a + 1) * r,
            ) < 0.0025
            ? 0.85
            : 0.1;
        }
      }
      for (let i = 2; i >= 0; i--) {
        const top = dune(X, i);
        if (v > top) {
          if (v - top < 0.007) return i === 0 ? 0.6 : 0.95;
          // the far dune is dimmer, the near one brighter; lit faces face the sun
          const lit = slope(X, i) < 0 ? 0.22 : -0.04;
          const rip = fract((v - top) * 40 + X * 3) < 0.14 ? 0.2 : 0;
          return clamp([0.08, 0.18, 0.28][i] + lit + rip);
        }
      }
      const d = Math.hypot(X - sunX, v - sunV) / sr;
      if (d < 1) {
        // the classic sunset cut: below the middle, gaps thicken downward
        const k2 = (v - sunV) / sr;
        if (k2 > 0 && fract(k2 * 6) < k2 * 0.6) return sky(v);
        return 0.7;
      }
      return sky(v) + 0.22 * clamp(1 - d / 2.4) ** 2;
    },
    a(u, v) {
      const X = u * A;
      const k = (v - sunV) / sr;
      const cut = k > 0 && fract(k * 6) < k * 0.6;
      return Math.hypot(X - sunX, v - sunV) < sr && v < dune(X, 0) && !cut
        ? SUN_A
        : 0;
    },
  };
};

/** Shared finishing: a path from the lane's landmark to the house, a quiet
 *  patch of sky behind it, and soft edges (top, and left under the copy). */
const settle =
  (make: Make) =>
  (s: number, A: number, p: Plot): Land => {
    const land = make(s, A, p);
    const cy = land.ground - 0.16;
    const at = land.at ?? (() => land.ground);
    const link = land.link;
    const lo = p.lane[0];
    const copy = lo > 0.2;
    const edge = (u: number, v: number) =>
      smooth(v / 0.24) * (copy ? smooth((u - 0.16) / 0.4) ** 1.6 : 1);
    return {
      ...land,
      b(u, v, t) {
        let b = land.b(u, v, t);
        if (v < land.ground) {
          const d = Math.hypot((u - p.u) / (p.hw * 1.2), (v - cy) / 0.24);
          b *= 1 - 0.7 * smooth(clamp(1.3 - d));
        }
        // the path: a lit strip along the ground that widens toward the house
        if (link !== undefined && u > link && u < p.u + p.hw * 0.3) {
          const g = at(u) + 0.006;
          const k = smooth((u - link) / (p.u - p.hw - link));
          if (v > g && v < g + 0.012 + 0.024 * k)
            b = Math.max(b, 0.6 * smooth((u - link) / 0.05));
        }
        return b * edge(u, v);
      },
      a: land.a && ((u, v, t) => (land.a?.(u, v, t) ?? 0) * edge(u, v)),
    };
  };

export const LANDS: Record<
  LandscapeName,
  (seed: number, aspect: number, plot: Plot) => Land
> = {
  farm: settle(farm),
  industry: settle(industry),
  cosmos: settle(cosmos),
  mountains: settle(mountains),
  coast: settle(coast),
  desert: settle(desert),
};
