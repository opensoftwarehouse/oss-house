"use client";

import { ArrowUpRight, Lock } from "lucide-react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import "./project-index.css";

export type IndexRow = {
  id: string;
  group: "house" | "pair" | "solo";
  name: string;
  what: string;
  meta: string;
  stars: number;
  /** null while the repo is private */
  href: string | null;
  avatars: ReactNode;
  preview: ReactNode;
};

type Labels = {
  filter: string;
  all: string;
  groups: Record<IndexRow["group"], string>;
  source: string;
  private: string;
  stars: string;
};

const GROUPS = ["house", "pair", "solo"] as const;
const PREVIEW_W = 320;
const LERP = 0.15;
const OUT_MS = 140;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
type Filter = "all" | IndexRow["group"];
const OPTIONS: Filter[] = ["all", ...GROUPS];

/**
 * Every project as an editorial index. On a mouse, the hovered row shows its
 * capture in a card that trails the cursor; touch and reduced motion get no
 * trailing (touch gets no card at all).
 */
export function ProjectIndex({
  rows,
  labels,
}: {
  rows: IndexRow[];
  labels: Labels;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [hover, setHover] = useState<number | null>(null);
  const [box, setBox] = useState<{ x: number; w: number }[]>([]);
  const [ready, setReady] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const li = useRef(new Map<string, HTMLLIElement>());
  const firsts = useRef<Map<string, number> | null>(null);
  const token = useRef(0);
  const [active, setActive] = useState<string | null>(null);
  // previews mount on first hover, so 13 captures are not fetched up front
  const [seen, setSeen] = useState<string[]>([]);
  const card = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const raf = useRef(0);
  const still = useRef(false);

  useEffect(() => {
    still.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => cancelAnimationFrame(raf.current);
  }, []);

  function place() {
    const el = card.current;
    if (!el) return;
    el.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
  }

  function tick() {
    const p = pos.current;
    const t = target.current;
    p.x += (t.x - p.x) * LERP;
    p.y += (t.y - p.y) * LERP;
    place();
    if (Math.abs(t.x - p.x) + Math.abs(t.y - p.y) > 0.3) {
      raf.current = requestAnimationFrame(tick);
    } else {
      raf.current = 0;
    }
  }

  function aim(e: React.PointerEvent, first: boolean) {
    if (e.pointerType !== "mouse") return;
    const h = (card.current?.offsetHeight ?? 220) + 24;
    const x =
      e.clientX + 24 + PREVIEW_W > innerWidth
        ? e.clientX - 24 - PREVIEW_W
        : e.clientX + 24;
    const y = Math.min(Math.max(e.clientY - h / 2, 12), innerHeight - h - 12);
    if (still.current) {
      // no trailing: the card sits beside the row, fixed in the margin
      return;
    }
    target.current = { x, y };
    if (first) pos.current = { x, y };
    if (first) place();
    else if (!raf.current) raf.current = requestAnimationFrame(tick);
  }

  function enter(e: React.PointerEvent, id: string) {
    if (e.pointerType !== "mouse") return;
    setSeen((s) => (s.includes(id) ? s : [...s, id]));
    setActive(id);
    if (still.current) {
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      pos.current = {
        x: Math.max(
          12,
          Math.min(innerWidth - PREVIEW_W - 12, r.right - PREVIEW_W),
        ),
        y: Math.min(Math.max(r.top - 40, 12), innerHeight - 260),
      };
      place();
    } else if (active === null) aim(e, true);
    else aim(e, false);
  }

  const shown = rows.filter((r) => filter === "all" || r.group === filter);
  const cur = OPTIONS.indexOf(filter);

  // pills follow the options; re-measured when the bar resizes (locale, fonts)
  const measure = useCallback(() => {
    setBox(
      items.current.map((b) => ({
        x: b?.offsetLeft ?? 0,
        w: b?.offsetWidth ?? 0,
      })),
    );
  }, []);
  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (bar.current) ro.observe(bar.current);
    const id = requestAnimationFrame(() => setReady(true));
    return () => {
      ro.disconnect();
      cancelAnimationFrame(id);
    };
  }, [measure]);

  // FLIP: survivors glide from where they were, newcomers fade up in turn
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the filter has been applied to the DOM
  useLayoutEffect(() => {
    const from = firsts.current;
    firsts.current = null;
    if (!from) return;
    let n = 0;
    for (const [id, el] of li.current) {
      const prev = from.get(id);
      const top = el.getBoundingClientRect().top;
      if (!el.isConnected) continue;
      if (prev === undefined) {
        el.animate(
          [
            { opacity: 0, transform: "translateY(10px)", filter: "blur(3px)" },
            { opacity: 1, transform: "none", filter: "none" },
          ],
          {
            duration: 320,
            delay: 60 + n++ * 35,
            easing: EASE,
            fill: "backwards",
          },
        );
      } else if (Math.abs(prev - top) > 0.5) {
        el.animate(
          [{ transform: `translateY(${prev - top}px)` }, { transform: "none" }],
          { duration: 360, easing: EASE },
        );
      }
    }
  }, [filter]);

  function choose(next: Filter) {
    if (next === filter) return;
    const run = ++token.current;
    for (const el of li.current.values()) {
      for (const a of el.getAnimations()) a.cancel();
    }
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      setFilter(next);
      return;
    }
    const keep = (r: IndexRow) => next === "all" || r.group === next;
    const gone: Animation[] = [];
    const tops = new Map<string, number>();
    for (const r of shown) {
      const el = li.current.get(r.id);
      if (!el) continue;
      tops.set(r.id, el.getBoundingClientRect().top);
      if (!keep(r))
        gone.push(
          el.animate(
            [
              { opacity: 1, filter: "blur(0)" },
              { opacity: 0, filter: "blur(4px)" },
            ],
            { duration: OUT_MS, easing: "ease-out", fill: "forwards" },
          ),
        );
    }
    Promise.all(gone.map((a) => a.finished.catch(() => {}))).then(() => {
      if (run !== token.current) return;
      // positions to glide from are measured once the leavers are still in
      // flow; they are re-read below after the DOM has changed
      firsts.current = tops;
      setFilter(next);
    });
  }

  function onKey(e: React.KeyboardEvent) {
    const d =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (!d) return;
    e.preventDefault();
    const i = (cur + d + OPTIONS.length) % OPTIONS.length;
    choose(OPTIONS[i]);
    items.current[i]?.focus();
  }

  return (
    <div className="pi">
      <div
        ref={bar}
        className="pi-filter"
        role="radiogroup"
        aria-label={labels.filter}
        data-ready={ready || undefined}
        data-hover={hover !== null || undefined}
        onPointerLeave={() => setHover(null)}
        onKeyDown={onKey}
      >
        <span
          className="pi-pill is-hover"
          aria-hidden
          style={{
            translate: `${box[hover ?? cur]?.x ?? 0}px 0`,
            width: box[hover ?? cur]?.w ?? 0,
          }}
        />
        <span
          className="pi-pill is-cur"
          aria-hidden
          style={{
            translate: `${box[cur]?.x ?? 0}px 0`,
            width: box[cur]?.w ?? 0,
          }}
        />
        {OPTIONS.map((g, i) => {
          const n =
            g === "all"
              ? rows.length
              : rows.filter((r) => r.group === g).length;
          return (
            // biome-ignore lint/a11y/useSemanticElements: a segmented control, not a native radio
            <button
              key={g}
              ref={(el) => {
                items.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={filter === g}
              tabIndex={filter === g ? 0 : -1}
              onClick={() => choose(g)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
              onFocus={(e) =>
                e.currentTarget.matches(":focus-visible") && setHover(i)
              }
              onBlur={() => setHover(null)}
            >
              {g === "all" ? labels.all : labels.groups[g]}
              <span className="pi-n" aria-hidden>
                <span key={filter === g ? "on" : "off"}>{n}</span>
              </span>
            </button>
          );
        })}
      </div>
      <ol className="pi-list" onPointerLeave={() => setActive(null)}>
        {shown.map((r) => (
          <li
            key={r.id}
            ref={(el) => {
              if (el) li.current.set(r.id, el);
              else li.current.delete(r.id);
            }}
            className="pi-row"
            data-active={active === r.id || undefined}
            onPointerEnter={(e) => enter(e, r.id)}
            onPointerMove={(e) => active === r.id && aim(e, false)}
            onFocusCapture={() => {
              setSeen((s) => (s.includes(r.id) ? s : [...s, r.id]));
              setActive(r.id);
              if (still.current) {
                pos.current = {
                  x: Math.max(12, innerWidth - PREVIEW_W - 24),
                  y: 120,
                };
                place();
              }
            }}
            onBlurCapture={() => setActive(null)}
          >
            <span className="pi-idx" aria-hidden>
              {String(rows.indexOf(r) + 1).padStart(2, "0")}
            </span>
            <span className="pi-name">
              <b>
                {r.href ? (
                  <a href={r.href} aria-label={`${labels.source} ${r.name}`}>
                    {r.name}
                  </a>
                ) : (
                  r.name
                )}
              </b>
              <span className="pi-what">{r.what}</span>
            </span>
            <span className="pi-meta">
              {r.meta}
              {r.stars >= 5 && (
                <span>
                  {" · "}★ {r.stars}
                  <span className="sr-only"> {labels.stars}</span>
                </span>
              )}
            </span>
            <span className="pi-who">{r.avatars}</span>
            {r.href ? (
              <ArrowUpRight className="pi-go" strokeWidth={2} aria-hidden />
            ) : (
              <span className="pi-off">
                <Lock className="size-3.5" strokeWidth={2} aria-hidden />
                {labels.private}
              </span>
            )}
          </li>
        ))}
      </ol>
      <div
        className="pi-card"
        ref={card}
        aria-hidden
        data-on={!!active || undefined}
      >
        {rows.map(
          (r) =>
            seen.includes(r.id) && (
              <div
                key={r.id}
                className="pi-pv"
                data-on={active === r.id || undefined}
              >
                {r.preview}
              </div>
            ),
        )}
      </div>
    </div>
  );
}
