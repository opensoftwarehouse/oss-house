"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Labels } from "../browser-pages";
import { type Project, type ProjectId, snapshot, totals } from "../projects";
import { Win, type WinProps } from "./win";

type Entry = { id: number; cmd: string | null; out: ReactNode };

const COMMANDS = [
  "help",
  "ls",
  "cat",
  "open",
  "git",
  "whoami",
  "neofetch",
  "clear",
];
const NEEDS_PROJECT = new Set(["cat", "open"]);

const SNAKE = String.raw`     ___---___
   .'  _   _  '.
  /   (o) ___)  \
 |   .-'-'   '.  |
 |  (   ____   ) |
  \  '-'    '-' /
   '._       _.'
      '-----'`;

// a stable fake hash, so the same project is always the same commit
function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

const slug = (s: string) => s.toLowerCase().replace(/\s+/g, "-");

function Row({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div className="os-t-row">
      <b>{k}</b>
      <span>{children}</span>
    </div>
  );
}

function Neofetch() {
  return (
    <div className="os-t-fetch">
      <pre className="os-t-snake" aria-hidden>
        {SNAKE}
      </pre>
      <div>
        <div className="os-t-hi">visitor@oss-house</div>
        <div className="os-t-dim">-----------------</div>
        <Row k="OS">oss os</Row>
        <Row k="Host">OSS House, 2 people</Row>
        <Row k="Projects">
          {totals.projects} ({totals.projects - 1} open source)
        </Row>
        <Row k="Commits">{totals.commits}</Row>
        <Row k="Stars">{totals.stars}</Row>
        <Row k="Rust">{totals.rust} projects</Row>
        <Row k="Serverless">{totals.serverless} projects</Row>
        <Row k="Snapshot">{snapshot}</Row>
      </div>
    </div>
  );
}

/** The terminal: a fake shell over the house's projects. */
export function TerminalApp({
  w,
  projects,
  labels,
  onOpen,
}: {
  w: WinProps;
  projects: Project[];
  labels: Labels;
  /** show a project in the Browser */
  onOpen: (id: ProjectId) => void;
}) {
  const D = labels.page.desk;
  const what = (p: Project) => labels.projects[p.id].what;
  const seq = useRef(1);
  const input = useRef<HTMLInputElement>(null);
  const out = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  // already run when the window opens, so the depth behind the browser reads
  const [entries, setEntries] = useState<Entry[]>([
    { id: 0, cmd: "neofetch", out: <Neofetch /> },
  ]);
  const [value, setValue] = useState("");
  const [past, setPast] = useState<string[]>([]);
  const [at, setAt] = useState(-1);
  const [draft, setDraft] = useState("");

  // biome-ignore lint/correctness/useExhaustiveDependencies: scrolls when a command adds an entry
  useEffect(() => {
    // the first paint keeps the top of the screen: the neofetch
    if (!seen.current) {
      seen.current = true;
      return;
    }
    const el = out.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  const find = (q?: string) => {
    const s = q ? slug(q) : "";
    return projects.find((p) => p.id === s || slug(p.name) === s);
  };

  const exec = (line: string): ReactNode | null => {
    const [cmd, ...args] = line.trim().split(/\s+/);
    const arg = args.join(" ");
    switch (cmd) {
      case "help":
        return (
          <>
            <Row k="help">list the commands</Row>
            <Row k="ls">list the projects</Row>
            <Row k="cat <project>">what it is, in numbers</Row>
            <Row k="open <project>">show it in the Browser</Row>
            <Row k="git log">the latest projects, as commits</Row>
            <Row k="whoami">who is asking</Row>
            <Row k="neofetch">the house, at a glance</Row>
            <Row k="clear">clear the screen</Row>
          </>
        );
      case "ls":
        return (
          <div className="os-t-ls">
            {projects.map((p) => (
              <span key={p.id} data-lang={p.lang}>
                {p.id}
              </span>
            ))}
          </div>
        );
      case "cat": {
        if (!arg) return <span>usage: cat &lt;project&gt;</span>;
        const p = find(arg);
        if (!p) return <span>cat: {arg}: no such project</span>;
        return (
          <>
            <div className="os-t-hi">{p.name}</div>
            <div>{what(p)}</div>
            <Row k="lang">{p.lang}</Row>
            <Row k="stars">{p.stars}</Row>
            <Row k="commits">{p.commits}</Row>
            <Row k="authors">{p.authors.join(", ")}</Row>
            {p.site && (
              <Row k="site">
                <a href={p.site} target="_blank" rel="noopener noreferrer">
                  {p.site}
                </a>
              </Row>
            )}
            <Row k="repo">
              {p.private ? (
                labels.common.private
              ) : (
                <a
                  href={`https://github.com/${p.repo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  github.com/{p.repo}
                </a>
              )}
            </Row>
          </>
        );
      }
      case "open": {
        if (!arg) return <span>usage: open &lt;project&gt;</span>;
        const p = find(arg);
        if (!p) return <span>open: {arg}: no such project</span>;
        onOpen(p.id);
        return (
          <span className="os-t-dim">opening {p.name} in the Browser...</span>
        );
      }
      case "git": {
        if (args[0] !== "log")
          return <span>git: only `git log` is installed here</span>;
        return [...projects]
          .sort((a, b) => b.created.localeCompare(a.created))
          .slice(0, 6)
          .map((p, i) => (
            <div key={p.id} className="os-t-commit">
              <span className="os-t-hi">{hash(p.id)}</span>
              {i === 0 && <span className="os-t-head">(HEAD -&gt; main)</span>}
              <span className="os-t-dim">{p.created}</span>
              <span>
                feat: {p.id}, {what(p)}
              </span>
            </div>
          ));
      }
      case "whoami":
        return (
          <>
            <div>visitor</div>
            <div className="os-t-dim">
              a guest of OSS House: {totals.projects} projects, 2 people, the
              door is open
            </div>
          </>
        );
      case "neofetch":
        return <Neofetch />;
      default:
        return <span>oss: command not found: {cmd}. Try `help`.</span>;
    }
  };

  const submit = () => {
    const line = value.trim();
    setValue("");
    setAt(-1);
    if (!line)
      return setEntries((e) => [
        ...e,
        { id: seq.current++, cmd: "", out: null },
      ]);
    setPast((h) => [line, ...h.filter((x) => x !== line)].slice(0, 50));
    if (line === "clear") return setEntries([]);
    // run it here, not in the updater: `open` sets state elsewhere
    const entry = { id: seq.current++, cmd: line, out: exec(line) };
    setEntries((e) => [...e, entry]);
  };

  const complete = () => {
    const parts = value.split(/\s+/);
    const last = parts[parts.length - 1];
    const pool =
      parts.length === 1
        ? COMMANDS
        : parts.length === 2 && NEEDS_PROJECT.has(parts[0])
          ? projects.map((p) => p.id)
          : parts.length === 2 && parts[0] === "git"
            ? ["log"]
            : [];
    const hits = pool.filter((c) => c.startsWith(last.toLowerCase()));
    if (!hits.length) return;
    if (hits.length === 1) {
      const solo = hits[0];
      const more = parts.length === 1 && NEEDS_PROJECT.has(solo);
      return setValue(
        `${[...parts.slice(0, -1), solo].join(" ")}${more || solo === "git" ? " " : ""}`,
      );
    }
    // the longest prefix they share, and the choices as a shell lists them
    let pre = hits[0];
    for (const h of hits) while (!h.startsWith(pre)) pre = pre.slice(0, -1);
    if (pre.length > last.length)
      return setValue([...parts.slice(0, -1), pre].join(" "));
    setEntries((e) => [
      ...e,
      {
        id: seq.current++,
        cmd: value,
        out: (
          <div className="os-t-ls">
            {hits.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>
        ),
      },
    ]);
  };

  const recall = (to: number) => {
    if (to < -1 || to >= past.length) return;
    if (at === -1) setDraft(value);
    setAt(to);
    setValue(to === -1 ? draft : past[to]);
  };

  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      recall(at + 1);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      recall(at - 1);
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setEntries([]);
    }
  };

  return (
    <Win w={w}>
      {/* the whole screen is one click target for the prompt, like a terminal */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: forwards a click to the input, which is the real control */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the input takes the keys */}
      <div
        className="os-term"
        onClick={() => {
          if (getSelection()?.isCollapsed)
            input.current?.focus({ preventScroll: true });
        }}
      >
        <div ref={out} className="os-term-out">
          <div role="log" aria-label={D.terminalOut}>
            {entries.map((e) => (
              <div key={e.id} className="os-t-entry">
                {e.cmd !== null && (
                  <div className="os-t-line">
                    <span className="os-t-ps">visitor@oss:~$</span> {e.cmd}
                  </div>
                )}
                {e.out}
              </div>
            ))}
          </div>
          <label className="os-t-line os-t-in">
            <span className="os-t-ps">visitor@oss:~$</span>
            <input
              ref={input}
              data-autofocus
              aria-label={D.terminalInput}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={key}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
            />
          </label>
        </div>
      </div>
    </Win>
  );
}
