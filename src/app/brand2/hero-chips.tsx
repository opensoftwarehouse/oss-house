"use client";

import { Popover } from "@base-ui/react/popover";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Avatars, type AvatarUser, avatarSrc } from "./_shared/avatars";
import { projects } from "./projects";
import "./hero-chips.css";

const SWAP_MS = 3500;

type Labels = { people: string; projects: string };

// Real numbers from projects.ts: what each person authored, and in what.
const facts = (u: AvatarUser) => {
  const own = projects.filter((p) => p.authors.includes(u));
  const langs = new Map<string, number>();
  for (const p of own) langs.set(p.lang, (langs.get(p.lang) ?? 0) + 1);
  const top = [...langs].sort((x, y) => y[1] - x[1])[0]?.[0] ?? "";
  return { count: own.length, top };
};

/**
 * cal.com's inline chip: the two of us as a GitHub facepile, set in the
 * headline. It opens a small profile card (outside the masked line) on a
 * real pointer's hover, a tap, or keyboard focus; arrow keys walk the rows,
 * Esc closes. One pill slides between the rows, like the nav's.
 */
export function PeopleChip({
  people,
  labels,
}: {
  people: string[];
  labels: Labels;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [at, setAt] = useState<number | null>(null);
  const [box, setBox] = useState({ y: 0, h: 0 });
  const users = people as AvatarUser[];
  useEffect(() => {
    setRoot(ref.current?.closest<HTMLElement>(".ob") ?? null);
  }, []);

  // the pill follows the hovered or focused row
  useEffect(() => {
    const row = at === null ? null : list.current?.children[at + 1];
    if (row instanceof HTMLElement)
      setBox({ y: row.offsetTop, h: row.offsetHeight });
  }, [at]);

  const rows = () =>
    Array.from(list.current?.querySelectorAll<HTMLElement>("a") ?? []);
  const focusRow = (i: number) => {
    const all = rows();
    all[(i + all.length) % all.length]?.focus();
  };

  return (
    <Popover.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setAt(null);
      }}
    >
      <span ref={ref} className="hc-people" data-open={open || undefined}>
        <Popover.Trigger
          openOnHover
          delay={80}
          closeDelay={120}
          className="hc-trigger"
          aria-label={users.join(", ")}
          onFocus={(e) => {
            if (e.currentTarget.matches(":focus-visible")) setOpen(true);
          }}
          onBlur={(e) => {
            const next = e.relatedTarget as Node | null;
            if (next && !list.current?.closest(".hc-pop")?.contains(next))
              setOpen(false);
          }}
          onKeyDown={(e) => {
            if (!["Enter", " ", "ArrowDown"].includes(e.key)) return;
            e.preventDefault();
            setOpen(true);
            requestAnimationFrame(() => focusRow(0));
          }}
        >
          <Avatars users={users} size=".86em" link={false} />
        </Popover.Trigger>
      </span>
      <Popover.Portal container={root}>
        <Popover.Positioner side="bottom" align="start" sideOffset={12}>
          <Popover.Popup
            className="hc-pop"
            aria-label="GitHub"
            initialFocus={false}
            onKeyDown={(e) => {
              const i = rows().indexOf(document.activeElement as HTMLElement);
              if (e.key === "ArrowDown") focusRow(i + 1);
              else if (e.key === "ArrowUp") focusRow(i - 1);
              else if (e.key === "Home") focusRow(0);
              else if (e.key === "End") focusRow(-1);
              else return;
              e.preventDefault();
            }}
            onBlur={(e) => {
              const next = e.relatedTarget as Node | null;
              if (next && !e.currentTarget.contains(next)) setOpen(false);
            }}
          >
            <Popover.Arrow className="hc-pop-arrow" />
            <div
              ref={list}
              className="hc-pop-list"
              onPointerLeave={() => setAt(null)}
            >
              <span
                className="hc-pop-pill"
                aria-hidden
                data-on={at !== null || undefined}
                style={{ translate: `0 ${box.y}px`, height: box.h }}
              />
              {users.map((u, i) => {
                const f = facts(u);
                return (
                  <a
                    key={u}
                    className="hc-pop-row"
                    style={{ "--i": i } as CSSProperties}
                    href={`https://github.com/${u}`}
                    target="_blank"
                    rel="noreferrer"
                    onPointerEnter={() => setAt(i)}
                    onFocus={() => setAt(i)}
                  >
                    <Image
                      src={avatarSrc(u, 80)}
                      alt=""
                      width={40}
                      height={40}
                    />
                    <span className="hc-pop-id">
                      <span className="hc-pop-handle">{u}</span>
                      <span className="hc-pop-meta">
                        {f.count} {labels.projects.toLowerCase()} · {f.top}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="hc-pop-go"
                      strokeWidth={2}
                      aria-hidden
                    />
                  </a>
                );
              })}
            </div>
            <p className="hc-pop-foot">
              {users.length} {labels.people.toLowerCase()} · {projects.length}{" "}
              {labels.projects.toLowerCase()}
            </p>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

type Slide = { id: string; src: string; w: number; h: number };

/** Crisp top-left crops of the project captures, cross-fading in turn. */
export function ShotChip({ shots }: { shots: Slide[] }) {
  const [at, setAt] = useState(0);

  useEffect(() => {
    if (
      shots.length < 2 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setAt((i) => (i + 1) % shots.length);
    }, SWAP_MS);
    return () => window.clearInterval(timer);
  }, [shots.length]);

  return (
    <span className="hc hc-shot" aria-hidden>
      {shots.map((s, i) => (
        // biome-ignore lint/performance/noImgElement: tiny static crop, no optimizer needed
        <img
          key={s.id}
          src={s.src}
          alt=""
          width={s.w}
          height={s.h}
          loading="lazy"
          decoding="async"
          data-on={i === at || undefined}
        />
      ))}
    </span>
  );
}
