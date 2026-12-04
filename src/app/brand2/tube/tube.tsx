"use client";

import { ArrowUpRight, Pause, Play } from "lucide-react";
import {
  type CSSProperties,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import type { t } from "@/i18n/generated";
import { github, type Project } from "../projects";

type Labels = typeof t.app.brand2;

const STRIKE_MS = 2600;

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const subscribeReduced = (onChange: () => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

// Every name sits in the glass at once as an unlit ghost; one is struck
// forward. Values snap, never tween: the new one lights at full, the old one
// keeps an afterglow for one beat.
export function Stack({
  projects,
  labels,
}: {
  projects: Project[];
  labels: Labels;
}) {
  const still = useSyncExternalStore(subscribeReduced, reduced, () => false);
  const [paused, setPaused] = useState(false);
  const [{ lit, last }, setStrike] = useState<{
    lit: number;
    last: number | null;
  }>({ lit: 0, last: null });

  useEffect(() => {
    if (still || paused) return;
    const id = window.setInterval(() => {
      setStrike((s) => ({ last: s.lit, lit: (s.lit + 1) % projects.length }));
    }, STRIKE_MS);
    return () => window.clearInterval(id);
  }, [still, paused, projects.length]);

  const T = labels.tube;

  return (
    <div className="tb-stack-wrap">
      <div className="tb-stack" aria-hidden>
        {projects.map((p, i) => (
          <span
            key={p.id}
            className="tb-ghost"
            data-lit={i === lit || undefined}
            data-after={i === last && i !== lit ? "" : undefined}
            style={{ "--d": (i % 5) - 2 } as CSSProperties}
          >
            {p.name}
          </span>
        ))}
      </div>
      {!still && (
        <button
          type="button"
          className="tb-pause"
          onClick={() => setPaused((v) => !v)}
          aria-label={paused ? T.resume : T.pause}
        >
          {paused ? (
            <Play className="size-3.5" strokeWidth={1.5} aria-hidden />
          ) : (
            <Pause className="size-3.5" strokeWidth={1.5} aria-hidden />
          )}
        </button>
      )}
    </div>
  );
}

// A digit cell: all ten numerals stacked as ghosts, the right one lit.
export function Nixie({ value, label }: { value: number; label: string }) {
  const digits = String(value).split("");
  return (
    <div className="tb-nixie">
      <span className="tb-tubes" aria-hidden>
        {digits.map((d, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a digit's place is its identity
          <span key={i} className="tb-tube">
            {"0123456789".split("").map((n) => (
              <span key={n} data-lit={n === d || undefined}>
                {n}
              </span>
            ))}
          </span>
        ))}
      </span>
      <span className="tb-nixie-label">
        <span className="sr-only">{value} </span>
        {label}
      </span>
    </div>
  );
}

// The panel: every project present and unlit, pointing or focusing lights
// one and its readout.
export function Panel({
  projects,
  labels,
}: {
  projects: Project[];
  labels: Labels;
}) {
  const [at, setAt] = useState(9);
  const p = projects[at];
  const C = labels.common;
  const P = labels.projects[p.id];
  const groups = ["house", "pair", "solo"] as const;

  return (
    <div className="tb-panel">
      <div className="tb-names">
        {groups.map((g) => (
          <div key={g} className="tb-group" data-group={g}>
            <p className="tb-group-name">{C.groups[g]}</p>
            <ul>
              {projects.map((item, i) =>
                item.group === g ? (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-pressed={at === i}
                      onClick={() => setAt(i)}
                      onPointerEnter={(e) =>
                        e.pointerType === "mouse" && setAt(i)
                      }
                      className="tb-name"
                    >
                      {item.name}
                    </button>
                  </li>
                ) : null,
              )}
            </ul>
          </div>
        ))}
      </div>

      <div className="tb-readout">
        <p className="tb-read-name">{p.name}</p>
        <p className="tb-read-what">{P.what}</p>
        <p className="tb-read-flow">
          {P.flow.a} <span>{P.flow.ab}</span> {P.flow.b}{" "}
          <span>{P.flow.bc}</span> {P.flow.c}
        </p>
        <div className="tb-read-nums">
          <Nixie value={p.commits} label={C.commits} />
          <Nixie value={p.stars} label={C.stars} />
        </div>
        <p className="tb-read-meta">
          {p.authors.join(` ${C.and} `)} · {p.lang} ·{" "}
          {p.created.split("-").reverse().join(".")}
          {p.serverless && <> · {C.serverless}</>}
        </p>
        <div className="tb-read-links">
          {p.private ? (
            <span>{C.private}</span>
          ) : (
            <a href={github(p)}>
              {C.source}
              <ArrowUpRight
                className="size-3.5"
                strokeWidth={1.5}
                aria-hidden
              />
            </a>
          )}
          {p.site && (
            <a href={p.site}>
              {C.site}
              <ArrowUpRight
                className="size-3.5"
                strokeWidth={1.5}
                aria-hidden
              />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
