"use client";

import { ArrowUpRight } from "lucide-react";
import { type CSSProperties, Fragment, useState } from "react";
import type { t } from "@/i18n/generated";
import { github, type Project } from "../projects";

type Labels = typeof t.app.brand2;

const wide = "(min-width: 1024px)";
const sheetNo = (i: number) => `A-${String(i + 1).padStart(2, "0")}`;
const dotted = (iso: string) => iso.split("-").reverse().join(".");

export function Sheets({
  projects,
  labels,
}: {
  projects: Project[];
  labels: Labels;
}) {
  const [at, setAt] = useState(0);
  const most = Math.max(...projects.map((p) => p.commits));
  const sheet = (i: number) => (
    <Sheet p={projects[i]} n={i} most={most} labels={labels} />
  );

  return (
    <div className="dw-sheets">
      <ol className="dw-list">
        {projects.map((p, i) => (
          <Fragment key={p.id}>
            <li>
              <button
                type="button"
                aria-pressed={at === i}
                onClick={() => setAt(i)}
                // On a mouse, pointing at a row turns the page, the way a
                // finger runs down a drawing register. Only where the sheet
                // sits beside the list: below 1024px it opens under the row,
                // and hover would shift the rows under the cursor.
                onPointerEnter={(e) =>
                  e.pointerType === "mouse" &&
                  window.matchMedia(wide).matches &&
                  setAt(i)
                }
                className="dw-row"
              >
                <span className="num dw-row-no">{sheetNo(i)}</span>
                <span className="dw-row-name">{p.name}</span>
                <span className="dw-row-dots" aria-hidden />
                <span className="dw-row-meta">
                  {labels.common.groups[p.group]}
                </span>
                {at === i && <Circle />}
              </button>
            </li>
            {at === i && (
              // Phones read the sheet right under its row; the wide layout
              // hides this copy and shows the one beside the list.
              <li className="dw-inline">{sheet(i)}</li>
            )}
          </Fragment>
        ))}
      </ol>
      <div className="dw-aside">{sheet(at)}</div>
    </div>
  );
}

// A reviewer's ring around the chosen row: one stroke that overshoots its
// start, drawn on each time the selection moves.
function Circle() {
  return (
    <svg
      className="dw-circle"
      viewBox="0 0 400 60"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        pathLength={1}
        d="M28 10C120 -2 330 0 386 14C404 22 398 46 360 52C260 62 90 62 24 50C2 44 0 24 22 14C40 6 80 4 120 5"
      />
    </svg>
  );
}

function Sheet({
  p,
  n,
  most,
  labels,
}: {
  p: Project;
  n: number;
  most: number;
  labels: Labels;
}) {
  const D = labels.drawing;
  const C = labels.common;
  const P = labels.projects[p.id];
  const nodes = [P.flow.a, P.flow.b, P.flow.c];
  const edges = [P.flow.ab, P.flow.bc];

  return (
    <article
      className="dw-sheet dw-page"
      aria-label={`${sheetNo(n)} ${p.name}`}
    >
      <div className="dw-page-top">
        <span className="label num">{sheetNo(n)}</span>
        <span className="label">{C.groups[p.group]}</span>
      </div>

      <h3 className="dw-display dw-h3">{p.name}</h3>
      <p className="dw-what">{P.what}</p>

      <div className="dw-stamps">
        {p.serverless && <span className="dw-stamp">{C.serverless}</span>}
        {p.private && <span className="dw-stamp is-red">{C.private}</span>}
      </div>

      {/* The project's own flow, three parts and the two links between. */}
      <div className="dw-flow">
        {nodes.map((node, i) => (
          <Fragment key={node}>
            <span className="dw-node">{node}</span>
            {i < edges.length && (
              <span className="dw-edge">
                <span className="dw-edge-label">{edges[i]}</span>
                <svg
                  viewBox="0 0 100 12"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  <line x1="0" y1="6" x2="96" y2="6" />
                  <path d="M88 1L97 6L88 11" />
                </svg>
              </span>
            )}
          </Fragment>
        ))}
      </div>

      {/* Commits as a dimension: the line's length is this project's
          commits against the most-committed sheet in the set. */}
      <div
        className="dw-dim"
        style={{ "--w": `${(p.commits / most) * 100}%` } as CSSProperties}
      >
        <span className="dw-dim-line" aria-hidden />
        <span className="dw-redline dw-dim-label">
          <span className="num">{p.commits}</span> {D.measure}
        </span>
      </div>

      <dl className="dw-block">
        <div className="span-2">
          <dt>{D.project}</dt>
          <dd className="dw-block-big">{p.name}</dd>
        </div>
        <div>
          <dt>{D.sheet}</dt>
          <dd className="num">{sheetNo(n)}</dd>
        </div>
        <div>
          <dt>{D.date}</dt>
          <dd className="num">{dotted(p.created)}</dd>
        </div>
        <div className="span-2">
          <dt>{D.drawn}</dt>
          <dd>{p.authors.join(" · ")}</dd>
        </div>
        <div>
          <dt>{D.lang}</dt>
          <dd>{p.lang}</dd>
        </div>
        <div>
          <dt>{C.stars}</dt>
          <dd className="num">{p.stars}</dd>
        </div>
        <div className="span-4 dw-links">
          {p.private ? (
            <span className="dw-muted">{C.private}</span>
          ) : (
            <a href={github(p)}>
              {C.source}
              <ArrowUpRight className="size-3" strokeWidth={1.5} aria-hidden />
            </a>
          )}
          {p.site && (
            <a href={p.site}>
              {C.site}
              <ArrowUpRight className="size-3" strokeWidth={1.5} aria-hidden />
            </a>
          )}
        </div>
      </dl>
    </article>
  );
}
