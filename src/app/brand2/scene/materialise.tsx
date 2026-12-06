"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { BODY, HEAD_PATH, NECK } from "@/components/logo";
import { cn } from "@/lib/utils";
import { BAYER4, hash, noise, pack, smooth } from "./engine";
import { useParallax } from "./hero-mark";
import { EYE, HEAD_TURN, SNAKE_VIEW } from "./snake";
import "./scene.css";

const CELL = 3;
const INSET = 0.12; // the overlay bleeds this far past the mark on each side
const LENGTH = 1.6; // seconds of dither resolve
const INK = pack(245, 244, 242);

/**
 * Wraps the crisp mark. Once per session it first resolves out of dithered
 * noise on a canvas (row tearing included), then crossfades to the children.
 */
export function Materialise({
  children,
  className,
  storageKey = "oss-materialised",
}: {
  children: ReactNode;
  className?: string;
  storageKey?: string;
}) {
  const root = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useParallax(root);

  useLayoutEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      sessionStorage.getItem(storageKey)
    )
      return;

    el.dataset.state = "wait";
    const box = el.getBoundingClientRect();
    const cols = Math.max(8, Math.round((box.width * (1 + 2 * INSET)) / CELL));
    const rows = Math.max(8, Math.round((box.height * (1 + 2 * INSET)) / CELL));
    cv.width = cols;
    cv.height = rows;

    // the mark's alpha, drawn once at cell resolution
    const m = new OffscreenCanvas(cols, rows).getContext("2d", {
      willReadFrequently: true,
    });
    if (!m) return;
    const { x, y, w, h } = SNAKE_VIEW;
    const sc = cols / (w * (1 + 2 * INSET));
    m.scale(sc, sc);
    m.translate(-x + w * INSET, -y + h * INSET);
    m.fill(new Path2D(BODY));
    const [nx, ny] = NECK.split(" ").map(Number);
    m.translate(nx, ny);
    m.rotate((HEAD_TURN * Math.PI) / 180);
    m.fill(new Path2D(HEAD_PATH));
    m.globalCompositeOperation = "destination-out";
    m.beginPath();
    m.arc(EYE.x, EYE.y, EYE.r, 0, Math.PI * 2);
    m.fill();
    const alpha = m.getImageData(0, 0, cols, rows).data;

    const image = ctx.createImageData(cols, rows);
    const buf = new Uint32Array(image.data.buffer);
    const frame = (t: number) => {
      const e = smooth(t / LENGTH);
      for (let j = 0; j < rows; j++) {
        const band = Math.floor(j / 5);
        const tear =
          hash(band, Math.floor(t * 9)) > 0.62
            ? Math.round(
                (hash(band, Math.floor(t * 9), 1) - 0.5) *
                  cols *
                  0.22 *
                  (1 - e) ** 2,
              )
            : 0;
        for (let i = 0; i < cols; i++) {
          const sx = i + tear;
          const mk =
            sx >= 0 && sx < cols ? alpha[(j * cols + sx) * 4 + 3] / 255 : 0;
          const win = Math.max(
            0,
            1 - Math.hypot(i / cols - 0.5, j / rows - 0.5) / 0.55,
          );
          const n =
            (noise(i * 0.09 + t * 0.7, j * 0.09 - t * 0.4, 7) - 0.42) * 1.1;
          const g = (hash(i, j, Math.floor(t * 15)) - 0.5) * 0.5;
          const a = mk * (0.12 + 0.88 * e) + (n + g) * (1 - e) * win;
          buf[j * cols + i] = a > BAYER4[j & 3][i & 3] ? INK : 0;
        }
      }
      ctx.putImageData(image, 0, 0);
    };

    let raf = 0;
    let t0 = 0;
    const play = () => {
      el.dataset.state = "play";
      t0 = performance.now();
      const loop = (now: number) => {
        const t = (now - t0) / 1000;
        if (t >= LENGTH) {
          sessionStorage.setItem(storageKey, "1");
          el.dataset.state = "done";
          return;
        }
        frame(t);
        raf = requestAnimationFrame(loop);
      };
      frame(0);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    frame(0);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      // an interrupted play shows the finished mark
      el.dataset.state = "done";
    };
  }, [storageKey]);

  return (
    <span ref={root} className={cn("materialise", className)}>
      <span className="materialise__mark">{children}</span>
      <canvas ref={canvas} aria-hidden className="materialise__canvas" />
    </span>
  );
}
