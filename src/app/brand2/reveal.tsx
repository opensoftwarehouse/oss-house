"use client";

import { useEffect } from "react";

/**
 * Page-wide reveal on scroll. Sections marked data-reveal rise in once, their
 * children staggered by --i. Without JS (or with reduced motion) nothing is
 * hidden: the hidden state only exists under .ob[data-rv].
 */
export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.querySelector<HTMLElement>(".ob");
    if (!root) return;
    const sections = root.querySelectorAll<HTMLElement>("[data-reveal]");
    for (const section of sections) {
      Array.from(section.children).forEach((child, i) => {
        (child as HTMLElement).style.setProperty("--i", String(i));
      });
      // already on screen at load: no hide-and-show flash
      if (section.getBoundingClientRect().top < innerHeight * 0.88)
        section.dataset.in = "";
    }
    root.dataset.rv = "";
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.in = "";
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    for (const section of sections)
      if (!("in" in section.dataset)) io.observe(section);
    return () => {
      io.disconnect();
      delete root.dataset.rv;
    };
  }, []);

  return null;
}
