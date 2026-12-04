import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { ProjectId } from "../projects";

// Interfaces for the four projects with no public site, built only from what
// their READMEs show: better-intl's own t.ts example, garden-log's irrigation
// formula and crop coefficients, the kanban's OSS-12 ids and shortcuts,
// partyline's real flag and connection modes plus its own crew sprites.
// Text stays in code, ids and product words, so it reads the same in en/pt.
export function Mini({ id, className }: { id: ProjectId; className?: string }) {
  return (
    <figure className={cn("mini", `mini-${id}`, className)} aria-hidden>
      {id === "better-intl" && <BetterIntl />}
      {id === "garden-log" && <GardenLog />}
      {id === "oss" && <Kanban />}
      {id === "partyline" && <Partyline />}
    </figure>
  );
}

function Code({ file, children }: { file: string; children: ReactNode }) {
  return (
    <div className="mini-code">
      <div className="mini-tab">{file}</div>
      <pre>{children}</pre>
    </div>
  );
}

function BetterIntl() {
  return (
    <>
      <Code file="app/homepage/t.ts">
        <span className="k">export default</span> {"{\n"}
        {"  title: { "}
        <span className="s">en</span>:{" "}
        <span className="q">"Hello {"{name}"}"</span>
        {", "}
        <span className="s">pt</span>:{" "}
        <span className="q">"Olá {"{name}"}"</span>
        {" },\n}"}
      </Code>
      <div className="mini-out">
        <code>t.homepage.title({'{ name: "Ada" }'})</code>
        <span>"Olá Ada"</span>
      </div>
    </>
  );
}

function GardenLog() {
  return (
    <>
      <Code file="irrigation.ts">
        <span className="k">const</span> liters = (et0 * kc - rain) * area
        {"\n\n"}
        <span className="c">{"// FAO-56 mid-season"}</span>
        {"\nkc.corn       = "}
        <span className="n">1.2</span>
        {"\nkc.strawberry = "}
        <span className="n">0.85</span>
      </Code>
      <div className="mini-chips">
        <span>Open-Meteo</span>
        <span>ET0</span>
        <span>localStorage</span>
      </div>
    </>
  );
}

function Kanban() {
  const lanes = [
    ["Todo", ["OSS-10", "OSS-11"]],
    ["Doing", ["OSS-12"]],
    ["Done", ["OSS-8", "OSS-9"]],
  ] as const;
  return (
    <>
      <div className="mini-lanes">
        {lanes.map(([lane, cards]) => (
          <div key={lane} className="mini-lane">
            <span className="mini-lane-name">{lane}</span>
            {cards.map((card) => (
              <span
                key={card}
                className="mini-card"
                data-done={lane === "Done" || undefined}
              >
                <b>{card}</b>
                <i />
                <i />
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="mini-keys">
        <kbd>C</kbd> create <kbd>⌘</kbd>
        <kbd>K</kbd> everything
      </div>
    </>
  );
}

function Partyline() {
  return (
    <div className="mini-term">
      <div className="mini-term-title">PARTYLINE</div>
      <Image
        src="/brand2/shots/partyline-crew.png"
        width={864}
        height={144}
        alt=""
        className="mini-crew"
      />
      <div className="mini-term-modes">
        <span>LAN</span>
        <span>NET</span>
        <span>RELAY</span>
      </div>
      <code className="mini-term-cmd">$ partyline --bots 3</code>
    </div>
  );
}
