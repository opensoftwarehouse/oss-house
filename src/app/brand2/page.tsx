import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { LocaleToggle } from "@/components/locale-toggle";
import { Logo } from "@/components/logo";
import { setLocale, t } from "@/i18n/generated";
import { versions } from "./version-nav";

export async function generateMetadata(): Promise<Metadata> {
  await setLocale();
  return {
    title: t.app.brand2.meta.title,
    description: t.app.brand2.meta.description,
    robots: { index: false },
  };
}

// The chooser stays in the current Signal system: it is the frame around
// the three candidates, not a fourth one.
export default async function Brand2Page() {
  const locale = await setLocale();
  const L = t.app.brand2;

  return (
    <div data-scheme="dark" className="min-h-dvh bg-background text-foreground">
      <header className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/brand" aria-label="oss house">
          <Logo animate={false} style={{ "--h": "1.75rem" } as CSSProperties} />
        </Link>
        <LocaleToggle locale={locale} labels={t.components.language} />
      </header>
      <main className="mx-auto w-full max-w-[1240px] px-4 pt-16 pb-24 sm:px-6 lg:px-8">
        <h1 className="display max-w-[18ch] text-5xl sm:text-6xl">
          {L.index.title}
        </h1>
        <p className="mt-5 max-w-[60ch] text-pretty text-muted-foreground">
          {L.index.lead}
        </p>
        <ol className="mt-14 border-border border-t">
          {versions.map((key, i) => (
            <li key={key} className="border-border border-b">
              <Link
                href={`/brand2/${key}`}
                className="group grid gap-2 py-7 sm:grid-cols-[4rem_1fr_auto] sm:items-baseline sm:gap-6"
              >
                <span className="num text-muted-foreground">0{i + 1}</span>
                <span>
                  <span className="display block text-3xl">
                    {L.versions[key].name}
                  </span>
                  <span className="mt-2 block max-w-[60ch] text-muted-foreground">
                    {L.versions[key].thesis}
                  </span>
                </span>
                <span className="label inline-flex items-center gap-2 transition-colors group-hover:text-brand">
                  {L.index.open}
                  <ArrowUpRight
                    className="size-3.5"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
