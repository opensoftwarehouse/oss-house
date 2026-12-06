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

/** Links with one pill that slides to whichever is hovered or focused. */
export function NavLinks({
  links,
  label,
}: {
  links: { href: string; label: string }[];
  label: string;
}) {
  const [pill, setPill] = useState({ x: 0, w: 0 });
  const [on, setOn] = useState(false);
  const move = (el: HTMLElement) => {
    setPill({ x: el.offsetLeft, w: el.offsetWidth });
    setOn(true);
  };

  return (
    <nav
      className="ob-links"
      aria-label={label}
      data-on={on || undefined}
      onPointerLeave={() => setOn(false)}
      onBlur={() => setOn(false)}
    >
      <span
        className="ob-links-pill"
        aria-hidden
        style={{ translate: `${pill.x}px 0`, width: pill.w }}
      />
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          onPointerEnter={(e) => move(e.currentTarget)}
          onFocus={(e) => move(e.currentTarget)}
        >
          {l.label}
        </a>
      ))}
    </nav>
  );
}
