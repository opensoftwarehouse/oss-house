"use client";

import { ArrowLeft } from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

type Card = {
  key: string;
  /** accessible name of the flip button */
  label: string;
  closeLabel: string;
  /** short visible text of the close control */
  closeText: string;
  front: ReactNode;
  back: ReactNode;
};

/**
 * Flip cards. One card is open at a time: opening another flips the previous
 * one back, Esc closes. The front is the tile; the back is the project behind
 * it. Both faces stay in the DOM, the hidden one is inert.
 */
export function TileGrid({ cards }: { cards: Card[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const grid = useRef<HTMLOListElement>(null);

  // teaser: the first time the grid is on screen, card one peeks at its back
  // and settles. Once per visit, never under reduced motion.
  useEffect(() => {
    const el = grid.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("tl-teased")) return;
    } catch {}
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        try {
          sessionStorage.setItem("tl-teased", "1");
        } catch {}
        // wait for the staggered entrance to land
        timer = window.setTimeout(() => {
          const li = el.firstElementChild as HTMLElement | null;
          if (!li || el.hasAttribute("data-open")) return;
          li.dataset.teaser = "";
          window.setTimeout(() => delete li.dataset.teaser, 2200);
        }, 1300);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <ol
      ref={grid}
      className="tl-grid"
      data-open={open === null ? undefined : ""}
    >
      {cards.map((card, k) => (
        <TileCard
          key={card.key}
          card={card}
          k={k}
          flipped={open === card.key}
          onToggle={() => setOpen(open === card.key ? null : card.key)}
        />
      ))}
    </ol>
  );
}

function TileCard({
  card,
  k,
  flipped,
  onToggle,
}: {
  card: Card;
  k: number;
  flipped: boolean;
  onToggle: () => void;
}) {
  const root = useRef<HTMLLIElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const hit = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const raf = useRef(0);
  const cool = useRef(0);
  const first = useRef(true);
  // idle until the first interaction, so nothing animates on load
  const [phase, setPhase] = useState<"idle" | "in" | "out">("idle");

  // focus follows the flip; will-change only while it runs
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setPhase(flipped ? "in" : "out");
    const el = root.current;
    if (el) {
      el.dataset.hot = "";
      clearTimeout(cool.current);
      cool.current = window.setTimeout(() => {
        if (!el.matches(":hover")) delete el.dataset.hot;
      }, 1400);
    }
    if (flipped) close.current?.focus({ preventScroll: true });
    else {
      const at = document.activeElement;
      // focus was inside the back (now inert) or already dropped: restore it
      if (!at || at === document.body || root.current?.contains(at))
        hit.current?.focus({ preventScroll: true });
    }
  }, [flipped]);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      clearTimeout(cool.current);
    },
    [],
  );

  const move = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== "mouse") return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const el = root.current;
      const t = tilt.current;
      if (!el || !t) return;
      const r = el.getBoundingClientRect();
      const x = (clientX - r.left) / r.width - 0.5;
      const y = (clientY - r.top) / r.height - 0.5;
      t.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
      t.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(x * r.width).toFixed(0)}px`);
      el.style.setProperty("--gy", `${(y * r.height).toFixed(0)}px`);
    });
  };
  const enter = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== "mouse" || !root.current) return;
    clearTimeout(cool.current);
    root.current.dataset.hot = "";
    root.current.dataset.hover = "";
  };
  const leave = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== "mouse") return;
    cancelAnimationFrame(raf.current);
    const el = root.current;
    if (!el) return;
    delete el.dataset.hover;
    tilt.current?.style.removeProperty("--rx");
    tilt.current?.style.removeProperty("--ry");
    clearTimeout(cool.current);
    cool.current = window.setTimeout(() => delete el.dataset.hot, 1000);
  };

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: pointer fallback only, the faces' buttons carry the keyboard path
    <li
      ref={root}
      className="tl"
      data-flipped={flipped ? "" : undefined}
      data-phase={phase}
      style={{ "--k": k } as CSSProperties}
      onPointerEnter={enter}
      onPointerMove={move}
      onPointerLeave={leave}
      // Chrome's 3D hit-testing can miss the flipped back face near the edge
      // of a wide, tilted card and hand the click to .tl-lift instead. A click
      // anywhere on a flipped card that is not a link or button turns it back,
      // so "back" always works. Keyboard users have the real buttons.
      onClick={(e) => {
        if (flipped && !(e.target as Element).closest("a, button")) onToggle();
      }}
    >
      <div className="tl-lift">
        <div className="tl-tilt" ref={tilt}>
          <div className="tl-card">
            <div className="tl-face tl-front" inert={flipped}>
              {card.front}
              <button
                ref={hit}
                type="button"
                className="tl-hit"
                aria-expanded={flipped}
                aria-pressed={flipped}
                aria-label={card.label}
                onClick={onToggle}
              />
            </div>
            <div className="tl-face tl-back" inert={!flipped}>
              {card.back}
              <button
                ref={close}
                type="button"
                className="tl-close"
                aria-label={card.closeLabel}
                onClick={onToggle}
              >
                <ArrowLeft aria-hidden />
                <span aria-hidden>{card.closeText}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
