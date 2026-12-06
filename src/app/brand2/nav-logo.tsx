import { BODY, HEAD_PATH, NECK, S } from "@/components/logo";
import { EYE, HEAD_TURN } from "./scene/snake";

/**
 * The header mark: the snake plus the two "s". As --hp (set by <Header>) goes
 * 0 -> 1 the letters slide left into the snake and fade, and only it stays.
 */
export function NavLogo({ label }: { label: string }) {
  return (
    <span className="nav-logo">
      <svg viewBox="18 40 476 192" role="img" aria-label={label}>
        <g className="nav-logo__s" fill="none" stroke="currentColor">
          <path
            d={S}
            strokeWidth={32}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={S}
            transform="translate(146 0)"
            strokeWidth={32}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <path d={BODY} fill="currentColor" />
        <g transform={`translate(${NECK}) rotate(${HEAD_TURN})`}>
          <path d={HEAD_PATH} fill="currentColor" />
          <circle cx={EYE.x} cy={EYE.y} r={EYE.r} fill="var(--background)" />
          <circle cx={EYE.x} cy={EYE.y} r={EYE.r - 2.5} fill="var(--brand)" />
        </g>
      </svg>
    </span>
  );
}
