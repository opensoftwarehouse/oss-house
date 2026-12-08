"use client";

import { ArrowUp, MessageSquare, Search, Sparkles } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Snake } from "./scene/snake";
import "./faq.css";

export type AiProject = {
  id: string;
  name: string;
  what: string;
  lang: string;
  /** site when there is one, else the repo; none while private */
  href?: string;
};

export type AiLabels = {
  title: string;
  label: string;
  placeholder: string;
  send: string;
  thinking: string;
  chips: { key: string; text: string }[];
  unknown: string;
  talk: string;
  local: string;
  other: string;
  prompt: string;
  orgHref: string;
};

type Word = { w: string; href?: string };
type Phase = "idle" | "thinking" | "streaming" | "done";

// Words that say nothing about the topic, en + pt.
const STOP = new Set(
  `a an the is are was do does did can could you your we our us it its of to in on for and or with about what who how why where when which this that
  me my i be tell there really all any um uma o os as de da do em no na pra para por e ou com sobre que quem como qual onde quando isso esse essa voces vocês tem ter faz fazem meu minha eu ser sao são`
    .split(/\s+/)
    .filter(Boolean),
);

// Extra words each FAQ item answers to, en + pt (accents stripped).
const HINTS: Record<string, string> = {
  what: "oss house company team studio people who quem casa empresa",
  code: "code read open source github public repo codigo aberto abertos privado private hire contratar",
  stack:
    "stack tech technology framework tools use built typescript react nextjs rust tauri webrtc tecnologia ferramentas usam linguagem",
  clients:
    "build app apps website site product hire client clients company companies freelance quote price cost projeto empresa cliente contratar orcamento preco fazem fazer",
  lang: "bilingual language languages portuguese english translate i18n idioma bilingue traducao ingles portugues",
  contact:
    "reach contact email talk hire message call contato falar fala chamar whatsapp",
};

const words = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((x) => x && !STOP.has(x));

type Hit = { score: number; words: Word[]; kind: "faq" | "project" };

const split = (text: string, href?: string): Word[] =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => ({ w, href }));

function answer(
  question: string,
  items: { key: string; q: string; a: string }[],
  projects: AiProject[],
  ai: AiLabels,
): Word[] {
  const qs = new Set(words(question));
  if (qs.size === 0) return fallback(ai);
  const hits: Hit[] = [];
  for (const { key, q, a } of items) {
    const strong = new Set(words(`${q} ${HINTS[key] ?? ""}`));
    const weak = new Set(words(a));
    let score = 0;
    for (const t of qs) {
      if (strong.has(t)) score += 3;
      else if (weak.has(t)) score += 1;
    }
    hits.push({ score, words: split(a), kind: "faq" });
  }
  for (const p of projects) {
    const names = new Set(words(`${p.name} ${p.id.replace(/-/g, " ")}`));
    const tags = new Set(words(p.lang));
    const weak = new Set(words(p.what));
    let score = 0;
    for (const t of qs) {
      if (names.has(t)) score += 6;
      else if (tags.has(t)) score += 4;
      else if (weak.has(t)) score += 1;
    }
    hits.push({
      score,
      kind: "project",
      words: [...split(p.name, p.href), { w: "—" }, ...split(p.what)],
    });
  }
  const best = Math.max(...hits.map((h) => h.score));
  if (best < 3) return fallback(ai);
  const top = hits
    .filter((h) => h.score >= best * 0.7)
    .sort((a, b) => b.score - a.score);
  // a language or topic query lists up to three projects; otherwise one answer
  const picked = top[0].kind === "project" ? top.slice(0, 3) : top.slice(0, 1);
  return picked.flatMap((h, i) => (i ? [{ w: "\n" }, ...h.words] : h.words));
}

const fallback = (ai: AiLabels): Word[] => [
  ...split(ai.unknown),
  ...split(ai.talk, ai.orgHref),
];

const externals = (q: string, prompt: string) => {
  const text = encodeURIComponent(`${prompt} ${q}`);
  return [
    {
      name: "ChatGPT",
      href: `https://chatgpt.com/?q=${text}`,
      Icon: MessageSquare,
    },
    { name: "Claude", href: `https://claude.ai/new?q=${text}`, Icon: Sparkles },
    {
      name: "Perplexity",
      href: `https://www.perplexity.ai/search?q=${text}`,
      Icon: Search,
    },
  ];
};

const Streamed = ({ list }: { list: Word[] }) =>
  list.map((x, i) => {
    const key = `${i}-${x.w}`;
    if (x.w === "\n") return <br key={key} />;
    const text = i ? ` ${x.w}` : x.w;
    return x.href ? (
      <a key={key} href={x.href} target="_blank" rel="noreferrer">
        {text}
      </a>
    ) : (
      <span key={key}>{text}</span>
    );
  });

function AiChat({
  ai,
  items,
  projects,
}: {
  ai: AiLabels;
  items: { key: string; q: string; a: string }[];
  projects: AiProject[];
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [asked, setAsked] = useState("");
  const [list, setList] = useState<Word[]>([]);
  const [shown, setShown] = useState(0);
  const [value, setValue] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const uid = useId();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const ask = (raw: string) => {
    const q = raw.trim();
    if (!q) return;
    window.clearTimeout(timer.current);
    const res = answer(q, items, projects, ai);
    setAsked(q);
    setValue("");
    setList(res);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(res.length);
      setPhase("done");
      return;
    }
    setShown(0);
    setPhase("thinking");
    const step = (n: number) => {
      setShown(n);
      if (n >= res.length) {
        setPhase("done");
        return;
      }
      timer.current = window.setTimeout(() => step(n + 1), 28);
    };
    timer.current = window.setTimeout(
      () => {
        setPhase("streaming");
        step(1);
      },
      600 + Math.random() * 300,
    );
  };

  const live = phase === "thinking" || phase === "streaming";
  return (
    <div className="faq-ai">
      <form
        className="faq-ai-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!live) ask(value);
        }}
      >
        <label htmlFor={`${uid}-in`} className="sr-only">
          {ai.label}
        </label>
        <input
          id={`${uid}-in`}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={ai.placeholder}
          autoComplete="off"
          enterKeyHint="send"
        />
        <button
          type="submit"
          aria-label={ai.send}
          disabled={live || !value.trim()}
        >
          <ArrowUp className="size-4" strokeWidth={2.25} aria-hidden />
        </button>
      </form>
      <div className="faq-ai-chips">
        {ai.chips.map((c) => (
          <button
            key={c.key}
            type="button"
            disabled={live}
            onClick={() => ask(c.text)}
          >
            {c.text}
          </button>
        ))}
      </div>
      <div className="faq-ai-out" aria-live="polite" aria-busy={live}>
        {phase !== "idle" && (
          <>
            <p className="faq-ai-q">{asked}</p>
            <div className="faq-ai-reply">
              <span className="faq-ai-who" aria-hidden>
                <Snake className="size-3.5" />
                oss house
              </span>
              {phase === "thinking" ? (
                <p className="faq-ai-think">{ai.thinking}</p>
              ) : (
                <>
                  {/* the stream is visual only; screen readers get the finished answer */}
                  <p className="faq-ai-a" aria-hidden={phase !== "done"}>
                    <Streamed list={list.slice(0, shown)} />
                    {phase === "streaming" && <i className="faq-ai-caret" />}
                  </p>
                  {phase === "done" && (
                    <div className="faq-ai-more">
                      <span>{ai.other}</span>
                      {externals(asked, ai.prompt).map(
                        ({ name, href, Icon }) => (
                          <a
                            key={name}
                            href={href}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Icon
                              className="size-3.5"
                              strokeWidth={2}
                              aria-hidden
                            />
                            {name}
                          </a>
                        ),
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
      <p className="faq-ai-note">{ai.local}</p>
    </div>
  );
}

/** Accordion without a box: hairlines, one question open at a time. */
export function Faq({
  items,
  initial,
  ai,
  projects,
}: {
  items: { key: string; q: string; a: string }[];
  initial: string;
  ai: AiLabels;
  projects: AiProject[];
}) {
  const [open, setOpen] = useState<string | null>(initial);
  const uid = useId();
  const rows = [...items, { key: "ai", q: ai.title, a: "" }];
  return (
    <div className="faq">
      {rows.map(({ key, q, a }) => {
        const on = open === key;
        const isAi = key === "ai";
        return (
          <div
            key={key}
            className="faq-item"
            data-open={on || undefined}
            data-ai={isAi || undefined}
          >
            <h3>
              <button
                type="button"
                id={`${uid}-q-${key}`}
                aria-expanded={on}
                aria-controls={`${uid}-a-${key}`}
                onClick={() => setOpen(on ? null : key)}
              >
                {isAi && <Sparkles className="faq-spark" aria-hidden />}
                <span>{q}</span>
                <i aria-hidden />
              </button>
            </h3>
            <section
              id={`${uid}-a-${key}`}
              aria-labelledby={`${uid}-q-${key}`}
              className="faq-a"
            >
              <div>
                {isAi ? (
                  <AiChat ai={ai} items={items} projects={projects} />
                ) : (
                  <p>{a}</p>
                )}
              </div>
            </section>
          </div>
        );
      })}
    </div>
  );
}
