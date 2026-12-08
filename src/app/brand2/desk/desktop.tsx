"use client";

import { useCallback, useRef, useState } from "react";
import type { Labels } from "../browser-pages";
import type { Project, ProjectId } from "../projects";
import { DitherScene } from "../scene/dither-scene";
import { APP_IDS, type AppId } from "./apps";
import { BrowserApp, type Req, startIds } from "./browser-app";
import { Caption } from "./caption";
import { Bar, Dock, Icons, useOs } from "./chrome";
import "./os.css";
import { FilesApp } from "./files-app";
import { TerminalApp } from "./terminal-app";
import type { Slot, WinProps } from "./win";

type WS = {
  st: "closed" | "open" | "min";
  max: boolean;
  x: number;
  y: number;
  /** bumps when the window should take focus */
  kick: number;
};

// browser in front, terminal peeking out from behind it
const SLOT: Record<AppId, Slot> = {
  browser: { l: "20%", t: "13%", w: "71%", h: "85%" },
  terminal: { l: "2%", t: "2%", w: "56%", h: "66%" },
  files: { l: "9%", t: "6%", w: "66%", h: "86%" },
};

const START: Record<AppId, WS> = {
  browser: { st: "open", max: false, x: 0, y: 0, kick: 0 },
  terminal: { st: "open", max: false, x: 0, y: 0, kick: 0 },
  files: { st: "closed", max: false, x: 0, y: 0, kick: 0 },
};

const MOBILE = "(max-width: 768px)";

/**
 * "oss os": a faux desktop in the visitor's own system style. The browser,
 * a terminal and a files app live in windows over a faint wallpaper.
 */
export function Desktop({
  projects,
  featured,
  labels,
  near,
}: {
  projects: Project[];
  featured: ProjectId[];
  labels: Labels;
  /** the section is close to the viewport: wallpaper and frames start now */
  near: boolean;
}) {
  const D = labels.page.desk;
  const os = useOs();
  const dock = useRef<Partial<Record<AppId, HTMLButtonElement | null>>>({});
  const [ws, setWs] = useState(START);
  // back to front
  const [order, setOrder] = useState<AppId[]>(["files", "terminal", "browser"]);
  const [req, setReq] = useState<Req>({ id: featured[0], n: 0 });
  const kicks = useRef(0);
  const [bp, setBp] = useState<ProjectId>(
    () => startIds(projects, featured)[0] ?? featured[0],
  );
  const [fp, setFp] = useState<ProjectId | null>(null);
  const [src, setSrc] = useState<"browser" | "files">("browser");

  const byId = (id: ProjectId) => projects.find((p) => p.id === id) as Project;
  const patch = (app: AppId, p: Partial<WS>) =>
    setWs((s) => ({ ...s, [app]: { ...s[app], ...p } }));
  const top = [...order].reverse().find((a) => ws[a].st === "open");

  const raise = (app: AppId) => {
    setOrder((o) =>
      o[o.length - 1] === app ? o : [...o.filter((a) => a !== app), app],
    );
    if (app === "browser") setSrc("browser");
    else if (app === "files" && fp) setSrc("files");
  };
  // open, restore or just bring forward, and move focus in
  const summon = (app: AppId) => {
    const kick = ++kicks.current;
    setWs((s) => ({ ...s, [app]: { ...s[app], st: "open", kick } }));
    raise(app);
  };
  const toDock = (app: AppId) =>
    dock.current[app]?.focus({ preventScroll: true });
  const openProject = (id: ProjectId) => {
    setReq((r) => ({ id, n: r.n + 1 }));
    summon("browser");
  };
  const pick = (app: AppId) => {
    const s = ws[app];
    // one window at a time on a phone: the dock only switches
    if (s.st === "open" && top === app && !matchMedia(MOBILE).matches)
      return patch(app, { st: "min" });
    summon(app);
  };

  const onProject = useCallback((id: ProjectId) => {
    setBp(id);
    setSrc("browser");
  }, []);

  const shown = src === "files" && fp ? fp : bp;

  const win = (app: AppId): WinProps => ({
    app,
    label: D.apps[app],
    os,
    st: ws[app].st === "min" ? "min" : "open",
    max: ws[app].max,
    top: top === app,
    x: ws[app].x,
    y: ws[app].y,
    z: order.indexOf(app) + 1,
    slot: SLOT[app],
    instant: START[app].st === "open" && ws[app].kick === 0,
    kick: ws[app].kick,
    dockIcon: () => dock.current[app] ?? null,
    text: {
      min: D.minimize,
      max: D.maximize,
      restore: D.restore,
      close: D.close,
    },
    onFocus: () => raise(app),
    onMin: () => {
      patch(app, { st: "min" });
      toDock(app);
    },
    onMax: () => patch(app, { max: !ws[app].max }),
    onClose: () => {
      patch(app, { st: "closed", max: false, x: 0, y: 0 });
      toDock(app);
    },
    onMove: (x, y) => patch(app, { x, y }),
    onEsc: () => toDock(app),
  });

  return (
    <>
      <div className="hl-box">
        <section className="os" data-os={os} aria-label={D.desktop}>
          <div className="os-wall" aria-hidden>
            {near && (
              <DitherScene
                scenes={["topo"]}
                cell={4}
                fps={6}
                mask="none"
                interactive={false}
                floor={0}
              />
            )}
          </div>
          <Bar os={os} app={top ? D.apps[top] : D.os} />
          <div className="os-desk">
            <Icons
              label={D.icons}
              items={[
                {
                  id: "projects",
                  label: D.iconProjects,
                  icon: "files",
                  open: () => summon("files"),
                },
                {
                  id: "readme",
                  label: D.iconReadme,
                  icon: "readme",
                  open: () => openProject("oss-house"),
                },
              ]}
            />
            {ws.browser.st !== "closed" && (
              <BrowserApp
                w={win("browser")}
                projects={projects}
                featured={featured}
                labels={labels}
                near={near}
                req={req}
                onProject={onProject}
              />
            )}
            {ws.terminal.st !== "closed" && (
              <TerminalApp
                w={win("terminal")}
                projects={projects}
                labels={labels}
                onOpen={openProject}
              />
            )}
            {ws.files.st !== "closed" && (
              <FilesApp
                w={win("files")}
                projects={projects}
                labels={labels}
                sel={fp}
                onSelect={(id) => {
                  setFp(id);
                  setSrc("files");
                }}
                onOpen={openProject}
              />
            )}
          </div>
          <Dock
            label={D.dock}
            refs={dock}
            onPick={pick}
            items={APP_IDS.map((app) => ({
              app,
              label: D.apps[app],
              icon: app,
              on: top === app,
              run: ws[app].st !== "closed",
              shown: ws[app].st === "open",
            }))}
          />
        </section>
      </div>
      <Caption p={byId(shown)} labels={labels} />
    </>
  );
}
