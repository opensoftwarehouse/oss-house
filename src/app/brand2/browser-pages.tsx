"use client";

import { ArrowUpRight, Search } from "lucide-react";
import { useState } from "react";
import type { t } from "@/i18n/generated";
import { Shot } from "./_shared/shot";
import type { Project, ProjectId } from "./projects";
import { DitherScene } from "./scene/dither-scene";

export type Labels = typeof t.app.brand2;

/** What a tab shows. Only project pages can hold an iframe. */
export type Page =
  | { k: "p"; id: ProjectId }
  | { k: "new" }
  | { k: "nf"; q: string };

// Checked with curl on 2026-12-07: the sites that send neither
// X-Frame-Options nor a CSP frame-ancestors. The rest refuse to be framed and
// get the blocked page instead.
export const FRAMEABLE: ReadonlySet<ProjectId> = new Set(["echo", "sightline"]);

export const hostOf = (p: Project) =>
  p.site?.replace(/^https?:\/\//, "").replace(/\/$/, "") ??
  `github.com/${p.repo}`;

export const urlOf = (p: Project) => p.site ?? `https://github.com/${p.repo}`;

export const isFrame = (
  p: Page | undefined,
  byId: (id: ProjectId) => Project,
) => p?.k === "p" && !!byId(p.id).site && FRAMEABLE.has(p.id);

/** Name, address and one-liner, any part of them. */
export function filterProjects(
  list: Project[],
  q: string,
  what: (p: Project) => string,
) {
  const s = q.trim().toLowerCase();
  if (!s) return list;
  return list.filter((p) =>
    `${p.name} ${hostOf(p)} ${what(p)}`.toLowerCase().includes(s),
  );
}

// a 5x5 mirrored pixel glyph, always the same for a given name
export function Glyph({ name }: { name: string }) {
  let h = 2166136261;
  for (const c of name) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const cells: [number, number][] = [];
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 3; x++) {
      if ((h >>> (y * 3 + x)) & 1) {
        cells.push([x, y]);
        if (x < 2) cells.push([4 - x, y]);
      }
    }
  }
  return (
    <svg viewBox="0 0 5 5" className="hl-glyph" aria-hidden>
      {cells.map(([x, y]) => (
        <rect key={`${x}${y}`} x={x} y={y} width={1} height={1} />
      ))}
    </svg>
  );
}

function OpenButton({ href, children }: { href: string; children: string }) {
  return (
    <a className="hl-big" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight className="size-4" strokeWidth={2} aria-hidden />
    </a>
  );
}

function Dials({
  list,
  onGo,
}: {
  list: Project[];
  onGo: (page: Page) => void;
}) {
  return (
    <ul className="hl-dials">
      {list.map((p) => (
        <li key={p.id}>
          <button
            type="button"
            className="hl-dial"
            onClick={() => onGo({ k: "p", id: p.id })}
          >
            <span className="hl-dial-ico">
              <Glyph name={p.name} />
            </span>
            <b>{p.name}</b>
            <small>{hostOf(p)}</small>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Speed dial of every open project, with a search over them. */
export function NewTabPage({
  list,
  what,
  labels,
  onGo,
}: {
  list: Project[];
  what: (p: Project) => string;
  labels: Labels["page"]["desk"];
  onGo: (page: Page) => void;
}) {
  const [q, setQ] = useState("");
  const found = filterProjects(list, q, what);
  return (
    <div className="hl-pg hl-new">
      <div className="hl-wall" aria-hidden>
        <DitherScene
          scenes={["topo"]}
          cell={4}
          fps={8}
          mask="none"
          interactive={false}
          floor={0}
        />
      </div>
      <search className="hl-find-wrap">
        <form
          className="hl-find"
          onSubmit={(e) => {
            e.preventDefault();
            if (!q.trim()) return;
            onGo(found[0] ? { k: "p", id: found[0].id } : { k: "nf", q });
          }}
        >
          <Search className="size-4" strokeWidth={1.75} aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={labels.searchHint}
            aria-label={labels.search}
            autoComplete="off"
            spellCheck={false}
          />
        </form>
      </search>
      <Dials list={found} onGo={onGo} />
    </div>
  );
}

export function NotFoundPage({
  q,
  list,
  labels,
  onGo,
}: {
  q: string;
  list: Project[];
  labels: Labels["page"]["desk"];
  onGo: (page: Page) => void;
}) {
  return (
    <div className="hl-pg hl-nf">
      <p className="hl-code" aria-hidden>
        404
      </p>
      <h3 className="hl-pg-title">{labels.notFound}</h3>
      <p className="hl-pg-body">
        <q>{q}</q> {labels.notFoundBody}
      </p>
      <Dials list={list} onGo={onGo} />
    </div>
  );
}

/** A site that refuses to be framed: its capture, and a way out. */
export function BlockedPage({
  p,
  labels,
}: {
  p: Project;
  labels: Labels["page"]["desk"];
}) {
  return (
    <div className="hl-pg hl-blocked">
      <div className="hl-ghost" aria-hidden>
        <Shot p={p} chrome={false} sizes="900px" />
      </div>
      <div className="hl-card">
        <span className="hl-dial-ico">
          <Glyph name={p.name} />
        </span>
        <h3 className="hl-pg-title">{labels.blocked}</h3>
        <p className="hl-pg-body">
          <b>{hostOf(p)}</b> {labels.blockedBody}
        </p>
        <OpenButton href={urlOf(p)}>{labels.open}</OpenButton>
      </div>
    </div>
  );
}

/** A project with no site: its repository, as a page of the house. */
export function RepoPage({
  p,
  what,
  labels,
  common,
}: {
  p: Project;
  what: string;
  labels: Labels["page"]["desk"];
  common: Labels["common"];
}) {
  return (
    <div className="hl-pg hl-repo">
      <div className="hl-repo-text">
        <p className="hl-crumb">
          <Glyph name={p.name} />
          {hostOf(p)}
        </p>
        <h3 className="hl-repo-name">{p.name}</h3>
        <p className="hl-pg-body">{what}</p>
        <p className="hl-repo-meta">
          {p.lang}
          <span aria-hidden>·</span>
          {p.stars} {common.stars}
          <span aria-hidden>·</span>
          {p.commits} {common.commits}
        </p>
        <OpenButton href={urlOf(p)}>{labels.viewSource}</OpenButton>
      </div>
      <div className="hl-repo-shot" aria-hidden>
        <Shot p={p} chrome={false} sizes="640px" />
      </div>
    </div>
  );
}
