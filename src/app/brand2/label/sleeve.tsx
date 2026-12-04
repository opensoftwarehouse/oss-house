import type { Project } from "../projects";

// Each sleeve is drawn from the project's own facts, so no two match and none
// is decoration: the group picks the motif (house: the logo's ring repeated,
// pair: two discs for two producers, solo: one stack of bars), the language
// picks the stock (Rust presses on orange), commits set how many rings or
// bars, stars print as dots along the top edge.
const K = "var(--lb-ink)";
const W = "var(--lb-paper)";
const O = "var(--lb-orange)";
const Y = "var(--lb-yellow)";

const hash = (s: string) =>
  [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export const catNo = (i: number) => `OSS-${String(i + 1).padStart(3, "0")}`;

export function Sleeve({
  p,
  n,
  className,
}: {
  p: Project;
  n: number;
  className?: string;
}) {
  const h = hash(p.id);
  const stock = p.lang === "Rust" ? O : p.group === "pair" ? W : K;
  const ink = stock === K ? W : K;
  const hot = stock === K ? Y : stock === O ? W : O;
  const count = Math.max(
    3,
    Math.min(9, Math.round(Math.log2(p.commits + 1) * 1.2)),
  );
  // positions double as keys: each ring radius, bar top and dot x is unique
  const rings = Array.from({ length: count }, (_, i) => 6 + i * (34 / count));
  const bars = Array.from({ length: count }, (_, i) => ({
    y: 14 + i * (62 / count),
    w: 24 + ((h >>> (i * 3)) % 52),
    hot: i === h % count,
  }));
  const dots = Array.from(
    { length: Math.min(p.stars, 8) },
    (_, i) => 90 - i * 5,
  );

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label={`${catNo(n)} ${p.name}`}
    >
      <rect width="100" height="100" fill={stock} />
      {p.group === "house" && (
        <g fill="none" stroke={ink}>
          {rings.map((r, i) => (
            <circle
              key={r}
              cx={30 + (h % 30)}
              cy={46}
              r={r}
              strokeWidth={i === count - 1 ? 4.5 : 1.4}
              stroke={i === count - 1 ? hot : ink}
            />
          ))}
        </g>
      )}
      {p.group === "pair" && (
        <g style={{ mixBlendMode: "multiply" }}>
          <circle cx={36 + (h % 8)} cy={44} r={24} fill={hot} />
          <circle cx={60 - (h % 6)} cy={50} r={24} fill={ink} />
          <circle cx={60 - (h % 6)} cy={50} r={3} fill={stock} />
        </g>
      )}
      {p.group === "solo" &&
        bars.map((bar) => (
          <rect
            key={bar.y}
            x={10}
            y={bar.y}
            width={bar.w}
            height={(62 / count) * 0.62}
            fill={bar.hot ? hot : ink}
          />
        ))}
      <g fill={ink}>
        {dots.map((x) => (
          <circle key={x} cx={x} cy={9} r={1.6} />
        ))}
      </g>
      <text
        x="8"
        y="92"
        fill={ink}
        style={{
          font: "700 9.5px var(--font-label), sans-serif",
          letterSpacing: "-0.02em",
        }}
      >
        {p.name}
      </text>
      <text
        x="92"
        y="92"
        textAnchor="end"
        fill={ink}
        style={{ font: "500 4.6px var(--font-geist-mono), monospace" }}
      >
        {catNo(n)}
      </text>
    </svg>
  );
}
