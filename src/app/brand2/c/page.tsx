import { ArrowDown, ArrowUpRight, Star } from "lucide-react";
import type { Metadata } from "next";
import { Caveat, Newsreader } from "next/font/google";
import { LocaleToggle } from "@/components/locale-toggle";
import { Logo } from "@/components/logo";
import { setLocale, t } from "@/i18n/generated";
import { GitHubMark } from "../_shared/github-mark";
import { Shot } from "../_shared/shot";
import { VersionNav } from "../_shared/version-nav";
import { github, org, type Project, projects, totals } from "../projects";
import "../_shared/shared.css";
import "./c.css";

// FreeHand's two voices: a marker hand for titles and notes, a book serif
// for the reading text.
const hand = Caveat({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-hand",
});
const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

export async function generateMetadata(): Promise<Metadata> {
  await setLocale();
  return {
    title: `${t.app.brand2.meta.title} · C`,
    description: t.app.brand2.meta.description,
    robots: { index: false },
  };
}

export default async function OptionC() {
  const locale = await setLocale();
  const L = t.app.brand2;
  const C = L.common;
  const N = L.c;

  return (
    <div
      className={`oc ${hand.variable} ${serif.variable}`}
      data-scheme="light"
    >
      <a href="#cases" className="oc-skip">
        {L.skip}
      </a>
      <header className="oc-head">
        <a href="/brand2/c" className="oc-logo">
          <Logo animate={false} label="oss house" />
        </a>
        <div className="oc-head-end">
          <VersionNav
            current="c"
            labels={L.board.options}
            board={L.board.title}
          />
          <LocaleToggle locale={locale} labels={t.components.language} />
        </div>
      </header>

      <main>
        <section className="oc-hero" aria-labelledby="oc-title">
          <h1 id="oc-title" className="oc-title">
            {N.title}
            <br />
            <span className="oc-circled">
              {N.titleCircle}
              <svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden>
                <path
                  pathLength={1}
                  d="M40 26C110 4 250 6 284 34C304 56 276 98 196 108C112 118 22 104 10 70C0 42 40 20 104 14C150 10 190 12 214 18"
                />
              </svg>
            </span>
          </h1>
          <p className="oc-sub">{N.subtitle}</p>
          <p className="oc-authors">
            di0rio<sup>1</sup> · luannzin<sup>1</sup>
            <br />
            <small>
              <sup>1</sup>
              {N.affiliation}
            </small>
          </p>
          <div className="oc-links">
            <a href={org}>
              <GitHubMark />
              {C.source}
            </a>
            <a href="#cases">
              <ArrowDown className="size-5" strokeWidth={2.25} aria-hidden />
              {C.projects}
            </a>
          </div>
        </section>

        <section className="oc-section" aria-labelledby="oc-numbers">
          <h2 id="oc-numbers" className="oc-mark">
            {N.numbers}
          </h2>
          <dl className="oc-stats">
            <div>
              <dd>{totals.commits}</dd>
              <dt>{C.commits}</dt>
            </div>
            <div>
              <dd>12 / {totals.projects}</dd>
              <dt>{C.open}</dt>
            </div>
            <div>
              <dd>{totals.serverless}</dd>
              <dt>{C.serverlessCount}</dt>
            </div>
            <div>
              <dd>2</dd>
              <dt>{C.people}</dt>
            </div>
          </dl>

          <figure className="oc-chart">
            <figcaption>
              <span className="oc-chart-title">{N.chartTitle}</span>
              <span className="oc-legend">
                <i data-kind="pair" /> {N.chartLegendPair}
                <i data-kind="other" /> {N.chartLegendOther}
              </span>
            </figcaption>
            <div className="oc-chart-scroll">
              <Chart projects={projects} callout={N.chartCallout} />
            </div>
            <p>{N.chartNote}</p>
          </figure>
        </section>

        <section id="cases" className="oc-section" aria-labelledby="oc-cases">
          <h2 id="oc-cases" className="oc-mark">
            {N.cases}
          </h2>
          <p className="oc-lead">{C.projectsLead}</p>
          <ul className="oc-cases">
            {projects.map((p) => {
              const note = p.private
                ? C.private
                : p.serverless
                  ? C.serverless
                  : p.group === "pair"
                    ? C.groups.pair
                    : null;
              return (
                <li key={p.id} className="oc-case">
                  <h3>
                    {p.name}
                    {note && <span className="oc-note">{note}!</span>}
                  </h3>
                  <p>{L.projects[p.id].what}</p>
                  <Shot p={p} sizes="(min-width: 1024px) 560px, 92vw" />
                  <p className="oc-meta">
                    {p.authors.join(` ${C.and} `)} · {p.lang} ·{" "}
                    <Star
                      className="size-3.5"
                      strokeWidth={2}
                      aria-label={C.stars}
                    />{" "}
                    {p.stars} · {p.commits} {C.commits.toLowerCase()}
                    {!p.private && (
                      <a href={github(p)}>
                        {C.source}
                        <ArrowUpRight
                          className="size-3.5"
                          strokeWidth={2}
                          aria-hidden
                        />
                      </a>
                    )}
                    {p.site && (
                      <a href={p.site}>
                        {C.site}
                        <ArrowUpRight
                          className="size-3.5"
                          strokeWidth={2}
                          aria-hidden
                        />
                      </a>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="oc-close" aria-labelledby="oc-close">
          <h2 id="oc-close" className="oc-close-title">
            <span className="oc-hl">{N.closeTitle}</span>
          </h2>
          <p className="oc-lead">{C.closeLead}</p>
          <div className="oc-actions">
            <a href={org} className="oc-btn">
              {C.contact}
            </a>
            <a href={org} className="oc-btn is-line">
              <GitHubMark />
              {C.github}
            </a>
          </div>
        </section>
      </main>

      <footer className="oc-foot">
        <p>{C.snapshot}</p>
      </footer>
    </div>
  );
}

// Commits per project in release order, FreeHand's way: hatched bars for the
// rest, solid crimson where both of us wrote code, values on top, one
// handwritten callout on the tallest pair bar.
function Chart({
  projects,
  callout,
}: {
  projects: Project[];
  callout: string;
}) {
  const W = 1000;
  const H = 340;
  const base = 280;
  const top = 40;
  const most = Math.max(...projects.map((p) => p.commits));
  const step = W / projects.length;
  const bar = step * 0.56;
  const peak = projects.findIndex(
    (p) => p.group === "pair" && p.commits === most,
  );

  return (
    <svg
      // room on the left for the first rotated label
      viewBox={`-56 0 ${W + 56} ${H}`}
      className="oc-svg"
      role="img"
      aria-label={projects.map((p) => `${p.name} ${p.commits}`).join(", ")}
    >
      <defs>
        <pattern
          id="oc-hatch"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line x1="0" y1="0" x2="0" y2="6" />
        </pattern>
      </defs>
      <line x1="0" y1={base} x2={W} y2={base} className="oc-axis" />
      {projects.map((p, i) => {
        const h = ((base - top) * p.commits) / most;
        const x = i * step + (step - bar) / 2;
        return (
          <g key={p.id} data-kind={p.group === "pair" ? "pair" : "other"}>
            <rect x={x} y={base - h} width={bar} height={h} />
            <text x={x + bar / 2} y={base - h - 8} className="oc-val">
              {p.commits}
            </text>
            <text
              x={x + bar / 2}
              y={base + 22}
              className="oc-lab"
              transform={`rotate(-28 ${x + bar / 2} ${base + 22})`}
            >
              {p.name}
            </text>
          </g>
        );
      })}
      {peak >= 0 && (
        <g className="oc-callout">
          <path
            d={`M${peak * step - 120} 64C${peak * step - 70} 40 ${peak * step - 30} 42 ${peak * step + 4} 56`}
          />
          <path
            d={`M${peak * step - 8} 50L${peak * step + 6} 58L${peak * step - 6} 68`}
          />
          <text x={peak * step - 128} y="70" className="oc-callout-text">
            {callout}
          </text>
        </g>
      )}
    </svg>
  );
}
