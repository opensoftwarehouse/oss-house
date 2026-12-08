import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { LocaleToggle } from "@/components/locale-toggle";
import { setLocale, t } from "@/i18n/generated";
import { Header } from "../header";
import { NavLogo } from "../nav-logo";
import { github, org, projects } from "../projects";
import { ProjectMorph } from "./project-morph";
import { SnakeStory } from "./snake-story";
import "../_shared/shared.css";
import "../brand2.css";
import "./lab.css";

export async function generateMetadata(): Promise<Metadata> {
  await setLocale();
  return {
    title: t.app.brand2.lab.meta.title,
    description: t.app.brand2.lab.meta.description,
    robots: { index: false },
  };
}

const how = ["talk", "build", "own"] as const;

export default async function Lab() {
  const locale = await setLocale();
  const L = t.app.brand2;
  const X = L.lab;
  const P = L.page;

  return (
    <div className="ob" data-scheme="dark">
      <a href="#main" className="ob-skip">
        {L.skip}
      </a>
      <Header>
        <div className="ob-head-in">
          <a href="/brand2" className="ob-logo">
            <NavLogo label="oss house" />
          </a>
          <span />
          <div className="ob-head-end">
            <LocaleToggle locale={locale} labels={t.components.language} />
          </div>
        </div>
      </Header>

      <main id="main">
        <section className="ob-section lab-hero">
          <div className="ob-section-head">
            <a href="/brand2" className="ob-idx lab-back">
              <ArrowLeft className="size-3.5" aria-hidden />
              {X.back}
            </a>
            <h1 className="ob-h1">{X.title}</h1>
            <p className="ob-lead">{X.lead}</p>
          </div>
        </section>

        <SnakeStory
          idx={X.snake.idx}
          title={P.how.title}
          hint={X.snake.hint}
          steps={how.map((key) => ({
            key,
            title: P.how.steps[key].title,
            body: P.how.steps[key].body,
          }))}
          cta={{ label: L.common.contact, href: org }}
        />

        <section className="ob-section lab-morph" aria-labelledby="lab-morph-h">
          <div className="ob-section-head">
            <span className="ob-idx">{X.morph.idx}</span>
            <h2 id="lab-morph-h" className="ob-h2">
              {X.morph.title}
            </h2>
            <p className="ob-lead">{X.morph.lead}</p>
          </div>
          <ProjectMorph
            cards={projects
              .filter((p) => p.shot)
              .map((p) => ({
                p,
                what: L.projects[p.id].what,
                site: p.site ?? null,
                code: p.private ? null : github(p),
              }))}
            labels={X.morph}
          />
        </section>
      </main>
    </div>
  );
}
