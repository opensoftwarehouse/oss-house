"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

const RANGE = 96;

/**
 * The nav shell. One variable, --hp = smoothstep(0, 1, scrollY / 96), drives
 * the glass pill (and the logo) in CSS; no transitions, the scroll is the clock.
 */
export function Header({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const x = Math.min(1, Math.max(0, scrollY / RANGE));
      el.style.setProperty("--hp", (x * x * (3 - 2 * x)).toFixed(3));
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(apply);
    };
    apply();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header ref={ref} className="ob-head">
      {children}
    </header>
  );
}

/**
 * Links with one pill. It slides to the hovered or focused link; at rest it
 * stays, quieter, on the link of the section being read (data-cur).
 */
export function NavLinks({
  links,
  label,
}: {
  links: { href: string; label: string }[];
  label: string;
}) {
  const nav = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [cur, setCur] = useState<number | null>(null);
  const [box, setBox] = useState({ x: 0, w: 0 });
  const at = hover ?? cur;

  // the section nearest the middle of the viewport is the current one
  useEffect(() => {
    const els = links.map((l) => document.querySelector(l.href));
    const seen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) seen.add(e.target);
          else seen.delete(e.target);
        }
        const i = els.findIndex((el) => el && seen.has(el));
        setCur(i < 0 ? null : i);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const el of els) if (el) io.observe(el);
    return () => io.disconnect();
  }, [links]);

  // measure after layout, and again when the label widths change (locale, fonts)
  useEffect(() => {
    const a = at === null ? null : nav.current?.children[at + 1];
    if (a instanceof HTMLElement) setBox({ x: a.offsetLeft, w: a.offsetWidth });
  }, [at]);

  return (
    <nav
      ref={nav}
      className="ob-links"
      aria-label={label}
      data-on={hover !== null || undefined}
      data-cur={cur !== null || undefined}
      onPointerLeave={() => setHover(null)}
      onBlur={() => setHover(null)}
    >
      <span
        className="ob-links-pill"
        aria-hidden
        style={{ translate: `${box.x}px 0`, width: box.w }}
      />
      {links.map((l, i) => (
        <a
          key={l.href}
          href={l.href}
          aria-current={cur === i ? "location" : undefined}
          onPointerEnter={() => setHover(i)}
          onFocus={() => setHover(i)}
        >
          {l.label}
        </a>
      ))}
    </nav>
  );
}
