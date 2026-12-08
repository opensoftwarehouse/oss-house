"use client";

import { useEffect, useRef, useState } from "react";
import type { Labels } from "./browser-pages";
import { Desktop } from "./desk/desktop";
import "./highlights.css";
import type { Project, ProjectId } from "./projects";

/** Section 02: the house's desktop, with the browser as one of its apps. */
export function Highlights({
  projects,
  featured,
  labels,
}: {
  /** every open project: what the browser can reach */
  projects: Project[];
  /** the ones that start as tabs, best first */
  featured: ProjectId[];
  labels: Labels;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className="hl">
      <Desktop
        projects={projects}
        featured={featured}
        labels={labels}
        near={near}
      />
    </div>
  );
}
