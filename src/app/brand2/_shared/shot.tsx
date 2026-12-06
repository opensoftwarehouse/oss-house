import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Project } from "../projects";
import { DitherShot } from "./dither-shot";
import { Mini } from "./mini";

// The product itself: a real capture in a browser window, or, for projects
// with no site, a small interface drawn from the facts in their README.
export function Shot({
  p,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  preload,
  chrome = true,
  dither = false,
  className,
}: {
  p: Project;
  sizes?: string;
  preload?: boolean;
  /** draw the window bar with the address */
  chrome?: boolean;
  /** print the capture as a dither that develops on hover/focus/tap of
   *  the closest [data-dither-host] (or the capture itself) */
  dither?: boolean;
  className?: string;
}) {
  if (!p.shot) return <Mini id={p.id} className={className} />;
  // small sources (desktop-app captures) are shown as-is, not recompressed
  const unoptimized = p.shot.w < 2000;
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
      {dither ? (
        <DitherShot
          src={p.shot.src}
          width={p.shot.w}
          height={p.shot.h}
          alt={p.name}
          sizes={sizes}
          preload={preload}
        />
      ) : (
        <Image
          src={p.shot.src}
          width={p.shot.w}
          height={p.shot.h}
          alt={p.name}
          sizes={sizes}
          preload={preload}
          unoptimized={unoptimized}
          className="shot-img"
        />
      )}
    </figure>
  );
}
