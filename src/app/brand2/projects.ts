// Facts read from GitHub on 2026-12-04: stars, and commits on the default
// branch per contributor. Nothing here is estimated; refresh by hand until
// the page reads them at build time.
export const snapshot = "2026-12-04";

export type Group = "house" | "pair" | "solo";
export type Person = "di0rio" | "luannzin";

export type Project = {
  id: ProjectId;
  name: string;
  /** owner/name on GitHub */
  repo: string;
  site?: string;
  group: Group;
  /** by commits, most first */
  authors: Person[];
  lang: "TypeScript" | "Rust";
  /** repo creation date, which orders the list */
  created: string;
  stars: number;
  commits: number;
  /** its own README promises no server of ours in the middle */
  serverless?: boolean;
  /** the repo is not public yet: no link */
  private?: boolean;
  /** a real capture of the product: its site, or a screenshot from its repo */
  shot?: { src: string; w: number; h: number; host: string };
};

// 2x captures (png) unless `hi` is false (1x webp fallback)
const site = (name: string, host: string, hi = true) => ({
  src: `/brand2/shots/${name}.${hi ? "png" : "webp"}`,
  w: hi ? 2880 : 1440,
  h: hi ? 1800 : 900,
  host,
});

export type ProjectId =
  | "better-intl"
  | "echo"
  | "converter-hub"
  | "garden-log"
  | "cd-ui"
  | "cd-skills"
  | "oss-house"
  | "oss"
  | "partyline"
  | "deskline"
  | "sightline"
  | "hostline"
  | "facet";

export const projects: Project[] = [
  {
    id: "better-intl",
    name: "better-intl",
    repo: "luannzin/better-intl",
    group: "pair",
    authors: ["luannzin", "di0rio"],
    lang: "TypeScript",
    created: "2026-06-25",
    stars: 2,
    commits: 45,
  },
  {
    id: "echo",
    shot: site("echo", "useecho.dev"),
    name: "echo",
    repo: "luannzin/echo",
    site: "https://useecho.dev",
    group: "solo",
    authors: ["luannzin"],
    lang: "TypeScript",
    created: "2026-08-25",
    stars: 3,
    commits: 74,
    serverless: true,
  },
  {
    id: "converter-hub",
    shot: site("converter-hub", "convert-hub-web.vercel.app"),
    name: "Converter Hub",
    repo: "di0rio/Converter-Hub",
    site: "https://convert-hub-web.vercel.app",
    group: "solo",
    authors: ["di0rio"],
    lang: "TypeScript",
    created: "2026-09-02",
    stars: 2,
    commits: 171,
    serverless: true,
  },
  {
    id: "garden-log",
    name: "garden-log",
    repo: "opensoftwarehouse/garden-log",
    group: "house",
    authors: ["di0rio"],
    lang: "TypeScript",
    created: "2026-09-17",
    stars: 0,
    commits: 39,
    serverless: true,
  },
  {
    id: "cd-ui",
    shot: site("cd-ui", "cd-ui.vercel.app"),
    name: "cd-ui",
    repo: "di0rio/cd-ui",
    site: "https://cd-ui.vercel.app",
    group: "solo",
    authors: ["di0rio"],
    lang: "TypeScript",
    created: "2026-10-03",
    stars: 1,
    commits: 35,
  },
  {
    id: "cd-skills",
    shot: site("cd-skills", "cd-skills.vercel.app"),
    name: "cd-skills",
    repo: "di0rio/cd-skills",
    site: "https://cd-skills.vercel.app",
    group: "solo",
    authors: ["di0rio"],
    lang: "TypeScript",
    created: "2026-10-04",
    stars: 0,
    commits: 28,
  },
  {
    id: "oss-house",
    shot: site("oss-house", "oss-house / brand", false),
    name: "oss-house",
    repo: "opensoftwarehouse/oss-house",
    group: "house",
    authors: ["luannzin", "di0rio"],
    lang: "TypeScript",
    created: "2026-10-17",
    stars: 0,
    commits: 3,
  },
  {
    id: "oss",
    name: "oss",
    repo: "opensoftwarehouse/oss",
    group: "house",
    authors: ["di0rio"],
    lang: "TypeScript",
    created: "2026-10-18",
    stars: 0,
    commits: 17,
    private: true,
  },
  {
    id: "partyline",
    name: "partyline",
    repo: "luannzin/partyline",
    group: "solo",
    authors: ["luannzin"],
    lang: "Rust",
    created: "2026-11-13",
    stars: 0,
    commits: 9,
    serverless: true,
  },
  {
    id: "deskline",
    shot: site("deskline", "deskline.luannzin.com"),
    name: "deskline",
    repo: "luannzin/deskline",
    site: "https://deskline.luannzin.com",
    group: "pair",
    authors: ["luannzin", "di0rio"],
    lang: "Rust",
    created: "2026-11-17",
    stars: 8,
    commits: 63,
    serverless: true,
  },
  {
    id: "sightline",
    shot: site("sightline", "sightline.luannzin.com"),
    name: "sightline",
    repo: "luannzin/sightline",
    site: "https://sightline.luannzin.com",
    group: "pair",
    authors: ["luannzin", "di0rio"],
    lang: "TypeScript",
    created: "2026-11-18",
    stars: 5,
    commits: 14,
    serverless: true,
  },
  {
    id: "hostline",
    shot: site("hostline", "hostline.luannzin.com"),
    name: "hostline",
    repo: "luannzin/hostline",
    site: "https://hostline.luannzin.com",
    group: "solo",
    authors: ["luannzin"],
    lang: "Rust",
    created: "2026-11-20",
    stars: 0,
    commits: 8,
    serverless: true,
  },
  {
    id: "facet",
    shot: { src: "/brand2/shots/facet.webp", w: 1180, h: 760, host: "Facet" },
    name: "facet",
    repo: "di0rio/facet",
    group: "pair",
    authors: ["di0rio", "luannzin"],
    lang: "Rust",
    created: "2026-11-26",
    stars: 5,
    commits: 171,
  },
];

export const github = (p: Project) => `https://github.com/${p.repo}`;
export const org = "https://github.com/opensoftwarehouse";

export const totals = {
  projects: projects.length,
  commits: projects.reduce((sum, p) => sum + p.commits, 0),
  stars: projects.reduce((sum, p) => sum + p.stars, 0),
  rust: projects.filter((p) => p.lang === "Rust").length,
  serverless: projects.filter((p) => p.serverless).length,
};
