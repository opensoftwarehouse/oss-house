import { ArrowUpRight } from "lucide-react";
import type { Labels } from "../browser-pages";
import type { Project } from "../projects";

function Out({ href, children }: { href: string; children: string }) {
  return (
    <a href={href}>
      {children}
      <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden />
    </a>
  );
}

/** The line under the desktop: the project in the focused Browser tab or Files. */
export function Caption({ p, labels }: { p: Project; labels: Labels }) {
  const C = labels.common;
  return (
    <div className="hl-info" key={p.id}>
      <h3 className="hl-name">{p.name}</h3>
      <p className="hl-what">{labels.projects[p.id].what}</p>
      <p className="hl-meta">
        {p.lang}
        <span aria-hidden>·</span>
        {p.stars} {C.stars}
      </p>
      <p className="hl-links">
        {p.site && <Out href={p.site}>{C.site}</Out>}
        {p.private ? (
          <span>{C.private}</span>
        ) : (
          <Out href={`https://github.com/${p.repo}`}>{C.source}</Out>
        )}
      </p>
    </div>
  );
}
