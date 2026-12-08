"use client";

import { type RefObject, useLayoutEffect } from "react";
import { mountScene, supported } from "./host";
import type { LandscapeName } from "./landscapes";

type Nav = Navigator & { connection?: { saveData?: boolean } };

/**
 * Hands a canvas to the scene worker and keeps it told: its size and whether
 * it is worth drawing (on screen, tab visible). The scene is read once per
 * mount: callers that change it remount the canvas (a `key`).
 */
export function useWorkerScene(
  ref: RefObject<HTMLCanvasElement | null>,
  scene: { name: LandscapeName; seed: number },
  options: { cell: number; fps: number; t0: number },
) {
  const { cell, fps, t0 } = options;
  // biome-ignore lint/correctness/useExhaustiveDependencies: the scene is read once per mount, see above
  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas || !supported()) return;
    const still =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !!(navigator as Nav).connection?.saveData;
    const handle = mountScene(canvas, scene, { cell, fps, t0, still });

    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      handle.size(width, height);
    });
    ro.observe(canvas);
    if (still) {
      return () => {
        ro.disconnect();
        handle.dispose();
      };
    }

    let onscreen = true;
    const run = () => handle.run(onscreen && !document.hidden);
    const io = new IntersectionObserver(
      ([e]) => {
        onscreen = e.isIntersecting;
        run();
      },
      { rootMargin: "64px" },
    );
    io.observe(canvas);
    document.addEventListener("visibilitychange", run);
    run();
    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
      handle.dispose();
    };
  }, [ref, cell, fps, t0]);
}
