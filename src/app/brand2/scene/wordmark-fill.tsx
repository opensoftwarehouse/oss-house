"use client";

import { BODY, HEAD_PATH, NECK, S } from "@/components/logo";
import { cn } from "@/lib/utils";
import { DitherScene } from "./dither-scene";
import { EYE, HEAD_TURN } from "./snake";
import "./scene.css";

// The full "oss" as an alpha mask: the o's body, two s strokes, the head with
// its eye cut out. Same geometry as <Logo>, flattened.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="18 40 476 192"><mask id="e"><rect x="-20" y="-40" width="120" height="80" fill="#fff"/><circle cx="${EYE.x}" cy="${EYE.y}" r="${EYE.r}"/></mask><path d="${BODY}"/><g fill="none" stroke="#000" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"><path d="${S}"/><path d="${S}" transform="translate(146 0)"/></g><path d="${HEAD_PATH}" transform="translate(${NECK}) rotate(${HEAD_TURN})" mask="url(#e)"/></svg>`;
const MASK = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** The giant "oss" wordmark, filled with the living dither field. */
export function WordmarkFill({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="oss house"
      className={cn("wordmark-fill", className)}
      style={{ maskImage: MASK, WebkitMaskImage: MASK }}
    >
      <DitherScene
        className="wordmark-fill__field"
        cell={4}
        mask="none"
        floor={0.2}
      />
    </div>
  );
}
