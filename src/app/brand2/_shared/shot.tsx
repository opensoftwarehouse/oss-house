import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Project } from "../projects";
import { Mini } from "./mini";

// The product itself: a real capture in a browser window, or, for projects
// with no site, a small interface drawn from the facts in their README.
export function Shot({
  p,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  preload,
  chrome = true,
  className,
}: {
  p: Project;
  sizes?: string;
  preload?: boolean;
  /** draw the window bar with the address */
  chrome?: boolean;
  className?: string;
}) {
  if (!p.shot) return <Mini id={p.id} className={className} />;
  return (
    <figure className={cn("shot", className)}>
      {chrome && (
        <div className="shot-bar" aria-hidden>
          <span className="shot-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="shot-url">{p.shot.host}</span>
        </div>
      )}
      <Image
        src={p.shot.src}
        width={p.shot.w}
        height={p.shot.h}
        alt={p.name}
        sizes={sizes}
        preload={preload}
        className="shot-img"
      />
    </figure>
  );
}
