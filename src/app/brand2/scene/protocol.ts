// Messages between the page and scene.worker.ts. The worker owns every
// landscape canvas (via OffscreenCanvas), so the per-dot work never touches
// the main thread; the page only reports size, visibility and colours.

import type { LandscapeName } from "./landscapes";

export type ToWorker =
  | {
      type: "add";
      id: number;
      canvas: OffscreenCanvas;
      name: LandscapeName;
      seed: number;
      /** css px per dot */
      cell: number;
      fps: number;
      /** start time, so moving parts are mid-motion on the first frame */
      t0: number;
      /** draw one frame and never animate (reduced motion, saveData) */
      still: boolean;
      width: number;
      height: number;
      ink: number;
      accent: number;
    }
  | { type: "size"; id: number; width: number; height: number }
  | { type: "run"; id: number; on: boolean }
  | { type: "remove"; id: number };
