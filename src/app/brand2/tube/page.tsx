import { ArrowUpRight, ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { Big_Shoulders } from "next/font/google";
import { LocaleToggle } from "@/components/locale-toggle";
import { Logo } from "@/components/logo";
import { setLocale, t } from "@/i18n/generated";
import { org, projects, totals } from "../projects";
import { VersionNav } from "../version-nav";
import { Nixie, Panel, Stack } from "./tube";
import "./tube.css";

// Condensed, numeral-born letterforms, the shape a cathode's wire glyphs take.
const tube = Big_Shoulders({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-tube",
});

export async function generateMetadata(): Promise<Metadata> {
  await setLocale();
  return {
    title: `${t.app.brand2.meta.title} · ${t.app.brand2.versions.tube.name}`,
    description: t.app.brand2.meta.description,
    robots: { index: false },
  };
}

export default async function TubePage() {
  const locale = await setLocale();
  const L = t.app.brand2;
  const T = L.tube;

  return (
    <div className={`tb ${tube.variable}`} data-scheme="dark">
      <div className="tb-gauze" aria-hidden />
      <a href="#panel" className="label tb-skip">
        {L.skip}
      </a>

      <header className="tb-head">
        <a href="/brand2" className="tb-logo">
          <Logo animate={false} label="oss house" />
        </a>
        <VersionNav current="tube" labels={L.versions} className="tb-nav" />
        <LocaleToggle locale={locale} labels={t.components.language} />
      </header>

      <main>
        <section className="tb-hero" aria-labelledby="tb-title">
          <Stack projects={projects} labels={L} />
          <div className="tb-hero-foot">
            <div className="tb-hero-copy">
              <h1 id="tb-title" className="tb-display">
                {T.h1}
              </h1>
              <p className="tb-lead">{T.lead}</p>
              <div className="tb-actions">
                <a href="#panel" className="tb-btn">
                  {T.panelTitle}
                  <ChevronDown
                    className="size-4"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                </a>
                <a href={org} className="tb-btn is-ghost">
                  GitHub
                  <ArrowUpRight
                    className="size-4"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                </a>
              </div>
            </div>
            <div className="tb-counters">
              <Nixie value={totals.commits} label={L.common.commits} />
              <Nixie value={totals.projects} label={L.common.projects} />
              <Nixie value={totals.stars} label={L.common.stars} />
            </div>
          </div>
        </section>

        <section id="panel" className="tb-section" aria-labelledby="tb-panel">
          <div className="tb-section-head">
            <h2 id="tb-panel" className="tb-display tb-h2">
              {T.panelTitle}
            </h2>
            <p className="tb-lead">{T.panelLead}</p>
          </div>
          <Panel projects={projects} labels={L} />
        </section>

        <section className="tb-close" aria-labelledby="tb-close">
          <h2 id="tb-close" className="tb-display tb-close-title">
            {T.closeTitle}
          </h2>
          <p className="tb-lead">{T.closeLead}</p>
          <a href={org} className="tb-btn">
            {L.common.github}
            <ArrowUpRight className="size-4" strokeWidth={1.5} aria-hidden />
          </a>
        </section>
      </main>

      <footer className="tb-foot">
        <p>{L.common.snapshot}</p>
      </footer>
    </div>
  );
}
