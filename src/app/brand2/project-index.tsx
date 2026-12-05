"use client";

import { ArrowUpRight, Lock } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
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
  const [filter, setFilter] = useState<"all" | IndexRow["group"]>("all");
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

  return (
    <div className="pi">
      <fieldset className="pi-filter" aria-label={labels.filter}>
        {(["all", ...GROUPS] as const).map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={filter === g}
            onClick={() => setFilter(g)}
          >
            {g === "all" ? labels.all : labels.groups[g]}
            <span aria-hidden>
              {g === "all"
                ? rows.length
                : rows.filter((r) => r.group === g).length}
            </span>
          </button>
        ))}
      </fieldset>
      <ol className="pi-list" onPointerLeave={() => setActive(null)}>
        {shown.map((r) => (
          <li
            key={r.id}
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
