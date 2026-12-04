import { ArrowRight, ArrowUpRight, Star } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { LocaleToggle } from "@/components/locale-toggle";
import { Logo } from "@/components/logo";
import { setLocale, t } from "@/i18n/generated";
import { cn } from "@/lib/utils";
import { GitHubMark } from "../_shared/github-mark";
import { Shot } from "../_shared/shot";
import { VersionNav } from "../_shared/version-nav";
import { github, org, projects, totals } from "../projects";
import { Showcase } from "./showcase";
import "../_shared/shared.css";
import "./a.css";

export async function generateMetadata(): Promise<Metadata> {
  await setLocale();
  return {
    title: `${t.app.brand2.meta.title} · A`,
    description: t.app.brand2.meta.description,
    robots: { index: false },
  };
}

// Bento order: the projects with the strongest captures take the wide cells.
const order = [
  "deskline",
  "facet",
  "sightline",
  "hostline",
  "echo",
  "converter-hub",
  "cd-ui",
  "cd-skills",
  "partyline",
  "better-intl",
  "garden-log",
  "oss",
  "oss-house",
] as const;
const wide = new Set(["deskline", "converter-hub"]);
const stack = [
  "Next.js",
  "React",
  "TypeScript",
  "Rust",
  "Tauri",
  "Tailwind CSS",
  "Base UI",
  "WebRTC",
];

export default async function OptionA() {
  const locale = await setLocale();
  const L = t.app.brand2;
  const C = L.common;
  const byId = new Map(projects.map((p) => [p.id, p]));
  const deskline = byId.get("deskline");

  return (
    <div className="oa" data-scheme="light">
      <a href="#projects" className="oa-skip">
        {L.skip}
      </a>
      <header className="oa-head">
        <a href="/brand2/a" className="oa-logo">
          <Logo animate={false} label="oss house" />
        </a>
        <nav className="oa-links" aria-label="oss house">
          <a href="#projects">{L.a.nav}</a>
          <a href={org}>{C.github}</a>
        </nav>
        <div className="oa-head-end">
          <VersionNav
            current="a"
            labels={L.board.options}
            board={L.board.title}
          />
          <LocaleToggle locale={locale} labels={t.components.language} />
          <a href={org} className="oa-btn is-small">
            {C.contact}
          </a>
        </div>
      </header>

      <main>
        <section className="oa-hero" aria-labelledby="oa-title">
          <a href="#projects" className="oa-pill">
            {C.pill}
            <ArrowRight className="size-3.5" strokeWidth={2} aria-hidden />
          </a>
          <h1 id="oa-title" className="oa-h1">
            {C.h1a}{" "}
            {deskline?.shot && (
              <span className="oa-chip oa-chip-shot" aria-hidden>
                <Image
                  src={deskline.shot.src}
                  width={160}
                  height={100}
                  alt=""
                />
              </span>
            )}{" "}
            {C.h1b}{" "}
            <span className="oa-chip oa-chip-repo" aria-hidden>
              <GitHubMark />
              <span>
                <b>12 repos</b>
                <i>
                  <Star className="size-3" strokeWidth={2} />
                  {totals.stars}
                </i>
              </span>
            </span>{" "}
            {C.h1c}
          </h1>
          <p className="oa-lead">{C.lead}</p>
          <div className="oa-actions">
            <a href="#projects" className="oa-btn">
              {C.seeProjects}
            </a>
            <a href={org} className="oa-btn is-line">
              <GitHubMark />
              {C.github}
            </a>
          </div>
        </section>

        <section className="oa-show" aria-label={C.tabs}>
          <Showcase projects={projects} labels={L} />
        </section>

        <section className="oa-stack" aria-label={C.madeWith}>
          <p>{C.madeWith}</p>
          <ul>
            {stack.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>

        <section
          id="projects"
          className="oa-section"
          aria-labelledby="oa-projects"
        >
          <div className="oa-section-head">
            <h2 id="oa-projects" className="oa-h2">
              {C.projectsTitle}
            </h2>
            <p className="oa-lead is-left">{C.projectsLead}</p>
          </div>
          <ul className="oa-bento">
            {order.map((id) => {
              const p = byId.get(id);
              if (!p) return null;
              return (
                <li
                  key={id}
                  className={cn("oa-card", wide.has(id) && "is-wide")}
                >
                  <div className="oa-card-media">
                    <Shot
                      p={p}
                      sizes="(min-width: 1024px) 760px, 92vw"
                      chrome={false}
                    />
                  </div>
                  <div className="oa-card-body">
                    <h3>{p.name}</h3>
                    <p>{L.projects[p.id].what}</p>
                    <div className="oa-meta">
                      <span className="oa-badge" data-group={p.group}>
                        {C.groups[p.group]}
                      </span>
                      <span>{p.lang}</span>
                      <span className="oa-stars">
                        <Star
                          className="size-3"
                          strokeWidth={2}
                          aria-label={C.stars}
                        />
                        {p.stars}
                      </span>
                      <span>
                        {p.commits} {C.commits.toLowerCase()}
                      </span>
                      {p.private ? (
                        <span className="oa-muted">{C.private}</span>
                      ) : (
                        <a href={github(p)} className="oa-more">
                          {C.source}
                          <ArrowUpRight
                            className="size-3.5"
                            strokeWidth={2}
                            aria-hidden
                          />
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="oa-stats" aria-label={C.projects}>
          <dl>
            <div>
              <dt>{C.projects}</dt>
              <dd>{totals.projects}</dd>
            </div>
            <div>
              <dt>{C.commits}</dt>
              <dd>{totals.commits}</dd>
            </div>
            <div>
              <dt>{C.serverlessCount}</dt>
              <dd>{totals.serverless}</dd>
            </div>
            <div>
              <dt>{C.people}</dt>
              <dd>2</dd>
            </div>
          </dl>
          <p>{C.snapshot}</p>
        </section>

        <section className="oa-close" aria-labelledby="oa-close">
          <h2 id="oa-close" className="oa-h2">
            {C.closeTitle}
          </h2>
          <p className="oa-lead">{C.closeLead}</p>
          <div className="oa-actions">
            <a href={org} className="oa-btn">
              {C.contact}
            </a>
            <a href={org} className="oa-btn is-line">
              <GitHubMark />
              {C.github}
            </a>
          </div>
        </section>
      </main>

      <footer className="oa-foot" data-scheme="dark">
        <div className="oa-foot-top">
          <Logo animate={false} label="oss house" />
          <p>{C.lead}</p>
        </div>
        <div className="oa-foot-mark" aria-hidden>
          <Logo animate={false} className="fluid" />
        </div>
      </footer>
    </div>
  );
}
