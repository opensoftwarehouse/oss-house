"use client";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Globe,
  Lock,
  Plus,
  RotateCw,
  X,
} from "lucide-react";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import {
  BlockedPage,
  FRAMEABLE,
  filterProjects,
  Glyph,
  hostOf,
  isFrame,
  type Labels,
  NewTabPage,
  NotFoundPage,
  type Page,
  RepoPage,
  urlOf,
} from "../browser-pages";
import type { Project, ProjectId } from "../projects";
import { Win, type WinProps } from "./win";

type Tab = { key: number; hist: Page[]; i: number; rev: number };

/** Asks the browser to show a project; n changes on every ask. */
export type Req = { id: ProjectId; n: number };

const TABS = 5; // tabs open to start with
const ALIVE = 2; // iframes kept mounted, the active one included
const HINT = 2800;
const NEW: Page = { k: "new" };
const SANDBOX =
  "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads";

/** The address bar: shows the page, and while edited filters our projects. */
function Omnibox({
  page,
  url,
  list,
  what,
  labels,
  onGo,
}: {
  page: Page;
  url: string;
  list: Project[];
  what: (p: Project) => string;
  labels: Labels["page"]["desk"];
  onGo: (page: Page) => void;
}) {
  const id = useId();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [at, setAt] = useState(-1);
  const dirty = draft !== url;
  const options = editing ? filterProjects(list, dirty ? draft : "", what) : [];
  const open = options.length > 0;

  const commit = (p: Project | undefined) => {
    setEditing(false);
    if (p) return onGo({ k: "p", id: p.id });
    if (draft.trim() && dirty) onGo({ k: "nf", q: draft.trim() });
  };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!editing) return setEditing(true);
      const n = options.length;
      setAt((a) => (e.key === "ArrowDown" ? (a + 1) % n : (a - 1 + n) % n));
    } else if (e.key === "Enter") {
      e.preventDefault();
      commit(at >= 0 ? options[at] : dirty ? options[0] : undefined);
      e.currentTarget.blur();
    } else if (e.key === "Escape") {
      // closes the list only; the window keeps its focus
      e.stopPropagation();
      setEditing(false);
      e.currentTarget.blur();
    }
  };

  return (
    <div className="hl-omni" data-open={open || undefined}>
      <span className="hl-lock" aria-hidden>
        {page.k === "p" ? (
          <Lock className="size-3" strokeWidth={2} />
        ) : (
          <Globe className="size-3" strokeWidth={2} />
        )}
      </span>
      <input
        role="combobox"
        aria-label={labels.address}
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && at >= 0 ? `${id}-o${at}` : undefined}
        value={editing ? draft : url}
        placeholder={labels.searchHint}
        autoComplete="off"
        spellCheck={false}
        onFocus={(e) => {
          setDraft(url);
          setAt(-1);
          setEditing(true);
          e.currentTarget.select();
        }}
        onBlur={() => setEditing(false)}
        onChange={(e) => {
          setDraft(e.target.value);
          setAt(-1);
        }}
        onKeyDown={key}
      />
      {open && (
        <div
          id={`${id}-list`}
          className="hl-drop"
          role="listbox"
          aria-label={labels.suggestions}
        >
          {options.map((p, i) => (
            // biome-ignore lint/a11y/useFocusableInteractive: the combobox input keeps focus (aria-activedescendant)
            // biome-ignore lint/a11y/useKeyWithClickEvents: the combobox input owns the keys
            <div
              key={p.id}
              id={`${id}-o${i}`}
              role="option"
              aria-selected={i === at}
              data-on={i === at || undefined}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setAt(i)}
              onClick={() => commit(p)}
            >
              <span className="hl-dial-ico">
                <Glyph name={p.name} />
              </span>
              <b>{p.name}</b>
              <span className="hl-opt-url">{hostOf(p)}</span>
              <span className="hl-opt-what">{what(p)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** The projects the browser starts with, the live sites first: they are what it is for. */
export const startIds = (projects: Project[], featured: ProjectId[]) =>
  featured
    .filter((f) => projects.some((p) => p.id === f))
    .sort((a, b) => +FRAMEABLE.has(b) - +FRAMEABLE.has(a))
    .slice(0, TABS);

/** The browser app: tabs, address bar, live iframes and our own pages. */
export function BrowserApp({
  w,
  projects,
  featured,
  labels,
  near,
  req,
  onProject,
}: {
  w: WinProps;
  /** every open project: what the browser can reach */
  projects: Project[];
  /** the ones that start as tabs, best first */
  featured: ProjectId[];
  labels: Labels;
  /** the section is close to the viewport: only now do frames load */
  near: boolean;
  req: Req;
  /** the project of the active tab, when it shows one */
  onProject: (id: ProjectId) => void;
}) {
  const D = labels.page.desk;
  const C = labels.common;
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const seq = useRef(0);
  const byId = (pid: ProjectId) =>
    projects.find((p) => p.id === pid) as Project;
  const what = (p: Project) => labels.projects[p.id].what;

  const [tabs, setTabs] = useState<Tab[]>(() =>
    startIds(projects, featured).map((f, key) => ({
      key,
      hist: [{ k: "p", id: f }],
      i: 0,
      rev: 0,
    })),
  );
  const [active, setActive] = useState(0);
  const [mru, setMru] = useState([0]);
  const [done, setDone] = useState<ReadonlySet<string>>(new Set());
  const [hint, setHint] = useState<"idle" | "show" | "seen">("idle");

  // seq starts after the tabs we made
  if (seq.current === 0) seq.current = tabs.length;

  useEffect(() => {
    if (hint !== "show") return;
    const timer = window.setTimeout(() => setHint("seen"), HINT);
    return () => window.clearTimeout(timer);
  }, [hint]);

  const tab = tabs.find((x) => x.key === active) ?? tabs[0];
  const page = tab.hist[tab.i];
  const project = page.k === "p" ? byId(page.id) : undefined;

  useEffect(() => {
    if (project) onProject(project.id);
  }, [project, onProject]);

  const pick = (key: number) => {
    setActive(key);
    setMru((m) => [key, ...m.filter((k) => k !== key)].slice(0, 4));
  };

  // a project asked for from the terminal, the files or an icon
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once per ask
  useEffect(() => {
    if (!req.n) return;
    const at = tabs.find((x) => {
      const p = x.hist[x.i];
      return p.k === "p" && p.id === req.id;
    });
    if (at) return pick(at.key);
    const key = seq.current++;
    setTabs((ts) => [
      ...ts,
      { key, hist: [{ k: "p", id: req.id }], i: 0, rev: 0 },
    ]);
    pick(key);
  }, [req.n]);

  const go = (page: Page) =>
    setTabs((ts) =>
      ts.map((x) =>
        x.key === tab.key
          ? { ...x, hist: [...x.hist.slice(0, x.i + 1), page], i: x.i + 1 }
          : x,
      ),
    );
  const step = (d: number) =>
    setTabs((ts) =>
      ts.map((x) => (x.key === tab.key ? { ...x, i: x.i + d } : x)),
    );
  const reload = () =>
    setTabs((ts) =>
      ts.map((x) => (x.key === tab.key ? { ...x, rev: x.rev + 1 } : x)),
    );
  const fresh = (rest: Tab[]) => {
    const key = seq.current++;
    setTabs([...rest, { key, hist: [NEW], i: 0, rev: 0 }]);
    pick(key);
  };
  const close = (key: number) => {
    const at = tabs.findIndex((x) => x.key === key);
    const rest = tabs.filter((x) => x.key !== key);
    setMru((m) => m.filter((k) => k !== key));
    if (!rest.length) return fresh(rest);
    setTabs(rest);
    if (key === active) pick(rest[Math.min(at, rest.length - 1)].key);
  };
  const tabKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = tabs.findIndex((x) => x.key === active);
    const to = {
      ArrowRight: (at + 1) % tabs.length,
      ArrowLeft: (at - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key];
    if (to === undefined) {
      if (e.key === "Delete") close(active);
      return;
    }
    e.preventDefault();
    pick(tabs[to].key);
    root.current
      ?.querySelector<HTMLElement>(`[id="${uid}-tab-${tabs[to].key}"]`)
      ?.focus();
  };

  const title = (p: Page) =>
    p.k === "p" ? byId(p.id).name : p.k === "new" ? D.newTab : D.notFoundTab;
  const url = project ? urlOf(project) : page.k === "nf" ? page.q : "";
  const alive = new Set(
    mru
      .filter((k) => {
        const x = tabs.find((t) => t.key === k);
        return x && isFrame(x.hist[x.i], byId);
      })
      .slice(0, ALIVE),
  );
  const frames = tabs.filter((x) => alive.has(x.key) && near);
  const fk = (x: Tab) =>
    `${x.key}:${(x.hist[x.i] as { id: string }).id}:${x.rev}`;
  const loading = frames.some((x) => x.key === active && !done.has(fk(x)));

  const bar = (
    <div
      className="hl-tablist"
      role="tablist"
      aria-label={D.tabs}
      onKeyDown={tabKeys}
    >
      {tabs.map((x) => {
        const p = x.hist[x.i];
        const on = x.key === active;
        return (
          <div key={x.key} className="hl-tab" data-on={on || undefined}>
            <button
              type="button"
              role="tab"
              id={`${uid}-tab-${x.key}`}
              aria-selected={on}
              aria-controls={`${uid}-page`}
              tabIndex={on ? 0 : -1}
              onClick={() => pick(x.key)}
            >
              {p.k === "p" ? (
                <Glyph name={byId(p.id).name} />
              ) : (
                <Globe className="size-3" strokeWidth={2} aria-hidden />
              )}
              <span>{title(p)}</span>
            </button>
            <button
              type="button"
              className="hl-x"
              tabIndex={-1}
              aria-label={`${D.close} ${title(p)}`}
              onClick={() => close(x.key)}
            >
              <X className="size-3" strokeWidth={2} aria-hidden />
            </button>
          </div>
        );
      })}
      <button
        type="button"
        className="hl-plus"
        aria-label={D.newTab}
        onClick={() => fresh(tabs)}
      >
        <Plus className="size-3.5" strokeWidth={2} aria-hidden />
      </button>
    </div>
  );

  return (
    <Win w={w} bar={bar}>
      <div ref={root} className="hl-app">
        <div className="hl-tool">
          <button
            type="button"
            className="hl-nav"
            aria-label={D.back}
            disabled={tab.i === 0}
            onClick={() => step(-1)}
          >
            <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden />
          </button>
          <button
            type="button"
            className="hl-nav"
            aria-label={D.forward}
            disabled={tab.i >= tab.hist.length - 1}
            onClick={() => step(1)}
          >
            <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
          </button>
          <button
            type="button"
            className="hl-nav"
            aria-label={D.reload}
            disabled={page.k === "new"}
            onClick={reload}
          >
            <RotateCw className="size-4" strokeWidth={1.75} aria-hidden />
          </button>
          <Omnibox
            key={`${tab.key}:${tab.i}`}
            page={page}
            url={url}
            list={projects}
            what={what}
            labels={D}
            onGo={go}
          />
          {project ? (
            <a
              className="hl-nav"
              href={urlOf(project)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={D.openReal}
              title={D.openReal}
            >
              <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden />
            </a>
          ) : (
            <button
              type="button"
              className="hl-nav"
              aria-label={D.openReal}
              disabled
            >
              <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden />
            </button>
          )}
          <i className="hl-prog" data-on={loading || undefined} aria-hidden />
        </div>

        <div
          className="hl-page"
          role="tabpanel"
          id={`${uid}-page`}
          aria-labelledby={`${uid}-tab-${tab.key}`}
          aria-busy={loading}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse" && hint === "idle" && frames.length)
              setHint("show");
          }}
          onPointerDown={() => setHint("seen")}
        >
          {frames.map((x) => {
            const p = byId((x.hist[x.i] as { id: ProjectId }).id);
            const k = fk(x);
            return (
              <iframe
                key={k}
                className="hl-frame"
                src={urlOf(p)}
                title={`${p.name}, ${hostOf(p)}`}
                sandbox={SANDBOX}
                allow="fullscreen; clipboard-write"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                hidden={x.key !== active}
                onLoad={() => setDone((d) => new Set(d).add(k))}
              />
            );
          })}
          {page.k === "new" && (
            <NewTabPage
              key={tab.key}
              list={projects}
              what={what}
              labels={D}
              onGo={go}
            />
          )}
          {page.k === "nf" && (
            <NotFoundPage q={page.q} list={projects} labels={D} onGo={go} />
          )}
          {project && !project.site && (
            <RepoPage p={project} what={what(project)} labels={D} common={C} />
          )}
          {project?.site && !FRAMEABLE.has(project.id) && (
            <BlockedPage p={project} labels={D} />
          )}
          {isFrame(page, byId) && !near && <div className="hl-pg" />}
          <p
            className="hl-hint"
            data-on={hint === "show" || undefined}
            aria-hidden
          >
            {D.hint}
          </p>
        </div>
      </div>
    </Win>
  );
}
