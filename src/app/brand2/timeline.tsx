"use client";

import { type ReactNode, useEffect, useRef } from "react";

// A tiny scene clock. Descendants with data-at="<ms>" get data-on="" once the
// loop passes that time. The root carries data-live (engine running; before
// that the content is the static end state) and data-out (last 700ms, plus
// 500ms after the reset: the body fades while items snap back). CSS does the
// visuals.
// Runs only while 40% visible and the tab is shown; reduced motion = all on.
export function Timeline({
  loop = 9200,
  className,
  children,
}: {
  loop?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const items = Array.from(
      root.querySelectorAll<HTMLElement>("[data-at]"),
      (el) => ({ el, at: Number(el.dataset.at) || 0 }),
    );
    const setAll = (on: boolean) => {
      for (const { el } of items) el.toggleAttribute("data-on", on);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAll(true);
      return;
    }
    root.dataset.live = "";
    setAll(false);

    let t = 0;
    let last = 0;
    let raf = 0;
    let inView = false;
    let running = false;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      t += Math.min(now - last, 100);
      last = now;
      if (t >= loop) {
        // items reset unseen under the faded body; hold the fade a beat
        t = -500;
        setAll(false);
        return;
      }
      root.toggleAttribute("data-out", t < 0 || t >= loop - 700);
      for (const { el, at } of items) {
        if (t >= at && !el.hasAttribute("data-on"))
          el.setAttribute("data-on", "");
      }
    };
    const sync = () => {
      const want = inView && !document.hidden;
      if (want === running) return;
      running = want;
      if (want) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else {
        cancelAnimationFrame(raf);
      }
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { threshold: 0.4 },
    );
    io.observe(root);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(raf);
    };
  }, [loop]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
