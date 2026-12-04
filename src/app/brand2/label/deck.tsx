"use client";

import { ArrowUpRight, Star } from "lucide-react";
import { useState } from "react";
import type { t } from "@/i18n/generated";
import { github, type Project } from "../projects";
import { catNo, Sleeve } from "./sleeve";

type Labels = typeof t.app.brand2;

// The turntable and the crate under it: picking a sleeve from the crate
// slides its record out onto the deck.
export function Deck({
  projects,
  labels,
  start,
}: {
  projects: Project[];
  labels: Labels;
  start: number;
}) {
  const [at, setAt] = useState(start);
  const p = projects[at];
  const P = labels.projects[p.id];
  const C = labels.common;
  const B = labels.label;
  const tracks = [
    [P.flow.a, P.flow.ab],
    [P.flow.b, P.flow.bc],
    [P.flow.c, null],
  ] as const;

  return (
    <>
      <div className="lb-plinth">
        <div className="lb-deck" key={p.id}>
          <div className="lb-record" aria-hidden>
            <div className="lb-vinyl">
              <span className="lb-center">
                <span>{catNo(at)}</span>
              </span>
            </div>
          </div>
          <Sleeve p={p} n={at} className="lb-sleeve-big" />
        </div>

        <div className="lb-info">
          <p className="lb-meta num">
            {catNo(at)} · {p.lang} · {p.created.slice(0, 4)}
          </p>
          <h3 className="lb-release">{p.name}</h3>
          <p className="lb-artist">
            {p.authors.join(` ${C.and} `)}
            <span className="lb-group"> · {C.groups[p.group]}</span>
          </p>
          <p className="lb-what">{P.what}</p>

          <ol className="lb-tracks" aria-label={B.side}>
            {tracks.map(([name, feat], i) => (
              <li key={name}>
                <span className="num">A{i + 1}</span>
                <span className="lb-track">{name}</span>
                {feat && <span className="lb-feat">{feat}</span>}
              </li>
            ))}
          </ol>

          <div className="lb-chips">
            {p.serverless && <span className="lb-chip">{C.serverless}</span>}
            <span className="lb-chip num">
              <Star className="size-3" strokeWidth={2} aria-label={C.stars} />
              {p.stars} · {p.commits} {C.commits.toLowerCase()}
            </span>
          </div>

          <div className="lb-links">
            {p.private ? (
              <span className="lb-chip">{C.private}</span>
            ) : (
              <a href={github(p)} className="lb-btn">
                {C.source}
                <ArrowUpRight
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden
                />
              </a>
            )}
            {p.site && (
              <a href={p.site} className="lb-btn is-line">
                {C.site}
                <ArrowUpRight
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden
                />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="lb-crate-wrap">
        <h2 className="lb-crate-title">{B.crate}</h2>
        <ul className="lb-crate">
          {projects.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={at === i}
                aria-label={`${B.play}: ${catNo(i)} ${item.name}`}
                onClick={() => setAt(i)}
                className="lb-pick"
              >
                <Sleeve p={item} n={i} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
