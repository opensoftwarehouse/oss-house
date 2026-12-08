"use client";

import { LayoutGrid, List } from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import { Shot } from "../_shared/shot";
import type { Labels } from "../browser-pages";
import type { Group, Project, ProjectId } from "../projects";
import { PixelIcon } from "./apps";
import { Win, type WinProps } from "./win";

const GROUPS: Group[] = ["house", "pair", "solo"];

/** The files app: every project as a folder, grouped as on the page. */
export function FilesApp({
  w,
  projects,
  labels,
  sel,
  onSelect,
  onOpen,
}: {
  w: WinProps;
  projects: Project[];
  labels: Labels;
  sel: ProjectId | null;
  onSelect: (id: ProjectId) => void;
  /** show a project in the Browser */
  onOpen: (id: ProjectId) => void;
}) {
  const D = labels.page.desk;
  const C = labels.common;
  const [view, setView] = useState<"list" | "grid">("grid");
  const cur = projects.find((p) => p.id === sel);

  const key = (e: KeyboardEvent, id: ProjectId) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    onOpen(id);
  };

  return (
    <Win w={w}>
      <div className="os-files">
        <div className="os-files-bar">
          <span className="os-files-path">
            <PixelIcon name="files" />
            {D.iconProjects}
          </span>
          <span className="os-seg">
            <button
              type="button"
              aria-pressed={view === "list"}
              aria-label={D.fileList}
              title={D.fileList}
              onClick={() => setView("list")}
            >
              <List strokeWidth={1.75} aria-hidden />
            </button>
            <button
              type="button"
              aria-pressed={view === "grid"}
              aria-label={D.fileGrid}
              title={D.fileGrid}
              onClick={() => setView("grid")}
            >
              <LayoutGrid strokeWidth={1.75} aria-hidden />
            </button>
          </span>
        </div>
        <div className="os-files-main">
          <div className="os-files-list" data-view={view}>
            {GROUPS.map((g) => {
              const list = projects.filter((p) => p.group === g);
              if (!list.length) return null;
              return (
                <section key={g} aria-label={C.groups[g]}>
                  <h4>{C.groups[g]}</h4>
                  <ul>
                    {list.map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          className="os-file"
                          aria-pressed={p.id === sel}
                          onClick={() => onSelect(p.id)}
                          onDoubleClick={() => onOpen(p.id)}
                          onKeyDown={(e) => key(e, p.id)}
                        >
                          <PixelIcon name="files" />
                          <b>{p.name}</b>
                          <small>
                            {p.lang} · {p.stars} {C.stars}
                          </small>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
          <aside className="os-prev" aria-label={D.preview}>
            {cur ? (
              <>
                <div className="os-prev-shot" aria-hidden>
                  <Shot p={cur} chrome={false} sizes="360px" />
                </div>
                <h4>{cur.name}</h4>
                <p>{labels.projects[cur.id].what}</p>
                <p className="os-prev-meta">
                  {cur.lang}
                  <span aria-hidden>·</span>
                  {cur.stars} {C.stars}
                  <span aria-hidden>·</span>
                  {cur.commits} {C.commits}
                </p>
                <button
                  type="button"
                  className="os-btn"
                  onClick={() => onOpen(cur.id)}
                >
                  {D.openInBrowser}
                </button>
              </>
            ) : (
              <p className="os-prev-empty">{D.previewEmpty}</p>
            )}
          </aside>
        </div>
      </div>
    </Win>
  );
}
