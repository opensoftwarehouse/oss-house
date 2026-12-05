"use client";

import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { t } from "@/i18n/generated";
import { Shot } from "./_shared/shot";
import "./highlights.css";
import type { Project } from "./projects";

type Labels = typeof t.app.brand2;

const MAX = 5;
const SWAP_OUT = 200;

// cal.com's step accordion: one row open at a time, a ring traced along its
// border says how long until the next. Duration follows the copy length.
const duration = (text: string) =>
  Math.min(7500, Math.max(6000, 4200 + text.length * 25));

function useReducedMotion() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(q.matches);
    sync();
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, []);
  return still;
}

function Out({ href, children }: { href: string; children: string }) {
  return (
    <a href={href}>
      {children}
      <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden />
    </a>
  );
}

export function Highlights({
  projects,
  labels,
}: {
  projects: Project[];
  labels: Labels;
}) {
  const id = useId();
  const rows = projects.slice(0, MAX);
  const root = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(0);
  const [out, setOut] = useState(false);
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [held, setHeld] = useState(false);
  const C = labels.common;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0.35 },
    );
    seen.observe(el);
    const vis = () => setHidden(document.hidden);
    vis();
    document.addEventListener("visibilitychange", vis);
    return () => {
      seen.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  // the frame fades out, swaps its content, then fades in
  useEffect(() => {
    if (at === shown) return;
    if (still) {
      setShown(at);
      return;
    }
    setOut(true);
    const timer = window.setTimeout(() => {
      setShown(at);
      setOut(false);
    }, SWAP_OUT);
    return () => window.clearTimeout(timer);
  }, [at, shown, still]);

  if (rows.length === 0) return null;
  const running = !still && onScreen && !hidden && !near && !held;
  const current = rows[shown] ?? rows[0];

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover and focus only pause the autoplay
    <div
      ref={root}
      className="hl"
      onPointerEnter={(e) => e.pointerType === "mouse" && setNear(true)}
      onPointerLeave={() => setNear(false)}
      onFocus={(e) => setHeld(e.target.matches(":focus-visible"))}
      onBlur={() => setHeld(false)}
    >
      <ul className="hl-list">
        {rows.map((p, i) => {
          const open = i === at;
          const what = labels.projects[p.id].what;
          return (
            <li
              key={p.id}
              className="hl-row"
              data-open={open || undefined}
              data-running={(open && running) || undefined}
            >
              {open && !still && (
                <svg className="hl-ring" aria-hidden>
                  <rect
                    pathLength={1}
                    rx={11.25}
                    style={{ animationDuration: `${duration(what)}ms` }}
                    onAnimationEnd={() => setAt((at + 1) % rows.length)}
                  />
                </svg>
              )}
              <h3 className="hl-title">
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`${id}-${p.id}`}
                  onClick={() => setAt(i)}
                >
                  <span className="hl-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {p.name}
                </button>
              </h3>
              <section
                id={`${id}-${p.id}`}
                className="hl-panel"
                aria-label={p.name}
                inert={!open}
              >
                <div className="hl-panel-in">
                  <p className="hl-what">{what}</p>
                  <p className="hl-links">
                    {p.site && <Out href={p.site}>{C.site}</Out>}
                    {p.private ? (
                      <span>{C.private}</span>
                    ) : (
                      <Out href={`https://github.com/${p.repo}`}>
                        {C.source}
                      </Out>
                    )}
                  </p>
                  <div className="hl-plate is-inline">
                    <Shot p={p} sizes="(min-width: 640px) 560px, 90vw" />
                  </div>
                </div>
              </section>
            </li>
          );
        })}
      </ul>
      <div className="hl-plate is-side" aria-hidden>
        <div className="hl-swap" data-out={out || undefined}>
          <Shot p={current} sizes="(min-width: 1024px) 640px, 0px" />
        </div>
      </div>
    </div>
  );
}

// 0.security's install line, here the clone of this very site.
export function CloneLine({ labels }: { labels: Labels }) {
  const command = "git clone https://github.com/opensoftwarehouse/oss-house";
  const [done, setDone] = useState(false);
  return (
    <div className="ob-clone">
      <code>$ {command}</code>
      <button
        type="button"
        onClick={async () => {
          // the clipboard is missing on plain http and can be refused; then
          // the command stays on screen to copy by hand
          try {
            await navigator.clipboard.writeText(command);
          } catch {
            return;
          }
          setDone(true);
          window.setTimeout(() => setDone(false), 1600);
        }}
      >
        {done ? (
          <Check className="size-3.5" strokeWidth={2} aria-hidden />
        ) : (
          <Copy className="size-3.5" strokeWidth={2} aria-hidden />
        )}
        {done ? labels.page.copied : labels.page.clone}
      </button>
    </div>
  );
}
