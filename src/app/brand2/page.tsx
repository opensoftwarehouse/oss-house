import { ArrowUpRight, Star } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import type { CSSProperties } from "react";
import { LocaleToggle } from "@/components/locale-toggle";
import { Logo } from "@/components/logo";
import { setLocale, t } from "@/i18n/generated";
import { Avatars } from "./_shared/avatars";
import { GitHubMark } from "./_shared/github-mark";
import { Shot } from "./_shared/shot";
import { Highlights } from "./carousel";
import { CountUp } from "./count-up";
import { Faq } from "./faq";
import { Header, NavLinks } from "./header";
import { PeopleChip, ShotChip } from "./hero-chips";
import { HouseScene } from "./house-scape";
import { Marquee } from "./marquee";
import { marquee } from "./marquee-items";
import { NavLogo } from "./nav-logo";
import { ProjectIndex } from "./project-index";
import { github, org, type ProjectId, projects, totals } from "./projects";
import { Reveal } from "./reveal";
import { HeroField, HeroMark } from "./scene/hero-mark";
import { Materialise } from "./scene/materialise";
import { Snake } from "./scene/snake";
import { WordmarkFill } from "./scene/wordmark-fill";
import { Tiles } from "./tiles";
import { VideoShowcase } from "./video-showcase";
import { videos } from "./videos";
import "./_shared/shared.css";
import "./brand2.css";
import "./video-showcase.css";

export async function generateMetadata(): Promise<Metadata> {
  await setLocale();
  return {
    title: t.app.brand2.meta.title,
    description: t.app.brand2.meta.description,
    robots: { index: false },
  };
}

const highlights: ProjectId[] = [
  "deskline",
  "sightline",
  "hostline",
  "echo",
  "converter-hub",
  "cd-ui",
  "cd-skills",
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
const how = ["talk", "build", "own"] as const;
const faq = ["what", "code", "stack", "clients", "lang", "contact"] as const;

export default async function Brand2() {
  const locale = await setLocale();
  const L = t.app.brand2;
  const C = L.common;
  const P = L.page;
  const reachable = projects.filter((p) => !p.private);
  const people = ["di0rio", "luannzin"];
  const open = projects.filter((p) => !p.private).length;
  const chipShots = projects.flatMap((p) =>
    p.shot ? [{ id: p.id, src: p.shot.src, w: p.shot.w, h: p.shot.h }] : [],
  );
  const demos = videos.flatMap((v) => {
    const p = projects.find((x) => x.id === v.project);
    return p
      ? [{ ...v, id: p.id, name: p.name, what: L.projects[p.id].what }]
      : [];
  });
  const facts = [
    [open, P.facts.open, `/${totals.projects}`],
    [totals.commits, P.facts.commits, ""],
    [totals.serverless, P.facts.serverless, ""],
  ] as const;

  return (
    <div className="ob" data-scheme="dark">
      <a href="#main" className="ob-skip">
        {L.skip}
      </a>
      <Reveal />
      <Header>
        <div className="ob-head-in">
          <a href="/brand2" className="ob-logo">
            <NavLogo label="oss house" />
          </a>
          <NavLinks
            label="oss house"
            links={[
              { href: "#build", label: P.nav.build },
              { href: "#projects", label: P.nav.projects },
              { href: "#faq", label: P.nav.faq },
            ]}
          />
          <div className="ob-head-end">
            <LocaleToggle locale={locale} labels={t.components.language} />
            <a href={org} className="ob-btn is-small">
              {C.contact}
            </a>
          </div>
        </div>
      </Header>

      <main id="main">
        <section className="ob-hero" aria-labelledby="ob-title">
          <HeroField />
          <div className="ob-hero-copy">
            <h1 id="ob-title" className="ob-h1">
              <span className="ob-line" style={{ "--i": 0 } as CSSProperties}>
                <span>
                  {P.h1}{" "}
                  <PeopleChip
                    people={people}
                    labels={{ people: C.people, projects: C.projects }}
                  />
                </span>
              </span>
              <span
                className="ob-line is-muted"
                style={{ "--i": 1 } as CSSProperties}
              >
                <span>
                  {P.h1b} <ShotChip shots={chipShots} /> {P.h1c}
                </span>
              </span>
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
            <HeroMark className="w-full max-w-[640px]" />
          </div>
        </section>

        <Marquee caption={C.madeWith} items={marquee} />

        <section className="ob-statement" aria-label={C.projects} data-reveal>
          <p>{P.statement}</p>
          <dl>
            {facts.map(([n, label, of]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <CountUp to={n} />
                  {of && <small>{of}</small>}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          id="window"
          className="ob-section vs-section"
          aria-labelledby="ob-window"
          data-reveal
        >
          <div className="ob-section-head is-center">
            <h2 id="ob-window" className="ob-h2">
              {P.window.title}
            </h2>
            <p className="ob-lead">{P.window.lead}</p>
          </div>
          {demos.length > 0 ? (
            <VideoShowcase items={demos} labels={P.window} />
          ) : (
            <figure className="vs">
              <div className="vs-frame">
                <Image
                  src="/brand2/shots/facet-chat.webp"
                  width={1180}
                  height={760}
                  alt="facet"
                  sizes="(min-width: 1220px) 1180px, 94vw"
                  unoptimized
                />
              </div>
            </figure>
          )}
        </section>

        <section
          id="build"
          className="ob-section"
          aria-labelledby="ob-build"
          data-reveal
        >
          <div className="ob-section-head">
            <span className="ob-idx" aria-hidden>
              01
            </span>
            <h2 id="ob-build" className="ob-h2">
              {P.tiles.title}
            </h2>
            <p className="ob-lead">{P.tiles.lead}</p>
          </div>
          <Tiles />
        </section>

        <section
          className="ob-section hl-section"
          aria-labelledby="ob-hl"
          data-reveal
        >
          <div className="ob-section-head">
            <span className="ob-idx" aria-hidden>
              02
            </span>
            <h2 id="ob-hl" className="ob-h2">
              {P.highlights}
            </h2>
          </div>
          <Highlights projects={reachable} featured={highlights} labels={L} />
        </section>

        <section
          className="ob-section ob-house"
          aria-labelledby="ob-house"
          data-reveal
        >
          <div className="ob-house-stage">
            <HouseScene label="oss house" className="ob-house-scene" />
            <div className="ob-house-copy">
              <span className="ob-idx" aria-hidden>
                03
              </span>
              <h2 id="ob-house" className="ob-h2">
                {P.house.title}
              </h2>
              <p className="ob-lead">{P.house.lead}</p>
              <a href={org} className="ob-btn is-ghost is-small">
                <GitHubMark />
                {C.github}
                <ArrowUpRight
                  className="size-3.5"
                  strokeWidth={2}
                  aria-hidden
                />
              </a>
            </div>
          </div>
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
        </section>

        <section
          id="projects"
          className="ob-section"
          aria-labelledby="ob-list"
          data-reveal
        >
          <div className="ob-section-head is-center">
            <h2 id="ob-list" className="ob-h2">
              {P.list}
            </h2>
            <p className="ob-lead">{C.projectsLead}</p>
          </div>
          <ProjectIndex
            rows={projects.map((p) => ({
              id: p.id,
              group: p.group,
              name: p.name,
              what: L.projects[p.id].what,
              meta: `${p.lang} · ${p.commits} ${C.commits.toLowerCase()}`,
              stars: p.stars,
              href: p.private ? null : github(p),
              avatars: <Avatars users={p.authors} size={26} link={false} />,
              preview: <Shot p={p} chrome={false} sizes="320px" />,
            }))}
            labels={{
              filter: P.filter,
              all: P.all,
              groups: C.groups,
              source: C.source,
              private: C.private,
              stars: C.stars,
            }}
          />
          <p className="ob-note">{C.snapshot}</p>
        </section>

        <section className="ob-section" aria-labelledby="ob-how" data-reveal>
          <div className="ob-section-head">
            <span className="ob-idx" aria-hidden>
              04
            </span>
            <h2 id="ob-how" className="ob-h2">
              {P.how.title}
            </h2>
          </div>
          <ol className="ob-how">
            {how.map((key, i) => (
              <li key={key}>
                <span className="ob-idx" aria-hidden>
                  {i + 1}
                </span>
                <h3>{P.how.steps[key].title}</h3>
                <p>{P.how.steps[key].body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="faq"
          className="ob-section ob-faq"
          aria-labelledby="ob-faq"
          data-reveal
        >
          <div className="ob-faq-side">
            <span className="ob-idx" aria-hidden>
              05
            </span>
            <h2 id="ob-faq" className="ob-h2">
              {P.faq.title}
            </h2>
            <p className="ob-lead">{P.faq.lead}</p>
            <a href={org} className="ob-btn">
              {C.contact}
            </a>
          </div>
          <Faq
            initial="contact"
            projects={projects.map((p) => ({
              id: p.id,
              name: p.name,
              what: L.projects[p.id].what,
              lang: p.lang,
              href: p.private
                ? undefined
                : (p.site ?? `https://github.com/${p.repo}`),
            }))}
            ai={{
              title: P.ai.title,
              label: P.ai.label,
              placeholder: P.ai.placeholder,
              send: P.ai.send,
              thinking: P.ai.thinking,
              chips: (["build", "stack", "open", "reach"] as const).map(
                (key) => ({ key, text: P.ai.chips[key] }),
              ),
              unknown: P.ai.unknown,
              talk: P.ai.talk,
              local: P.ai.local,
              other: P.ai.other,
              prompt: P.ai.prompt,
              orgHref: org,
            }}
            items={faq.map((key) => ({
              key,
              q: P.faq[key].q,
              a: P.faq[key].a,
            }))}
          />
        </section>

        <section className="ob-close" aria-labelledby="ob-close" data-reveal>
          <div className="ob-close-mark">
            <Materialise>
              <Snake className="w-48" />
            </Materialise>
          </div>
          <h2 id="ob-close" className="ob-close-title">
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
          <ul className="ob-close-proof">
            {(
              [
                [`★ ${totals.stars}`, P.proof.stars],
                [totals.commits, P.proof.commits],
                [`${open}/${totals.projects}`, P.proof.open],
                [totals.serverless, P.proof.serverless],
              ] as const
            ).map(([n, label]) => (
              <li key={label} className="ob-chip">
                <i aria-hidden />
                {n} {label}
              </li>
            ))}
          </ul>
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
          </nav>
        </div>
        <div className="ob-foot-mark">
          <div className="-mb-[7.5%]">
            <WordmarkFill />
          </div>
        </div>
      </footer>
    </div>
  );
}
