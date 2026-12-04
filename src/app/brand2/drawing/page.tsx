import { ArrowUpRight, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { Kalam } from "next/font/google";
import { LocaleToggle } from "@/components/locale-toggle";
import { Logo } from "@/components/logo";
import { setLocale, t } from "@/i18n/generated";
import { org, projects, snapshot, totals } from "../projects";
import { VersionNav } from "../version-nav";
import { Sheets } from "./sheets";
import "./drawing.css";

// Redlines are handwritten, the way a reviewer marks up a printed sheet.
const hand = Kalam({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-hand",
});

export async function generateMetadata(): Promise<Metadata> {
  await setLocale();
  return {
    title: `${t.app.brand2.meta.title} · ${t.app.brand2.versions.drawing.name}`,
    description: t.app.brand2.meta.description,
    robots: { index: false },
  };
}

const dotted = (iso: string) => iso.split("-").reverse().join(".");

export default async function DrawingPage() {
  const locale = await setLocale();
  const L = t.app.brand2;
  const D = L.drawing;
  const people = ["di0rio", "luannzin"];

  return (
    <div className={`dw ${hand.variable}`} data-scheme="light">
      <a href="#sheets" className="label dw-skip">
        {L.skip}
      </a>

      <header className="dw-head">
        <a href="/brand2" className="dw-logo">
          <Logo animate={false} label="oss house" />
        </a>
        <VersionNav current="drawing" labels={L.versions} className="dw-nav" />
        <LocaleToggle locale={locale} labels={t.components.language} />
      </header>

      <main>
        {/* Sheet A-00: the cover. The zone frame and title block are the
            drafting conventions every reviewer of a drawing set reads first. */}
        <section className="dw-sheet dw-cover" aria-labelledby="dw-title">
          <Zones />
          <div className="dw-cover-grid">
            <div className="dw-cover-text">
              <h1 id="dw-title" className="dw-display">
                {D.h1a} <mark className="dw-hl">{D.h1mark}</mark>
                {D.h1b}
              </h1>
              <p className="dw-lead">{D.lead}</p>
              <div className="dw-actions">
                <a href="#sheets" className="btn btn-brand">
                  {D.cta}
                  <ChevronRight
                    className="size-3.5"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                </a>
                <a href={org} className="btn btn-line">
                  GitHub
                  <ArrowUpRight
                    className="size-3.5"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                </a>
              </div>
            </div>

            <figure className="dw-mark">
              <div className="dw-mark-frame">
                <Logo animate={false} className="fluid" label="oss house" />
                <Construction />
              </div>
              <figcaption className="dw-redline dw-mark-note">
                <svg viewBox="0 0 120 60" aria-hidden className="dw-arrow">
                  <path d="M112 54C92 50 58 44 30 14" />
                  <path d="M42 14L30 14L31 26" />
                </svg>
                {D.markNote}
              </figcaption>
            </figure>
          </div>

          <dl className="dw-block dw-cover-block">
            <div className="span-2">
              <dt>{D.project}</dt>
              <dd className="dw-block-big">oss house</dd>
            </div>
            <div>
              <dt>{D.sheet}</dt>
              <dd>A-00 · {D.cover}</dd>
            </div>
            <div>
              <dt>{D.scale}</dt>
              <dd>1:1</dd>
            </div>
            <div className="span-2">
              <dt>{D.drawn}</dt>
              <dd>{people.join(" · ")}</dd>
            </div>
            <div>
              <dt>{D.date}</dt>
              <dd className="num">{dotted(snapshot)}</dd>
            </div>
            <div>
              <dt>{L.common.projects}</dt>
              <dd className="num">{totals.projects}</dd>
            </div>
            <div>
              <dt>{L.common.commits}</dt>
              <dd className="num">{totals.commits}</dd>
            </div>
            <div>
              <dt>{L.common.rust}</dt>
              <dd className="num">
                {totals.rust}/{totals.projects}
              </dd>
            </div>
          </dl>
        </section>

        <section id="sheets" className="dw-index" aria-labelledby="dw-index">
          <div className="dw-index-head">
            <h2 id="dw-index" className="dw-display dw-h2">
              {D.indexTitle}
            </h2>
            <p className="dw-lead">{D.indexLead}</p>
          </div>
          <Sheets projects={projects} labels={L} />
        </section>

        <section className="dw-sheet dw-close" aria-labelledby="dw-close">
          <Zones />
          <div className="dw-close-body">
            <h2 id="dw-close" className="dw-display dw-h2">
              {D.closeTitle}
            </h2>
            <p className="dw-lead">{D.closeLead}</p>
            <div className="dw-actions">
              <a href={org} className="btn btn-brand">
                {L.common.github}
                <ArrowUpRight
                  className="size-3.5"
                  strokeWidth={1.5}
                  aria-hidden
                />
              </a>
              <span className="dw-redline dw-approved">{D.approved}</span>
            </div>
          </div>
          <dl className="dw-block dw-close-block">
            <div className="span-2">
              <dt>{D.project}</dt>
              <dd className="dw-blank" />
            </div>
            <div>
              <dt>{D.sheet}</dt>
              <dd>A-{String(totals.projects + 1).padStart(2, "0")}</dd>
            </div>
            <div>
              <dt>{D.drawn}</dt>
              <dd>oss house +</dd>
            </div>
          </dl>
        </section>
      </main>

      <footer className="dw-foot">
        <p>{L.common.snapshot}</p>
      </footer>
    </div>
  );
}

// Zone markers along the sheet edge, columns numbered and rows lettered.
function Zones() {
  return (
    <div className="dw-zones" aria-hidden>
      <div className="dw-zones-x">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      <div className="dw-zones-y">
        {["A", "B", "C", "D"].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
    </div>
  );
}

// Construction lines over the mark, in the logo's own viewBox so every line
// sits on the real geometry: ring centre (110,136), radius 66, stroke 32,
// 22-unit gap to the first s, which runs from y 70 to y 202.
function Construction() {
  return (
    <svg
      className="dw-construct"
      viewBox="18 40 476 192"
      aria-hidden
      preserveAspectRatio="xMidYMid meet"
    >
      <g className="dw-c-guide">
        <line x1="-10" y1="70" x2="520" y2="70" />
        <line x1="-10" y1="202" x2="520" y2="202" />
        <line x1="110" y1="20" x2="110" y2="252" />
        <line x1="-10" y1="136" x2="200" y2="136" />
      </g>
      <g className="dw-c-dim">
        {/* radius drawn up through the coil's opening, where no ink hides it */}
        <line x1="110" y1="136" x2="116.9" y2="70.4" />
        <circle cx="110" cy="136" r="2.4" />
        <text x="124" y="46">
          r 66
        </text>
        {/* stroke width measured off the bottom of the coil, outside it */}
        <line x1="2" y1="186" x2="44" y2="186" />
        <line x1="2" y1="218" x2="44" y2="218" />
        <line x1="12" y1="186" x2="12" y2="218" />
        <text x="-22" y="208">
          32
        </text>
        <line x1="192" y1="246" x2="214" y2="246" />
        <line x1="192" y1="238" x2="192" y2="252" />
        <line x1="214" y1="238" x2="214" y2="252" />
        <text x="194" y="266">
          22
        </text>
      </g>
    </svg>
  );
}
