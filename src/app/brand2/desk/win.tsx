"use client";

import { Copy, Minus, Plus, Square, X } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { AppId, Os } from "./apps";

/** Where a window sits before it is dragged, as a share of the desk. */
export type Slot = { l: string; t: string; w: string; h: string };

export type WinProps = {
  app: AppId;
  label: string;
  os: Os;
  st: "open" | "min";
  max: boolean;
  top: boolean;
  x: number;
  y: number;
  z: number;
  slot: Slot;
  /** already there on load: no opening animation */
  instant: boolean;
  /** bumps when the window should take focus (dock, icon, command) */
  kick: number;
  dockIcon: () => HTMLElement | null;
  text: { min: string; max: string; restore: string; close: string };
  onFocus: () => void;
  onMin: () => void;
  onMax: () => void;
  onClose: () => void;
  onMove: (x: number, y: number) => void;
  onEsc: () => void;
};

const MOBILE = "(max-width: 768px)";
const ANIM = 520; // a little over the 450ms of the css transition

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/**
 * One window of the desktop: the frame, the title bar (drag, double-click to
 * maximize) and the controls of the visitor's system. Movement is transforms
 * only: the drag writes --x/--y straight to the element and commits on release.
 */
export function Win({
  w,
  bar,
  children,
}: {
  w: WinProps;
  /** replaces the plain title, e.g. the browser's tabs */
  bar?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [entered, setEntered] = useState(w.instant);
  const st = entered ? w.st : "min";
  const timer = useRef(0);
  const first = useRef(true);
  const done = useRef(0);

  // the window grows out of, and shrinks into, its dock icon
  // biome-ignore lint/correctness/useExhaustiveDependencies: measured when the state flips, not on every move
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // before anything forces a style recalc, so the change is seen with it
    if (first.current) {
      first.current = false;
    } else {
      el.dataset.anim = "";
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => delete el.dataset.anim, ANIM);
    }
    const icon = w.dockIcon()?.getBoundingClientRect();
    const desk = (
      el.offsetParent as HTMLElement | null
    )?.getBoundingClientRect();
    if (icon && desk) {
      const dx = w.max ? 0 : w.x;
      const dy = w.max ? 0 : w.y;
      el.style.setProperty(
        "--ox",
        `${icon.left + icon.width / 2 - desk.left - el.offsetLeft - dx}px`,
      );
      el.style.setProperty(
        "--oy",
        `${icon.top + icon.height / 2 - desk.top - el.offsetTop - dy}px`,
      );
    }
  }, [st]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (entered) return;
    let a = requestAnimationFrame(() => {
      a = requestAnimationFrame(() => setEntered(true));
    });
    return () => cancelAnimationFrame(a);
  }, [entered]);

  // focus moves into the window when it is opened
  useEffect(() => {
    if (!entered || !w.kick || done.current === w.kick) return;
    done.current = w.kick;
    const id = requestAnimationFrame(() => {
      const el = ref.current;
      (el?.querySelector<HTMLElement>("[data-autofocus]") ?? el)?.focus({
        preventScroll: true,
      });
    });
    return () => cancelAnimationFrame(id);
  }, [entered, w.kick]);

  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (
      !el ||
      e.button !== 0 ||
      e.pointerType !== "mouse" ||
      w.max ||
      matchMedia(MOBILE).matches ||
      (e.target as HTMLElement).closest("button,a,input,[role=tab]")
    )
      return;
    const d = (el.offsetParent as HTMLElement).getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const sx = e.clientX;
    const sy = e.clientY;
    // the whole window stays inside the desk
    const lo = { x: w.x - (r.left - d.left), y: w.y - (r.top - d.top) };
    const hi = { x: w.x + (d.right - r.right), y: w.y + (d.bottom - r.bottom) };
    const at = { x: w.x, y: w.y };
    const clamp = (v: number, a: number, b: number) =>
      Math.min(Math.max(v, a), Math.max(a, b));
    el.dataset.drag = "";
    const move = (ev: globalThis.PointerEvent) => {
      at.x = clamp(w.x + ev.clientX - sx, lo.x, hi.x);
      at.y = clamp(w.y + ev.clientY - sy, lo.y, hi.y);
      el.style.setProperty("--x", `${at.x}px`);
      el.style.setProperty("--y", `${at.y}px`);
    };
    const up = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      delete el.dataset.drag;
      w.onMove(at.x, at.y);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    e.preventDefault();
  };

  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape" && !e.defaultPrevented) w.onEsc();
  };

  const T = w.text;
  const lights = (
    <span className="os-lights">
      <button type="button" aria-label={T.close} onClick={w.onClose}>
        <X strokeWidth={3} aria-hidden />
      </button>
      <button type="button" aria-label={T.min} onClick={w.onMin}>
        <Minus strokeWidth={3} aria-hidden />
      </button>
      <button
        type="button"
        aria-label={w.max ? T.restore : T.max}
        onClick={w.onMax}
      >
        <Plus strokeWidth={3} aria-hidden />
      </button>
    </span>
  );
  const ctl = (
    <span className="os-ctl">
      <button type="button" aria-label={T.min} onClick={w.onMin}>
        <Minus strokeWidth={1.5} aria-hidden />
      </button>
      <button
        type="button"
        aria-label={w.max ? T.restore : T.max}
        onClick={w.onMax}
      >
        {w.max ? (
          <Copy strokeWidth={1.5} aria-hidden />
        ) : (
          <Square strokeWidth={1.5} aria-hidden />
        )}
      </button>
      <button type="button" data-x aria-label={T.close} onClick={w.onClose}>
        <X strokeWidth={1.5} aria-hidden />
      </button>
    </span>
  );

  const style: Vars = {
    "--l": w.slot.l,
    "--t": w.slot.t,
    "--w": w.slot.w,
    "--h": w.slot.h,
    "--x": `${w.x}px`,
    "--y": `${w.y}px`,
    "--z": w.z,
  };

  return (
    <section
      ref={ref}
      className="os-win"
      role="dialog"
      aria-modal="false"
      aria-label={w.label}
      tabIndex={-1}
      data-app={w.app}
      data-os={w.os}
      data-st={st}
      data-max={w.max || undefined}
      data-top={(w.top && st === "open") || undefined}
      inert={st === "min"}
      style={style}
      onPointerDownCapture={w.onFocus}
      onKeyDown={key}
    >
      {/* the title bar is a pointer affordance: the buttons inside do the same by keyboard */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: drag handle */}
      <div
        className="os-title"
        data-tabs={bar ? "" : undefined}
        onPointerDown={drag}
        onDoubleClick={(e) => {
          if (!(e.target as HTMLElement).closest("button,a,input,[role=tab]"))
            w.onMax();
        }}
      >
        {w.os === "mac" && lights}
        {bar ?? <span className="os-name">{w.label}</span>}
        {w.os === "windows" && ctl}
      </div>
      <div className="os-body">{children}</div>
    </section>
  );
}
