"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// A capture printed as an ordered dither (Bayer 4x4, 12 levels) on the
// ground -> ink ramp, with a hint of signal yellow in the warmest highlights.
// Hover, focus or a tap on its card "develops" it: the cell shrinks step by
// step, then the real image fades in. The real <Image> stays in the DOM.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (v) => (v + 0.5) / 16,
);
const LEVELS = 12;
const CONTRAST = 1.05;
const GROUND = [8, 9, 10]; // oklch(0.135 0.003 250)
const INK = [245, 244, 242];
const YELLOW = [250, 204, 20]; // oklch(0.88 0.18 94)
const REST_CELL = 4;
const DEVELOP_CELLS = [3, 2, 1];
const STEP_MS = 70;

function paint(
  img: HTMLImageElement,
  canvas: HTMLCanvasElement,
  cell: number,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = Math.max(1, Math.ceil(canvas.width / cell));
  const h = Math.max(1, Math.ceil(canvas.height / cell));
  const tmp = document.createElement("canvas");
  tmp.width = w;
  tmp.height = h;
  const tctx = tmp.getContext("2d", { willReadFrequently: true });
  if (!tctx) return;
  tctx.drawImage(img, 0, 0, w, h);
  const frame = tctx.getImageData(0, 0, w, h);
  const d = frame.data;
  const top = LEVELS - 1;
  for (let i = 0; i < d.length; i += 4) {
    const p = i / 4;
    const lum = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
    const v = Math.min(1, Math.max(0, (lum - 0.5) * CONTRAST + 0.5));
    const q =
      Math.min(
        top,
        Math.floor(
          v * top + BAYER[(Math.floor(p / w) % 4) * 4 + ((p % w) % 4)],
        ),
      ) / top;
    const warm = Math.min(1, Math.max(0, (d[i] - d[i + 2]) / 85));
    const hint = q > 0.7 ? warm * ((q - 0.7) / 0.3) * 0.85 : 0;
    for (let c = 0; c < 3; c++) {
      const base = GROUND[c] + (INK[c] - GROUND[c]) * q;
      d[i + c] = base + (YELLOW[c] - base) * hint;
    }
    d[i + 3] = 255;
  }
  tctx.putImageData(frame, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tmp, 0, 0, canvas.width, canvas.height);
}

export function DitherShot({
  src,
  width,
  height,
  alt,
  sizes,
  preload,
  className,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  sizes?: string;
  preload?: boolean;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [developed, setDeveloped] = useState(false);
  const failed = useRef(false);

  const draw = useCallback((cell: number) => {
    const img = imgRef.current;
    const canvas = cv.current;
    if (img && canvas && !failed.current) {
      try {
        paint(img, canvas, cell);
      } catch {
        failed.current = true;
        setReady(false);
      }
    }
  }, []);

  const start = useCallback(() => {
    const img = imgRef.current;
    const canvas = cv.current;
    const el = box.current;
    if (!img || !canvas || !el || !img.naturalWidth) return;
    canvas.width = Math.round(el.clientWidth);
    canvas.height = Math.round(el.clientHeight);
    draw(REST_CELL);
    if (!failed.current) setReady(true);
  }, [draw]);

  // image decoded (possibly before hydration), and again whenever it resizes
  useEffect(() => {
    const el = box.current;
    const img = imgRef.current;
    if (!el || !img) return;
    if (img.complete) start();
    let raf = 0;
    let last = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === last) return;
      last = el.clientWidth;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(start);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [start]);

  // develop on hover / focus-within / tap of the card
  useEffect(() => {
    const el = box.current;
    if (!el || !ready) return;
    const host = el.closest<HTMLElement>("[data-dither-host]") ?? el;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    let on = false;
    const develop = (next: boolean) => {
      if (next === on) return;
      on = next;
      window.clearTimeout(timer);
      if (!next) {
        draw(REST_CELL);
        setDeveloped(false);
        return;
      }
      if (reduce.matches) {
        setDeveloped(true);
        return;
      }
      let i = 0;
      const step = () => {
        if (i < DEVELOP_CELLS.length) {
          draw(DEVELOP_CELLS[i++]);
        } else {
          setDeveloped(true);
          return;
        }
        timer = window.setTimeout(step, STEP_MS);
      };
      step();
    };
    const enter = (e: PointerEvent) =>
      e.pointerType !== "touch" && develop(true);
    const leave = (e: PointerEvent) =>
      e.pointerType !== "touch" && develop(false);
    const tap = (e: PointerEvent) => e.pointerType === "touch" && develop(!on);
    const focus = () => develop(true);
    const blur = (e: FocusEvent) => {
      if (!host.contains(e.relatedTarget as Node | null)) develop(false);
    };
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", tap);
    host.addEventListener("focusin", focus);
    host.addEventListener("focusout", blur);
    return () => {
      window.clearTimeout(timer);
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", tap);
      host.removeEventListener("focusin", focus);
      host.removeEventListener("focusout", blur);
    };
  }, [ready, draw]);

  return (
    <div
      ref={box}
      className={cn("dither", className)}
      data-ready={ready || undefined}
      data-developed={developed || undefined}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <Image
        ref={imgRef}
        src={src}
        width={width}
        height={height}
        alt={alt}
        sizes={sizes}
        preload={preload}
        className="shot-img"
        onLoad={start}
        onError={() => {
          failed.current = true;
          setReady(false);
        }}
      />
      <canvas ref={cv} className="dither-cv" aria-hidden />
    </div>
  );
}
