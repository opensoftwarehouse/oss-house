import { ArrowUpRight, ChevronDown, Lock, Star } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { LocaleToggle } from "@/components/locale-toggle";
import { Logo } from "@/components/logo";
import { setLocale, t } from "@/i18n/generated";
import { ParticleMark } from "../brand/particle-mark";
import { GitHubMark } from "./_shared/github-mark";
import { CloneLine, Highlights } from "./carousel";
import { House } from "./house";
import { github, org, projects, totals } from "./projects";
import { Tiles } from "./tiles";
import "./_shared/shared.css";
import "./brand2.css";

export async function generateMetadata(): Promise<Metadata> {
  await setLocale();
  return {
    title: t.app.brand2.meta.title,
    description: t.app.brand2.meta.description,
    robots: { index: false },
  };
}

const highlights = [
  "deskline",
  "sightline",
  "hostline",
  "echo",
  "converter-hub",
  "cd-ui",
  "cd-skills",
];
const stack = [
  "Next.js",
  "React",
  "TypeScript",
  "Rust",
  "Tauri",
  "WebRTC",
  "Tailwind CSS",
  "Base UI",
];
// each capability with the project that proves it
const chips = [
  ["open", `${totals.projects - 1}/${totals.projects}`],
  ["web", "oss-house"],
  ["desktop", "facet"],
  ["terminal", "partyline"],
  ["realtime", "sightline"],
  ["local", "echo"],
  ["i18n", "better-intl"],
  ["a11y", "cd-ui"],
] as const;
const faq = ["what", "code", "stack", "clients", "lang", "contact"] as const;

export default async function Brand2() {
  const locale = await setLocale();
  const L = t.app.brand2;
  const C = L.common;
  const P = L.page;
  const hl = highlights
    .map((id) => projects.find((p) => p.id === id))
    .filter((p) => p !== undefined);
  const people = ["di0rio", "luannzin"];

  return (
    <div className="ob" data-scheme="dark">
      <a href="#main" className="ob-skip">
        {L.skip}
      </a>
      <header className="ob-head">
        <div className="ob-head-in">
          <a href="/brand2" className="ob-logo">
            <Logo animate={false} label="oss house" />
          </a>
          <nav className="ob-links" aria-label="oss house">
            <a href="#build">{P.tiles.title.replace(".", "")}</a>
            <a href="#projects">{C.projects}</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="ob-head-end">
            <LocaleToggle locale={locale} labels={t.components.language} />
            <a href={org} className="ob-btn is-small">
              {C.contact}
            </a>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="ob-hero" aria-labelledby="ob-title">
          <div className="ob-hero-copy">
            <h1 id="ob-title" className="ob-h1">
              {P.h1}
              <br />
              <span>{P.h1b}</span>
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
            <ParticleMark fill={0.6} />
          </div>
        </section>

        <section className="ob-statement" aria-label={C.projects}>
          <p>{P.statement}</p>
          <dl>
            <div>
              <dt>{C.commits}</dt>
              <dd>{totals.commits}</dd>
            </div>
            <div>
              <dt>{C.pill}</dt>
              <dd>{totals.projects}</dd>
            </div>
            <div>
              <dt>{C.serverlessCount}</dt>
              <dd>{totals.serverless}</dd>
            </div>
          </dl>
          <div className="ob-stack">
            <p>{C.madeWith}</p>
            <ul>
              {stack.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="ob-section" aria-labelledby="ob-window">
          <div className="ob-section-head is-center">
            <h2 id="ob-window" className="ob-h2">
              {P.window.title}
            </h2>
            <p className="ob-lead">{P.window.lead}</p>
          </div>
          <figure className="ob-window">
            <Image
              src="/brand2/shots/facet-chat.webp"
              width={1180}
              height={760}
              alt="facet"
              sizes="(min-width: 1240px) 1170px, 94vw"
            />
          </figure>
        </section>

        <section id="build" className="ob-section" aria-labelledby="ob-build">
          <div className="ob-section-head is-center">
            <h2 id="ob-build" className="ob-h2">
              {P.tiles.title}
            </h2>
            <p className="ob-lead">{P.tiles.lead}</p>
          </div>
          <Tiles />
        </section>

        <section className="ob-section" aria-labelledby="ob-hl">
          <h2 id="ob-hl" className="ob-h2">
            {P.highlights}
          </h2>
          <Highlights projects={hl} labels={L} />
        </section>

        <section className="ob-section ob-house" aria-labelledby="ob-house">
          <div className="ob-house-copy">
            <h2 id="ob-house" className="ob-h2">
              {P.house.title}
            </h2>
            <p className="ob-lead">{P.house.lead}</p>
            <a href={org} className="ob-btn is-ghost is-small">
              <GitHubMark />
              {C.github}
              <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden />
            </a>
          </div>
          <div className="ob-house-art">
            <House label="oss house" />
            <ul className="ob-chips">
              {chips.map(([key, tag]) => (
                <li key={key}>
                  <span className="ob-chip">
                    <i />
                    {P.house.chips[key]}
                  </span>
                  <span className="ob-chip is-tag">{tag}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="projects" className="ob-section" aria-labelledby="ob-list">
          <div className="ob-section-head is-center">
            <h2 id="ob-list" className="ob-h2">
              {P.list}
            </h2>
            <p className="ob-lead">{C.projectsLead}</p>
          </div>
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
                  <Star className="size-3" strokeWidth={2} aria-hidden />
                  <span className="sr-only">{C.stars}</span>
                  {p.stars}
                </span>
                <span className="ob-num is-commits">
                  {p.commits} {C.commits.toLowerCase()}
                </span>
                {p.private ? (
                  <span className="ob-go is-off" title={C.private}>
                    <Lock className="size-3.5" strokeWidth={2} />
                    <span className="sr-only">{C.private}</span>
                  </span>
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

        <section id="faq" className="ob-section" aria-labelledby="ob-faq">
          <h2 id="ob-faq" className="ob-h2 is-center">
            {P.faq.title}
          </h2>
          <div className="ob-faq">
            {faq.map((key) => (
              <details key={key}>
                <summary>
                  {P.faq[key].q}
                  <ChevronDown className="size-4" strokeWidth={2} aria-hidden />
                </summary>
                <p>{P.faq[key].a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="ob-close" aria-labelledby="ob-close">
          <div className="ob-close-mark">
            <ParticleMark fill={0.7} interactive={false} />
          </div>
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
        <div className="ob-foot-cols">
          <div className="ob-foot-about">
            <Logo animate={false} label="oss house" />
            <p>{C.lead}</p>
          </div>
          <nav aria-label={C.projects}>
            <p>{C.projects}</p>
            {projects
              .filter((p) => p.group !== "solo" && !p.private)
              .map((p) => (
                <a key={p.id} href={github(p)}>
                  {p.name}
                </a>
              ))}
          </nav>
          <nav aria-label={P.foot.people}>
            <p>{P.foot.people}</p>
            {people.map((name) => (
              <a key={name} href={`https://github.com/${name}`}>
                {name}
              </a>
            ))}
          </nav>
          <nav aria-label={P.foot.house}>
            <p>{P.foot.house}</p>
            <a href={org}>{P.foot.organization}</a>
            <a href="/brand">Brand</a>
          </nav>
        </div>
        <div className="ob-foot-mark" aria-hidden>
          <Logo animate={false} className="fluid" />
        </div>
      </footer>
    </div>
  );
}
