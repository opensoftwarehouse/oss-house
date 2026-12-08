"use client";

import { useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  createField,
  type Field,
  type Focus,
  pack,
  type SceneName,
  visitSeed,
} from "./engine";
import "./scene.css";

const INK = pack(154, 156, 163);
const SIGNAL = pack(255, 212, 4);
const REACH = 120; // px around the cursor that lift the dots

/** Thin the dots out away from an element's centre (see `Focus`). */
export type FocusOn = Omit<Focus, "x" | "y"> & {
  target: () => Element | null;
};

type Nav = Navigator & { connection?: { saveData?: boolean } };

/** One low-res canvas of procedural dither, scaled up crisp. */
export function DitherScene({
  className,
  cell = 3,
  fps = 15,
  scenes,
  mask = "radial",
  interactive = true,
  floor = 0,
  focus,
}: {
  className?: string;
  /** css px per dot */
  cell?: number;
  fps?: number;
  /** scenes to rotate through; default is all of them */
  scenes?: SceneName[];
  mask?: "radial" | "none";
  /** dots near the cursor light up */
  interactive?: boolean;
  /** dots lit everywhere, 0..1: a texture under the scene */
  floor?: number;
  /** strongest around an element, fading with distance; keep it stable */
  focus?: FocusOn;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const names = scenes?.join();

  useLayoutEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still =
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !!(navigator as Nav).connection?.saveData;
    const seed = visitSeed();
    const list = names ? (names.split(",") as SceneName[]) : undefined;
    const T0 = 3; // already mid-sweep on arrival

    let field: Field;
    let image: ImageData;
    let buf: Uint32Array;
    let t = T0;
    let last = 0;
    let raf = 0;
    let onscreen = true;
    let pointer: { x: number; y: number } | null = null;

    const draw = () => {
      const r = canvas.getBoundingClientRect();
      const glow =
        pointer && interactive
          ? {
              x: (pointer.x - r.left) / cell,
              y: (pointer.y - r.top) / cell,
              r: REACH / cell,
            }
          : undefined;
      field.paint(buf, t, INK, SIGNAL, glow, Math.max(1, Math.round(6 / cell)));
      ctx.putImageData(image, 0, 0);
    };

    const size = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const cols = Math.max(8, Math.round(width / cell));
      const rows = Math.max(8, Math.round(height / cell));
      if (canvas.width === cols && canvas.height === rows && field) return;
      canvas.width = cols;
      canvas.height = rows;
      image = ctx.createImageData(cols, rows);
      buf = new Uint32Array(image.data.buffer);
      const at = focus?.target()?.getBoundingClientRect();
      const box = canvas.getBoundingClientRect();
      field = createField(
        cols,
        rows,
        seed,
        list,
        floor,
        focus && {
          ...focus,
          x: at ? (at.left + at.width / 2 - box.left) / box.width : 0.5,
          y: at ? (at.top + at.height / 2 - box.top) / box.height : 0.5,
        },
      );
      draw();
    };
    size();

    if (still) {
      t = T0 + 6;
      draw();
      const ro = new ResizeObserver(() => {
        size();
        draw();
      });
      ro.observe(canvas);
      return () => ro.disconnect();
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 1000 / fps) return;
      t += Math.min(0.25, (now - last) / 1000);
      last = now;
      draw();
    };
    const run = () => {
      const go = onscreen && !document.hidden;
      if (go && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!go && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const io = new IntersectionObserver(
      ([e]) => {
        onscreen = e.isIntersecting;
        run();
      },
      { rootMargin: "64px" },
    );
    io.observe(canvas);
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const move = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
    };
    const leave = () => {
      pointer = null;
    };
    if (interactive) {
      addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerleave", leave);
    }
    document.addEventListener("visibilitychange", run);
    run();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", run);
    };
  }, [cell, fps, names, interactive, floor, focus]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn("dither-scene", className)}
      data-mask={mask}
    />
  );
}
