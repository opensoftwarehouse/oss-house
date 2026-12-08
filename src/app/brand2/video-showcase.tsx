"use client";

import { Play } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { Video } from "./videos";
import "./video-showcase.css";

const SWAP_OUT = 200;

export type ShowcaseItem = { id: string; name: string; what: string } & Video;

type Conn = Navigator & { connection?: { saveData?: boolean } };

/**
 * 0.security's lazy MP4 in a chrome-less frame, with cal.com's scene swap and
 * progress. Each clip plays once and hands over to the next; a thin bar per
 * item follows the video's own clock. Nothing loads until the section is near
 * the viewport; it pauses off-screen and in a hidden tab; reduced motion and
 * Save-Data get the poster and a play button instead of autoplay.
 */
export function VideoShowcase({
  items,
  labels,
}: {
  items: ShowcaseItem[];
  labels: { play: string; pick: string };
}) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(0);
  const [out, setOut] = useState(false);
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [still, setStill] = useState(false);
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () =>
      setStill(q.matches || !!(navigator as Conn).connection?.saveData);
    sync();
    q.addEventListener("change", sync);
    const lazy = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setNear(true),
      { rootMargin: "300px 0px" },
    );
    const seen = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0.25 },
    );
    lazy.observe(el);
    seen.observe(el);
    const vis = () => setHidden(document.hidden);
    vis();
    document.addEventListener("visibilitychange", vis);
    return () => {
      q.removeEventListener("change", sync);
      lazy.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  // the scene fades out, swaps, then fades in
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

  const current = items[shown] ?? items[0];
  const loaded = near && (!still || asked);
  const playing = loaded && onScreen && !hidden && !out && (!still || asked);

  // a new clip starts with empty bars
  // biome-ignore lint/correctness/useExhaustiveDependencies: `shown` is the trigger
  useEffect(() => {
    for (const bar of bars.current) bar?.style.setProperty("--p", "0");
  }, [shown]);

  // `shown` remounts the <video> (key), so the effect must run again
  // biome-ignore lint/correctness/useExhaustiveDependencies: see above
  useEffect(() => {
    const v = video.current;
    if (!v || !loaded) return;
    if (!playing) {
      v.pause();
      return;
    }
    if (v.ended) v.currentTime = 0;
    v.play().catch(() => {});
  }, [playing, loaded, shown]);

  // the bar of the open item follows the clip's clock
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      const v = video.current;
      const bar = bars.current[shown];
      if (v && bar && v.duration > 0) {
        const p = Math.min(1, v.currentTime / v.duration);
        bar.style.setProperty("--p", p.toFixed(4));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, shown]);

  if (!current) return null;
  const single = items.length === 1;

  return (
    <div ref={root} className="vs">
      <div className="vs-box">
        <div
          className="vs-frame"
          style={
            {
              aspectRatio: `${items[0].w} / ${items[0].h}`,
              "--ar": items[0].w / items[0].h,
            } as CSSProperties
          }
        >
          <div className="vs-stage" data-out={out || undefined}>
            <video
              ref={video}
              key={current.id}
              className="vs-video"
              src={loaded ? current.src : undefined}
              poster={current.poster}
              width={current.w}
              height={current.h}
              muted
              playsInline
              loop={single}
              preload={loaded ? "auto" : "none"}
              aria-label={current.name}
              onEnded={() => {
                if (still) {
                  setAsked(false);
                  return;
                }
                if (!single) setAt((shown + 1) % items.length);
              }}
            />
          </div>
          {still && !asked && (
            <button
              type="button"
              className="vs-play"
              onClick={() => setAsked(true)}
              aria-label={`${labels.play}: ${current.name}`}
            >
              <Play
                className="size-5"
                strokeWidth={2}
                fill="currentColor"
                aria-hidden
              />
            </button>
          )}
        </div>
      </div>
      {!single && (
        <ul className="vs-list" aria-label={labels.pick}>
          {items.map((it, i) => (
            <li key={it.id} style={{ "--n": i } as CSSProperties}>
              <button
                type="button"
                className="vs-item"
                aria-current={i === at || undefined}
                onClick={() => {
                  setAt(i);
                  if (still) setAsked(true);
                }}
              >
                <span
                  className="vs-bar"
                  aria-hidden
                  ref={(el) => {
                    bars.current[i] = el;
                  }}
                />
                <b>{it.name}</b>
                <span>{it.what}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
