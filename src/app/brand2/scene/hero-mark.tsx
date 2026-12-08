"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { DitherScene, type FocusOn } from "./dither-scene";
import { Snake } from "./snake";
import "./scene.css";

/** the snake sits behind the cursor by up to 10px x / 8px y, the field a third as much the other way */
export function useParallax(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    const step = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--lx", `${(x * 10).toFixed(2)}px`);
      el.style.setProperty("--ly", `${(y * 8).toFixed(2)}px`);
      raf =
        Math.abs(tx - x) + Math.abs(ty - y) > 0.002
          ? requestAnimationFrame(step)
          : 0;
    };
    const aim = (nx: number, ny: number) => {
      tx = nx;
      ty = ny;
      if (!raf) raf = requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const k = (v: number) => Math.max(-1, Math.min(1, v));
      aim(
        k((e.clientX - r.left - r.width / 2) / (innerWidth / 2)),
        k((e.clientY - r.top - r.height / 2) / (innerHeight / 2)),
      );
    };
    const leave = () => aim(0, 0);
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [root]);
}

/** Hero right column: the crisp snake; the dither field behind it is HeroField. */
export function HeroMark({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useParallax(ref);
  return (
    <div ref={ref} className={cn("hero-mark", className)}>
      <Snake className="hero-mark__snake" />
    </div>
  );
}

// strongest (brightest) at the snake, fainter with distance but present over the
// whole hero; it only dissolves into the next section at the bottom
const AROUND_MARK: FocusOn = {
  target: () => document.querySelector(".hero-mark"),
  r: 0.45,
  min: 0.1,
  fade: 0.22,
};

/** Hero backdrop: ONE full-bleed scene (shared seed, clock and rotation), bright
 *  around the snake and faint everywhere else. Coarser dots on small screens keep it light. */
export function HeroField() {
  const [cell, setCell] = useState(4);
  useEffect(() => {
    setCell(matchMedia("(max-width: 767px)").matches ? 6 : 4);
  }, []);
  return (
    <DitherScene
      className="hero-field"
      scenes={["topo", "mesh"]}
      cell={cell}
      fps={10}
      mask="none"
      interactive={false}
      floor={0.12}
      focus={AROUND_MARK}
    />
  );
}
