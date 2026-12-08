"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { HEAD_PATH } from "@/components/logo";
import { EYE } from "../scene/snake";

type Step = { key: string; title: string; body: string };

// Two drawings of the same route: a wide S across the screen, and a tall one
// for phones. `at` is where each step sits, as a share of the path's length;
// `s` scales the logo's 32-unit body so it reads the same on both.
const LAYOUTS = {
  wide: {
    w: 1200,
    h: 640,
    s: 1,
    d: "M40 150C260 100 300 540 500 520S700 120 860 150S1060 560 1160 470",
    at: [0.2, 0.52, 0.84],
  },
  tall: {
    w: 400,
    h: 1000,
    s: 0.62,
    d: "M200 40C380 150 30 270 200 400S380 640 200 740S40 900 200 960",
    at: [0.24, 0.55, 0.86],
  },
} as const;
type Layout = keyof typeof LAYOUTS;

// how much of the gap to the scroll target the head closes per frame: the
// snake trails the wheel a little instead of jumping with it
const FOLLOW = 0.1;
const END = 0.97;

/**
 * "How we work" as a pinned scene: the section holds still while scrolling
 * draws the snake's body along its route. Each step lights up as the head
 * passes it, the tongue flicks at every stop, and the route ends at the
 * contact button. Reduced motion shows the finished drawing.
 */
export function SnakeStory({
  idx,
  title,
  hint,
  steps,
  cta,
}: {
  idx: string;
  title: string;
  hint: string;
  steps: Step[];
  cta: { label: string; href: string };
}) {
  const root = useRef<HTMLElement>(null);
  const route = useRef<SVGPathElement>(null);
  const body = useRef<SVGPathElement>(null);
  const head = useRef<SVGGElement>(null);
  // unknown until the first client render, so no wrong drawing flashes in
  const [layout, setLayout] = useState<Layout | null>(null);
  // tagged with the layout they were measured on: after a switch, the old
  // ones are not drawn on the new stage for a frame
  const [stops, setStops] = useState<{
    layout: Layout;
    pts: { x: number; y: number }[];
  } | null>(null);
  // progress survives a layout switch (rotating a phone keeps your place)
  const progress = useRef(0);
  const [reached, setReached] = useState(0);
  const [started, setStarted] = useState(false);
  const L = LAYOUTS[layout ?? "wide"];
  const pts = stops && stops.layout === layout ? stops.pts : [];

  useEffect(() => {
    const mq = matchMedia("(min-width: 900px)");
    const pick = () => setLayout(mq.matches ? "wide" : "tall");
    pick();
    mq.addEventListener("change", pick);
    return () => mq.removeEventListener("change", pick);
  }, []);

  useEffect(() => {
    const el = root.current;
    const path = route.current;
    if (!layout || !el || !path) return;
    const { at } = LAYOUTS[layout];
    const len = path.getTotalLength();
    setStops({
      layout,
      pts: at.map((f) => {
        const p = path.getPointAtLength(f * len);
        return { x: p.x, y: p.y };
      }),
    });

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cur = still ? 1 : progress.current;
    let raf = 0;
    let last = 0;
    let lastReached = -1;
    let lastStarted = false;

    const target = () => {
      const r = el.getBoundingClientRect();
      const run = r.height - innerHeight;
      return Math.min(1, Math.max(0, -r.top / run));
    };
    const draw = () => {
      progress.current = cur;
      // one unit in, so the head always has a direction to face
      const d = Math.max(1, cur * len);
      body.current?.setAttribute("stroke-dasharray", `${d} ${len}`);
      const a = path.getPointAtLength(d);
      const b = path.getPointAtLength(Math.max(0, d - 1));
      const deg = (Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI;
      head.current?.setAttribute(
        "transform",
        `translate(${a.x} ${a.y}) rotate(${deg})`,
      );
      const n =
        at.filter((f) => cur >= f - 0.005).length + (cur >= END ? 1 : 0);
      if (n !== lastReached) {
        lastReached = n;
        setReached(n);
      }
      const s = cur > 0.02;
      if (s !== lastStarted) {
        lastStarted = s;
        setStarted(s);
      }
    };
    // finished drawing, no loop
    if (still) {
      draw();
      return;
    }
    const tick = (now: number) => {
      const t = target();
      // FOLLOW is per 60Hz frame; scaled by the real frame time so a 120Hz
      // screen doesn't make the snake twice as eager
      const dt = last ? Math.min(64, now - last) : 16.7;
      last = now;
      cur += (t - cur) * (1 - (1 - FOLLOW) ** (dt / 16.7));
      if (Math.abs(t - cur) < 0.0005) cur = t;
      draw();
      raf = requestAnimationFrame(tick);
    };
    // the loop only runs while the scene is near the viewport
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    draw();
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [layout]);

  const done = reached > steps.length;
  const current = steps[Math.min(reached, steps.length) - 1];
  const pos = (p: { x: number; y: number }) =>
    ({
      left: `${(p.x / L.w) * 100}%`,
      top: `${(p.y / L.h) * 100}%`,
    }) as CSSProperties;

  return (
    <section
      ref={root}
      className="lab-snake"
      aria-labelledby="lab-snake-h"
      data-layout={layout}
      data-done={done ? "" : undefined}
    >
      <div className="lab-snake-pin">
        <div className="lab-snake-head">
          <span className="ob-idx">{idx}</span>
          <h2 id="lab-snake-h" className="ob-h2">
            {title}
          </h2>
          <span className="lab-snake-hint" data-gone={started ? "" : undefined}>
            {hint} ↓
          </span>
        </div>

        <div className="lab-snake-fit">
          {layout && (
            <div
              className="lab-snake-stage"
              style={{ "--r": L.w / L.h } as CSSProperties}
            >
              <svg viewBox={`0 0 ${L.w} ${L.h}`} aria-hidden>
                <path
                  ref={route}
                  d={L.d}
                  className="lab-snake-route"
                  strokeWidth={2 / L.s}
                />
                <path
                  ref={body}
                  d={L.d}
                  className="lab-snake-body"
                  strokeWidth={32 * L.s}
                  strokeDasharray="0 1"
                />
                {pts.map((p, i) => (
                  <circle
                    key={steps[i].key}
                    cx={p.x}
                    cy={p.y}
                    r={9 * L.s + 3}
                    className="lab-snake-stop"
                    data-on={reached > i ? "" : undefined}
                  />
                ))}
                <g ref={head}>
                  <g transform={`scale(${L.s})`}>
                    {/* re-mounted at every stop so the flick plays again */}
                    <path
                      key={reached}
                      className="lab-snake-tongue"
                      d="M44 0H60M60 0L68 -6M60 0L68 6"
                    />
                    <path d={HEAD_PATH} className="lab-snake-skull" />
                    <circle
                      cx={EYE.x}
                      cy={EYE.y}
                      r={EYE.r}
                      fill="var(--background)"
                    />
                    <circle
                      cx={EYE.x}
                      cy={EYE.y}
                      r={EYE.r - 2.5}
                      fill="var(--ob-yellow)"
                    />
                  </g>
                </g>
              </svg>

              {layout === "wide" &&
                pts.map((p, i) => (
                  <article
                    key={steps[i].key}
                    className="lab-snake-card"
                    style={pos(p)}
                    data-side={p.y > L.h / 2 ? "above" : "below"}
                    data-on={reached > i ? "" : undefined}
                  >
                    <span className="ob-idx">0{i + 1}</span>
                    <h3>{steps[i].title}</h3>
                    <p>{steps[i].body}</p>
                  </article>
                ))}
              {layout === "wide" && pts.length > 0 && (
                <a
                  href={cta.href}
                  className="ob-btn lab-snake-cta"
                  style={pos({ x: 1160, y: 470 })}
                  tabIndex={done ? undefined : -1}
                >
                  {cta.label}
                </a>
              )}
            </div>
          )}
        </div>

        {layout === "tall" && (
          <div className="lab-snake-panel" aria-live="polite">
            {done ? (
              <a href={cta.href} className="ob-btn">
                {cta.label}
              </a>
            ) : current ? (
              <article key={current.key} className="lab-snake-card" data-on="">
                <span className="ob-idx">0{steps.indexOf(current) + 1}</span>
                <h3>{current.title}</h3>
                <p>{current.body}</p>
              </article>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
