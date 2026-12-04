"use client";

import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type { t } from "@/i18n/generated";
import { Shot } from "../_shared/shot";
import { github, type Project } from "../projects";

type Labels = typeof t.app.brand2;

// The product window inside the gradient panel, with tabs along the top to
// switch between every project that has a real capture.
export function Showcase({
  projects,
  labels,
}: {
  projects: Project[];
  labels: Labels;
}) {
  // strongest captures first; the rest follow in release order
  const lead = ["deskline", "facet", "sightline", "hostline", "echo"];
  const rank = (id: string) => {
    const i = lead.indexOf(id);
    return i === -1 ? lead.length : i;
  };
  const shown = projects
    .filter((p) => p.shot)
    .sort((x, y) => rank(x.id) - rank(y.id));
  const [id, setId] = useState(shown[0].id);
  const p = shown.find((item) => item.id === id) ?? shown[0];
  const C = labels.common;

  return (
    <div className="oa-panel">
      <div className="oa-tabs" role="tablist" aria-label={C.tabs}>
        {shown.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === p.id}
            aria-controls="oa-window"
            onClick={() => setId(item.id)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div id="oa-window" role="tabpanel" className="oa-window">
        <Shot p={p} preload sizes="(min-width: 1200px) 1040px, 92vw" />
      </div>
      <div className="oa-caption">
        <p>
          <strong>{p.name}</strong> {labels.projects[p.id].what}
        </p>
        <div className="oa-caption-links">
          {!p.private && (
            <a href={github(p)}>
              {C.source}
              <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden />
            </a>
          )}
          {p.site && (
            <a href={p.site}>
              {C.site}
              <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
