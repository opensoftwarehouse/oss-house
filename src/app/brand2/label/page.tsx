import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import { LocaleToggle } from "@/components/locale-toggle";
import { Logo } from "@/components/logo";
import { setLocale, t } from "@/i18n/generated";
import { github, org, projects } from "../projects";
import { VersionNav } from "../version-nav";
import { Deck } from "./deck";
import { catNo, Sleeve } from "./sleeve";
import "./label.css";

// A grotesque with a pressed, inky weight and a narrow width axis, the voice
// of a label's catalogue and its sleeves.
const label = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-label",
});

export async function generateMetadata(): Promise<Metadata> {
  await setLocale();
  return {
    title: `${t.app.brand2.meta.title} · ${t.app.brand2.versions.label.name}`,
    description: t.app.brand2.meta.description,
    robots: { index: false },
  };
}

export default async function LabelPage() {
  const locale = await setLocale();
  const L = t.app.brand2;
  const B = L.label;
  const latest = projects.length - 1;

  return (
    <div className={`lb ${label.variable}`} data-scheme="light">
      <a href="#deck" className="label lb-skip">
        {L.skip}
      </a>

      <header className="lb-head">
        <a href="/brand2" className="lb-logo">
          <Logo animate={false} label="oss house" />
        </a>
        <VersionNav current="label" labels={L.versions} className="lb-nav" />
        <LocaleToggle locale={locale} labels={t.components.language} />
      </header>

      <main>
        <section className="lb-hero" aria-labelledby="lb-title">
          <h1 id="lb-title" className="lb-display">
            {B.h1a}{" "}
            <span className="lb-inline lb-inline-sleeves" aria-hidden>
              {projects.slice(-3).map((p, i) => (
                <Sleeve key={p.id} p={p} n={projects.length - 3 + i} />
              ))}
            </span>{" "}
            {B.h1b} {B.h1c}{" "}
            <span className="lb-inline lb-inline-logo" aria-hidden>
              <Logo animate={false} />
            </span>
          </h1>
          <p className="lb-lead">{B.lead}</p>
        </section>

        <section id="deck" className="lb-stage" aria-label={B.deck}>
          <Deck projects={projects} labels={L} start={latest} />
        </section>

        <section className="lb-disco" aria-labelledby="lb-disco">
          <div className="lb-disco-head">
            <h2 id="lb-disco" className="lb-display lb-h2">
              {B.discography}
            </h2>
            <p className="lb-lead">{B.discographyLead}</p>
          </div>
          <table className="lb-table">
            <thead>
              <tr>
                <th scope="col">{B.cat}</th>
                <th scope="col">{B.title}</th>
                <th scope="col" className="lb-col-artist">
                  {B.artist}
                </th>
                <th scope="col">{B.format}</th>
                <th scope="col" className="lb-col-date">
                  {B.released}
                </th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p, i) => (
                <tr key={p.id}>
                  <td className="num">{catNo(i)}</td>
                  <td>
                    <span className="lb-row-title">
                      <Sleeve p={p} n={i} className="lb-row-sleeve" />
                      {p.private ? (
                        p.name
                      ) : (
                        <a href={github(p)}>
                          {p.name}
                          <ArrowUpRight
                            className="size-3.5"
                            strokeWidth={1.75}
                            aria-hidden
                          />
                        </a>
                      )}
                    </span>
                  </td>
                  <td className="lb-col-artist">
                    {p.authors.join(` ${L.common.and} `)}
                  </td>
                  <td>{p.lang}</td>
                  <td className="num lb-col-date">
                    {p.created.split("-").reverse().join(".")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="lb-close" aria-labelledby="lb-close">
          <h2 id="lb-close" className="lb-display lb-close-title">
            {B.closeTitle}
          </h2>
          <div className="lb-close-side">
            <p className="lb-lead">{B.closeLead}</p>
            <a href={org} className="lb-btn is-big">
              {L.common.github}
              <ArrowUpRight className="size-5" strokeWidth={1.75} aria-hidden />
            </a>
          </div>
        </section>
      </main>

      <footer className="lb-foot">
        <p>{L.common.snapshot}</p>
      </footer>
    </div>
  );
}
