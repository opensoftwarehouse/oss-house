import { ArrowUpRight, Star } from "lucide-react";
import type { Metadata } from "next";
import { LocaleToggle } from "@/components/locale-toggle";
import { Logo } from "@/components/logo";
import { setLocale, t } from "@/i18n/generated";
import { ParticleMark } from "../../brand/particle-mark";
import { GitHubMark } from "../_shared/github-mark";
import { VersionNav } from "../_shared/version-nav";
import { github, org, projects, totals } from "../projects";
import { CloneLine, Highlights } from "./carousel";
import "../_shared/shared.css";
import "./b.css";

export async function generateMetadata(): Promise<Metadata> {
  await setLocale();
  return {
    title: `${t.app.brand2.meta.title} · B`,
    description: t.app.brand2.meta.description,
    robots: { index: false },
  };
}

const highlights = [
  "deskline",
  "facet",
  "sightline",
  "hostline",
  "echo",
  "converter-hub",
];

export default async function OptionB() {
  const locale = await setLocale();
  const L = t.app.brand2;
  const C = L.common;
  const B = L.b;
  const hl = highlights
    .map((id) => projects.find((p) => p.id === id))
    .filter((p) => p !== undefined);

  return (
    <div className="ob" data-scheme="dark">
      <a href="#projects" className="ob-skip">
        {L.skip}
      </a>
      <header className="ob-head">
        <a href="/brand2/b" className="ob-logo">
          <Logo animate={false} label="oss house" />
        </a>
        <div className="ob-head-end">
          <nav className="ob-links" aria-label="oss house">
            <a href="#projects">{C.projects}</a>
            <a href={org}>{C.github}</a>
          </nav>
          <VersionNav
            current="b"
            labels={L.board.options}
            board={L.board.title}
          />
          <LocaleToggle locale={locale} labels={t.components.language} />
          <a href={org} className="ob-btn is-small">
            {C.contact}
          </a>
        </div>
      </header>

      <main>
        <section className="ob-hero" aria-labelledby="ob-title">
          <div className="ob-hero-copy">
            <h1 id="ob-title" className="ob-h1">
              {B.h1}
              <br />
              <span>{B.h1b}</span>
            </h1>
            <div className="ob-actions">
              <a href={org} className="ob-btn">
                {C.contact}
              </a>
              <a href={org} className="ob-btn is-ghost">
                <GitHubMark />
                {C.open}
                <span className="ob-star">
                  <Star className="size-3.5" strokeWidth={2} aria-hidden />
                  {totals.stars}
                </span>
              </a>
            </div>
            <p className="ob-lead">{C.lead}</p>
          </div>
          <div className="ob-mark">
            <ParticleMark fill={0.62} />
          </div>
        </section>

        <section className="ob-statement" aria-label={C.projects}>
          <p>{B.statement}</p>
          <dl>
            <div>
              <dd>{totals.commits}</dd>
              <dt>{C.commits}</dt>
            </div>
            <div>
              <dd>{totals.projects}</dd>
              <dt>{C.pill}</dt>
            </div>
            <div>
              <dd>{totals.serverless}</dd>
              <dt>{C.serverlessCount}</dt>
            </div>
          </dl>
        </section>

        <section className="ob-section" aria-labelledby="ob-hl">
          <h2 id="ob-hl" className="ob-h2">
            {B.highlights}
          </h2>
          <Highlights projects={hl} labels={L} />
        </section>

        <section id="projects" className="ob-section" aria-labelledby="ob-list">
          <h2 id="ob-list" className="ob-h2 is-center">
            {B.list}
          </h2>
          <p className="ob-lead is-center">{C.projectsLead}</p>
          <ul className="ob-list">
            {projects.map((p) => (
              <li key={p.id}>
                <span className="ob-tag" data-group={p.group}>
                  {C.groups[p.group]}
                </span>
                <span className="ob-name">
                  <b>{p.name}</b>
                  <span>{L.projects[p.id].what}</span>
                </span>
                <span className="ob-lang">{p.lang}</span>
                <span className="ob-num">
                  <Star
                    className="size-3"
                    strokeWidth={2}
                    aria-label={C.stars}
                  />
                  {p.stars}
                </span>
                <span className="ob-num">
                  {p.commits} {C.commits.toLowerCase()}
                </span>
                {p.private ? (
                  <span className="ob-go is-off">{C.private}</span>
                ) : (
                  <a
                    href={github(p)}
                    className="ob-go"
                    aria-label={`${C.source} ${p.name}`}
                  >
                    <ArrowUpRight
                      className="size-4"
                      strokeWidth={2}
                      aria-hidden
                    />
                  </a>
                )}
              </li>
            ))}
          </ul>
          <p className="ob-note">{C.snapshot}</p>
        </section>

        <section className="ob-close" aria-labelledby="ob-close">
          <Logo animate={false} className="ob-close-mark" />
          <h2 id="ob-close" className="ob-h2 is-center">
            {C.closeTitle}
          </h2>
          <p className="ob-lead is-center">{C.closeLead}</p>
          <div className="ob-actions is-center">
            <a href={org} className="ob-btn">
              {C.contact}
            </a>
            <a href={org} className="ob-btn is-ghost">
              <GitHubMark />
              {C.github}
            </a>
          </div>
          <CloneLine labels={L} />
        </section>
      </main>

      <footer className="ob-foot">
        <p>{C.snapshot}</p>
        <div className="ob-foot-mark" aria-hidden>
          <Logo animate={false} className="fluid" />
        </div>
      </footer>
    </div>
  );
}
