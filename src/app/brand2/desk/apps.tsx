export type AppId = "browser" | "terminal" | "files";
export type Os = "mac" | "windows";

export const APP_IDS: AppId[] = ["browser", "terminal", "files"];

// 8x8 pixel icons, like the project glyphs
const BITS = {
  browser: [
    "..####..",
    ".#.##.#.",
    "#..##..#",
    "########",
    "#..##..#",
    ".#.##.#.",
    "..####..",
  ],
  terminal: [
    "########",
    "#......#",
    "#.#....#",
    "#..#...#",
    "#.#....#",
    "#...##.#",
    "#......#",
    "########",
  ],
  files: [
    ".####...",
    "########",
    "#......#",
    "#......#",
    "#......#",
    "#......#",
    "########",
  ],
  readme: [
    ".#####..",
    ".#...##.",
    ".#....#.",
    ".#.##.#.",
    ".#....#.",
    ".#.##.#.",
    ".#....#.",
    ".######.",
  ],
} as const;

export type IconName = keyof typeof BITS;

const CELLS = Object.fromEntries(
  Object.entries(BITS).map(([name, rows]) => [
    name,
    rows.flatMap((row, y) =>
      [...row].flatMap((c, x) => (c === "#" ? [[x, y] as const] : [])),
    ),
  ]),
) as Record<IconName, (readonly [number, number])[]>;

export function PixelIcon({ name }: { name: IconName }) {
  return (
    <svg viewBox={`0 0 8 ${BITS[name].length}`} className="os-pix" aria-hidden>
      {CELLS[name].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x} y={y} width={1} height={1} />
      ))}
    </svg>
  );
}
