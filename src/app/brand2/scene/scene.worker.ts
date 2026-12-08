// Renders every landscape canvas off the main thread. One worker per page
// holds all of them; each paints on its own timer at its own fps, only while
// the page says it is visible.

import { BAYER4, BAYER8 } from "./engine";
import { LANDS, type Land, plotFor } from "./landscapes";
import type { ToWorker } from "./protocol";

type Entry = {
  ctx: OffscreenCanvasRenderingContext2D;
  make: (aspect: number, width: number) => Land;
  cell: number;
  fps: number;
  still: boolean;
  t: number;
  width: number;
  cols: number;
  rows: number;
  image: ImageData | null;
  buf: Uint32Array | null;
  land: Land | null;
  ink: number;
  accent: number;
  running: boolean;
  timer: ReturnType<typeof setTimeout> | undefined;
  last: number;
};

const entries = new Map<number, Entry>();

function resize(e: Entry, width: number, height: number) {
  const cols = Math.max(8, Math.round(width / e.cell));
  const rows = Math.max(8, Math.round(height / e.cell));
  if (cols === e.cols && rows === e.rows && e.image && width === e.width)
    return;
  e.width = width;
  e.cols = cols;
  e.rows = rows;
  e.ctx.canvas.width = cols;
  e.ctx.canvas.height = rows;
  e.image = e.ctx.createImageData(cols, rows);
  e.buf = new Uint32Array(e.image.data.buffer);
  e.land = e.make(cols / rows, width);
}

function draw(e: Entry) {
  const { land, buf, image, cols, rows, t, ink, accent } = e;
  if (!land || !buf || !image) return;
  for (let j = 0; j < rows; j++) {
    const v = (j + 0.5) / rows;
    for (let i = 0; i < cols; i++) {
      const u = (i + 0.5) / cols;
      const o = j * cols + i;
      if ((land.a?.(u, v, t) ?? 0) > BAYER4[j & 3][i & 3]) buf[o] = accent;
      else buf[o] = land.b(u, v, t) > BAYER8[j & 7][i & 7] ? ink : 0;
    }
  }
  e.ctx.putImageData(image, 0, 0);
}

function tick(id: number) {
  const e = entries.get(id);
  if (!e?.running) return;
  const now = performance.now();
  e.t += Math.min(0.25, (now - e.last) / 1000);
  e.last = now;
  draw(e);
  // schedule from the start of this frame, so the rate holds near fps
  const spent = performance.now() - now;
  e.timer = setTimeout(() => tick(id), Math.max(0, 1000 / e.fps - spent));
}

function setRunning(id: number, on: boolean) {
  const e = entries.get(id);
  if (!e || e.still) return;
  if (on && !e.running) {
    e.running = true;
    e.last = performance.now();
    e.timer = setTimeout(() => tick(id), 1000 / e.fps);
  } else if (!on && e.running) {
    e.running = false;
    clearTimeout(e.timer);
  }
}

self.onmessage = (event: MessageEvent<ToWorker>) => {
  const m = event.data;
  switch (m.type) {
    case "add": {
      const ctx = m.canvas.getContext("2d");
      if (!ctx) return;
      const e: Entry = {
        ctx,
        make: (aspect, width) => LANDS[m.name](m.seed, aspect, plotFor(width)),
        cell: m.cell,
        fps: m.fps,
        still: m.still,
        t: m.t0,
        width: 0,
        cols: 0,
        rows: 0,
        image: null,
        buf: null,
        land: null,
        ink: m.ink,
        accent: m.accent,
        running: false,
        timer: undefined,
        last: 0,
      };
      entries.set(m.id, e);
      resize(e, m.width, m.height);
      draw(e);
      return;
    }
    case "size": {
      const e = entries.get(m.id);
      if (!e) return;
      resize(e, m.width, m.height);
      draw(e);
      return;
    }
    case "run":
      setRunning(m.id, m.on);
      return;
    case "remove": {
      const e = entries.get(m.id);
      if (e) clearTimeout(e.timer);
      entries.delete(m.id);
      return;
    }
  }
};
