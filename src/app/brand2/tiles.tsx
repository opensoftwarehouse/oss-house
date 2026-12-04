import { Check } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Logo } from "@/components/logo";
import { t } from "@/i18n/generated";

// 0.security's numbered tiles: a small product window on a dithered field,
// then the number, the title and one line. Every window shows only facts from
// the project's README: better-intl's own example, facet's agent commands,
// deskline's four steps, partyline's crew and connection modes, Converter
// Hub's formats, garden-log's formula and crop coefficients.
export function Tiles() {
  const T = t.app.brand2.page.tiles;
  const tiles: {
    key: "libs" | "desktop" | "realtime" | "terminal" | "browser" | "data";
    ctx: string;
    win: ReactNode;
  }[] = [
    { key: "libs", ctx: "better-intl", win: <Libs /> },
    { key: "desktop", ctx: "facet", win: <Desktop /> },
    { key: "realtime", ctx: "deskline", win: <Realtime /> },
    { key: "terminal", ctx: "partyline", win: <Terminal /> },
    { key: "browser", ctx: "Converter Hub", win: <Browser /> },
    { key: "data", ctx: "garden-log", win: <Data /> },
  ];

  return (
    <ol className="tl-grid">
      {tiles.map((tile, i) => {
        const copy = T[tile.key];
        return (
          <li key={tile.key} className="tl">
            <div className="tl-top" aria-hidden>
              <div className="tl-win">
                <div className="tl-win-bar">
                  <Logo compact animate={false} className="tl-win-logo" />
                  <span>oss house</span>
                  <span className="tl-win-ctx">{tile.ctx}</span>
                </div>
                <div className="tl-win-body">{tile.win}</div>
              </div>
            </div>
            <div className="tl-text">
              <span className="tl-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{copy.title}</h3>
              <p>{copy.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Libs() {
  const rows = [
    ["export default {", null],
    ['  title: { en: "Hello", pt: "Olá" },', "typed"],
    ["}", null],
    ['t.homepage.title  // "Olá"', null],
  ] as const;
  return (
    <>
      <div className="tl-row-head">
        <span>app/homepage/t.ts</span>
        <span>en · pt</span>
      </div>
      {rows.map(([code, tag], i) => (
        <div key={code} className="tl-code" data-hot={tag ? "" : undefined}>
          <span className="tl-ln">{i + 1}</span>
          <code>{code}</code>
          {tag && <span className="tl-tag is-good">{tag}</span>}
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
      {agents.map(([name, cmd]) => (
        <div key={name} className="tl-kv">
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
        <div key={step} className="tl-step" data-done={i < 2 || undefined}>
          <span className="tl-step-mark">
            {i < 2 ? <Check className="size-3" strokeWidth={3} /> : i + 1}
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
      {players.map(([frame, name, mode]) => (
        <div key={name} className="tl-player">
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
        {["CSV", "JSON", "YAML", "XML", "Markdown"].map((f) => (
          <span key={f} className="tl-chip">
            {f}
          </span>
        ))}
      </div>
      <div className="tl-kv">
        <span className="tl-dot" />
        <b>SQLite</b>
        <code>tables → export</code>
      </div>
      <div className="tl-kv">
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
      <div className="tl-code" data-hot="">
        <span className="tl-ln">=</span>
        <code>(et0 * kc - rain) * area</code>
      </div>
      <div className="tl-kv">
        <span className="tl-dot" />
        <b>corn</b>
        <code>kc 1.2</code>
      </div>
      <div className="tl-kv">
        <span className="tl-dot" />
        <b>strawberry</b>
        <code>kc 0.85</code>
      </div>
    </>
  );
}
