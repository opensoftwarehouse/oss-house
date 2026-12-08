"use client";

// The page side of scene.worker.ts: one worker for every landscape canvas on
// the page, created on first use. A canvas can hand its control to the
// worker only once, so a remount of the same element (React StrictMode,
// a fast re-render) keeps its worker entry instead of transferring again.

import type { LandscapeName } from "./landscapes";
import type { ToWorker } from "./protocol";

let worker: Worker | null = null;
let nextId = 1;
const byCanvas = new WeakMap<
  HTMLCanvasElement,
  { id: number; drop?: ReturnType<typeof setTimeout> }
>();

function send(message: ToWorker, transfer?: Transferable[]) {
  worker?.postMessage(message, transfer ?? []);
}

/** A dot colour from a CSS variable written as "r g b", packed
 *  little-endian RGBA as ImageData expects. */
function cssColour(el: Element, name: string, fallback: number) {
  const v = getComputedStyle(el).getPropertyValue(name).trim().split(/\s+/);
  if (v.length !== 3) return fallback;
  return ((255 << 24) | (+v[2] << 16) | (+v[1] << 8) | +v[0]) >>> 0;
}

export const supported = () =>
  typeof Worker !== "undefined" &&
  "transferControlToOffscreen" in HTMLCanvasElement.prototype;

export type SceneHandle = {
  size(width: number, height: number): void;
  run(on: boolean): void;
  dispose(): void;
};

export function mountScene(
  canvas: HTMLCanvasElement,
  scene: { name: LandscapeName; seed: number },
  options: { cell: number; fps: number; t0: number; still: boolean },
): SceneHandle {
  worker ??= new Worker(new URL("./scene.worker.ts", import.meta.url), {
    type: "module",
  });
  const { width, height } = canvas.getBoundingClientRect();
  let entry = byCanvas.get(canvas);
  if (entry) {
    // same element back within the grace period: keep its worker entry
    clearTimeout(entry.drop);
    send({ type: "size", id: entry.id, width, height });
  } else {
    entry = { id: nextId++ };
    byCanvas.set(canvas, entry);
    const offscreen = canvas.transferControlToOffscreen();
    send(
      {
        type: "add",
        id: entry.id,
        canvas: offscreen,
        ...scene,
        ...options,
        width,
        height,
        ink: cssColour(canvas, "--dither-ink", 0xffa39c9a),
        accent: cssColour(canvas, "--dither-accent", 0xff04d4ff),
      },
      [offscreen],
    );
  }
  const { id } = entry;
  return {
    size: (w, h) => send({ type: "size", id, width: w, height: h }),
    run: (on) => send({ type: "run", id, on }),
    dispose: () => {
      send({ type: "run", id, on: false });
      const current = byCanvas.get(canvas);
      if (current)
        current.drop = setTimeout(() => {
          byCanvas.delete(canvas);
          send({ type: "remove", id });
        }, 1000);
    },
  };
}
