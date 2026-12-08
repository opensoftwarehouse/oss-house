import { ArrowUpRight, Check, GitCommitHorizontal, Star } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Logo } from "@/components/logo";
import { t } from "@/i18n/generated";
import { Avatars } from "./_shared/avatars";
import { github, type ProjectId, projects } from "./projects";
import { TileGrid } from "./tile-grid";
import { Timeline } from "./timeline";
import "./tiles.css";

// 0.security's numbered tiles: a small product window on a dithered field,
// then the number, the title and one line. Every window shows only facts from
// the project's README: better-intl's own example, facet's agent commands,
// deskline's four steps, partyline's crew and connection modes, Converter
// Hub's formats, garden-log's formula and crop coefficients.
export function Tiles() {
  const L = t.app.brand2;
  const T = L.page.tiles;
  const C = L.common;
  const tiles: {
    key: "libs" | "desktop" | "realtime" | "terminal" | "browser" | "data";
    id: ProjectId;
    ctx: string;
    win: ReactNode;
  }[] = [
    { key: "libs", id: "better-intl", ctx: "better-intl", win: <Libs /> },
    { key: "desktop", id: "facet", ctx: "facet", win: <Desktop /> },
    { key: "realtime", id: "deskline", ctx: "deskline", win: <Realtime /> },
    { key: "terminal", id: "partyline", ctx: "partyline", win: <Terminal /> },
    {
      key: "browser",
      id: "converter-hub",
      ctx: "Converter Hub",
      win: <Browser />,
    },
    { key: "data", id: "garden-log", ctx: "garden-log", win: <Data /> },
  ];

  return (
    <TileGrid
      cards={tiles.map((tile, i) => {
        const copy = T[tile.key];
        const num = String(i + 1).padStart(2, "0");
        const p = projects.find((x) => x.id === tile.id);
        return {
          key: tile.key,
          label: `${copy.title}. ${T.flip}`,
          closeLabel: `${T.back}: ${copy.title}`,
          closeText: T.backShort,
          front: (
            <>
              <div className="tl-top" aria-hidden>
                <Timeline className="tl-win">
                  <div className="tl-win-bar">
                    <Logo compact animate={false} className="tl-win-logo" />
                    <span>oss house</span>
                    <span className="tl-win-ctx">{tile.ctx}</span>
                  </div>
                  <div className="tl-win-body">{tile.win}</div>
                </Timeline>
              </div>
              <div className="tl-text">
                <div className="tl-meta" aria-hidden>
                  <span className="tl-num">{num}</span>
                  <i />
                  <span className="tl-peek">{p?.name ?? tile.ctx}</span>
                </div>
                <h3>{copy.title}</h3>
                <p>{copy.body}</p>
              </div>
            </>
          ),
          back: p ? (
            <>
              <div className="tl-back-top" aria-hidden>
                <span className="tl-num">{num}</span>
                <span>{T.behind}</span>
              </div>
              <div className="tl-back-main">
                <h3 className="tl-back-name">{p.name}</h3>
                <p className="tl-back-what">{L.projects[p.id].what}</p>
                <ul className="tl-back-meta">
                  <li>{p.lang}</li>
                  <li>
                    <Star aria-hidden /> {p.stars}
                    <span className="sr-only"> {C.stars}</span>
                  </li>
                  <li>
                    <GitCommitHorizontal aria-hidden /> {p.commits}
                    <span className="sr-only"> {C.commits}</span>
                  </li>
                  <li className="tl-back-live">
                    <i aria-hidden />
                    {p.private
                      ? C.private
                      : p.serverless
                        ? C.serverless
                        : C.open}
                  </li>
                </ul>
              </div>
              <div className="tl-back-links">
                <Avatars users={p.authors} size={24} />
                {!p.private && (
                  <a href={github(p)} target="_blank" rel="noreferrer">
                    {C.source}
                    <ArrowUpRight aria-hidden />
                  </a>
                )}
                {p.site && (
                  <a href={p.site} target="_blank" rel="noreferrer">
                    {C.site}
                    <ArrowUpRight aria-hidden />
                  </a>
                )}
              </div>
            </>
          ) : null,
        };
      })}
    />
  );
}

function Libs() {
  const rows = [
    ["export default {", null, 500],
    ['  title: { en: "Hello", pt: "Olá" },', "typed", 1200],
    ["}", null, 1900],
    ['t.homepage.title  // "Olá"', null, 2900],
  ] as const;
  return (
    <>
      <div className="tl-row-head">
        <span>app/homepage/t.ts</span>
        <span>en · pt</span>
      </div>
      {rows.map(([code, tag, at], i) => (
        <div
          key={code}
          className="tl-code"
          data-hot={tag ? "" : undefined}
          data-at={at}
        >
          <span className="tl-ln">{i + 1}</span>
          <code>{code}</code>
          {tag && (
            <span
              className="tl-tag is-good"
              data-at={at + 700}
              data-state="pop"
            >
              {tag}
            </span>
          )}
        </div>
      ))}
    </>
  );
}

function Desktop() {
  const agents = [
    ["Claude", "claude -p"],
    ["Codex", "codex-acp"],
    ["Gemini", "agy acp"],
    ["Grok", "grok agent stdio"],
  ];
  return (
    <>
      <div className="tl-row-head">
        <span>agents</span>
        <span>6 CLIs</span>
      </div>
      {agents.map(([name, cmd], i) => (
        <div
          key={name}
          className="tl-kv"
          data-at={600 + i * 800}
          data-state="dim"
        >
          <span className="tl-dot" />
          <b>{name}</b>
          <code>{cmd}</code>
        </div>
      ))}
    </>
  );
}

function Realtime() {
  const S = t.app.brand2.page.tiles.realtime.steps;
  const steps = [S.code, S.accept, S.see, S.control];
  return (
    <>
      <div className="tl-row-head">
        <span>session</span>
        <span>no server</span>
      </div>
      {steps.map((step, i) => (
        <div key={step} className="tl-step" data-at={500 + i * 1200}>
          <span
            className="tl-step-mark"
            data-at={1100 + i * 1200}
            data-state="mark"
          >
            <span className="tl-mark-n">{i + 1}</span>
            <Check className="tl-mark-ok size-3" strokeWidth={3} />
          </span>
          {step}
        </div>
      ))}
    </>
  );
}

function Terminal() {
  // the crew sheet is nine 96px frames: eight players and an empty chair
  const players = [
    [0, "host", "LAN"],
    [3, "bot 1", "NET"],
    [5, "bot 2", "RELAY"],
  ] as const;
  return (
    <>
      <div className="tl-row-head">
        <span>lobby</span>
        <span>--bots 2</span>
      </div>
      {players.map(([frame, name, mode], i) => (
        <div key={name} className="tl-player" data-at={700 + i * 1000}>
          <span
            className="tl-sprite"
            style={{ "--frame": frame } as CSSProperties}
          />
          <b>{name}</b>
          <span className="tl-tag">{mode}</span>
        </div>
      ))}
    </>
  );
}

function Browser() {
  return (
    <>
      <div className="tl-row-head">
        <span>dump.sql</span>
        <span>nothing uploaded</span>
      </div>
      <div className="tl-files">
        {["CSV", "JSON", "YAML", "XML", "Markdown"].map((f, i) => (
          <span
            key={f}
            className="tl-chip"
            data-at={500 + i * 500}
            data-state="dim"
          >
            {f}
          </span>
        ))}
      </div>
      <div className="tl-kv" data-at={3300}>
        <span className="tl-dot" />
        <b>SQLite</b>
        <code>tables → export</code>
      </div>
      <div className="tl-kv" data-at={4100}>
        <span className="tl-dot" />
        <b>XLSX</b>
        <code>split sheets</code>
      </div>
    </>
  );
}

function Data() {
  return (
    <>
      <div className="tl-row-head">
        <span>irrigation</span>
        <span>Open-Meteo</span>
      </div>
      <div className="tl-code" data-hot="" data-at={500}>
        <span className="tl-ln">=</span>
        <code data-at={900} data-state="type">
          (et0 * kc - rain) * area
        </code>
      </div>
      <div className="tl-kv" data-at={2400}>
        <span className="tl-dot" />
        <b>corn</b>
        <code data-at={2900} data-state="type">
          kc 1.2
        </code>
      </div>
      <div className="tl-kv" data-at={3600}>
        <span className="tl-dot" />
        <b>strawberry</b>
        <code data-at={4100} data-state="type">
          kc 0.85
        </code>
      </div>
    </>
  );
}
