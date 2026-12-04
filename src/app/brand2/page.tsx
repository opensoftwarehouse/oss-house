import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { LocaleToggle } from "@/components/locale-toggle";
import { setLocale, t } from "@/i18n/generated";
import { options } from "./_shared/version-nav";
import "./board.css";

export async function generateMetadata(): Promise<Metadata> {
  await setLocale();
  return {
    title: t.app.brand2.board.title,
    description: t.app.brand2.meta.description,
    robots: { index: false },
  };
}

// Temporary comparison board: the legend, then today's page and the three
// proposals side by side at the same size. Deleted once one is picked.
export default async function Board() {
  const locale = await setLocale();
  const B = t.app.brand2.board;
  const frames = [
    { href: "/brand", name: B.current },
    ...options.map((key) => ({
      href: `/brand2/${key}`,
      name: B.options[key].name,
    })),
  ];

  return (
    <div className="bd" data-scheme="light">
      <header className="bd-head">
        <h1>{B.title}</h1>
        <LocaleToggle locale={locale} labels={t.components.language} />
      </header>

      <section className="bd-legend" aria-label={B.title}>
        <p>{B.problem}</p>
        <p className="bd-rec">{B.recommended}</p>
        <ul>
          {options.map((key) => (
            <li key={key}>
              <h2>
                {B.options[key].name} <span>{B.options[key].refs}</span>
              </h2>
              <p>{B.options[key].idea}</p>
              <p>
                <b>{B.good}:</b> {B.options[key].good}
              </p>
              <p>
                <b>{B.cost}:</b> {B.options[key].cost}
              </p>
            </li>
          ))}
        </ul>
        <p className="bd-shared">{B.shared}</p>
      </section>

      <section className="bd-frames">
        {frames.map((f) => (
          <figure key={f.href}>
            <figcaption>
              <span>{f.name}</span>
              <Link href={f.href}>
                {B.open}
                <ArrowUpRight
                  className="size-3.5"
                  strokeWidth={2}
                  aria-hidden
                />
              </Link>
            </figcaption>
            <div className="bd-frame">
              <iframe
                src={f.href}
                title={f.name}
                loading="lazy"
                tabIndex={-1}
              />
            </div>
          </figure>
        ))}
      </section>
    </div>
  );
}
