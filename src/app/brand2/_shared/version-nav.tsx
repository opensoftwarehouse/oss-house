import { LayoutGrid } from "lucide-react";
import Link from "next/link";
import type { t } from "@/i18n/generated";
import { cn } from "@/lib/utils";

export const options = ["a", "b", "c"] as const;
export type Option = (typeof options)[number];

// A small switcher on every proposal so the three can be compared in place.
export function VersionNav({
  current,
  labels,
  board,
  className,
}: {
  current: Option;
  labels: typeof t.app.brand2.board.options;
  /** accessible name of the link back to the comparison board */
  board: string;
  className?: string;
}) {
  return (
    <nav aria-label="Brand 2" className={cn("vnav", className)}>
      <Link href="/brand2" className="vnav-board" aria-label={board}>
        <LayoutGrid className="size-3.5" strokeWidth={1.75} aria-hidden />
      </Link>
      {options.map((key) => (
        <Link
          key={key}
          href={`/brand2/${key}`}
          aria-current={key === current ? "page" : undefined}
          title={labels[key].name}
        >
          {key.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
