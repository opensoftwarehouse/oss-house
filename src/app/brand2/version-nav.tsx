import Link from "next/link";
import type { t } from "@/i18n/generated";

export const versions = ["drawing", "label", "tube"] as const;
export type Version = (typeof versions)[number];

// Every version carries the same switcher so the three can be compared in
// place; each world styles it in its own vocabulary through `className`.
export function VersionNav({
  current,
  labels,
  className,
}: {
  current: Version;
  labels: typeof t.app.brand2.versions;
  className?: string;
}) {
  return (
    <nav aria-label={labels.nav} className={className}>
      <ol>
        {versions.map((key, i) => (
          <li key={key}>
            <Link
              href={`/brand2/${key}`}
              aria-current={key === current ? "page" : undefined}
            >
              <span className="num" aria-hidden>
                {i + 1}
              </span>
              {labels[key].name}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
