"use client";

import { Check, ChevronLeft, ChevronRight, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { t } from "@/i18n/generated";
import { Shot } from "./_shared/shot";
import type { Project } from "./projects";

type Labels = typeof t.app.brand2;

// Apple's highlights row: large rounded cards that snap, a pill of dots that
// follows the scroll, and arrows. No autoplay, so nothing moves on its own.
export function Highlights({
  projects,
  labels,
}: {
  projects: Project[];
  labels: Labels;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const B = labels.page;

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const cards = [...el.children] as HTMLElement[];
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting)
            setAt(cards.indexOf(entry.target as HTMLElement));
        }
      },
      { root: el, threshold: 0.6 },
    );
    for (const card of cards) seen.observe(card);
    return () => seen.disconnect();
  }, []);

  const go = (i: number) => {
    const el = track.current;
    const card = el?.children[Math.max(0, Math.min(projects.length - 1, i))];
    if (el && card instanceof HTMLElement) {
      // scrollTo is outside CSS, so it has to honour reduced motion itself
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({
        left: card.offsetLeft - el.offsetLeft,
        behavior: still ? "auto" : "smooth",
      });
    }
  };

  return (
    <div className="ob-hl">
      <ul ref={track} className="ob-track">
        {projects.map((p) => (
          <li key={p.id} className="ob-slide">
            <p className="ob-slide-text">
              <strong>{p.name}.</strong> {labels.projects[p.id].what}
            </p>
            <div className="ob-slide-shot">
              <Shot p={p} sizes="(min-width: 1024px) 760px, 80vw" />
            </div>
          </li>
        ))}
      </ul>
      <div className="ob-pager">
        <button
          type="button"
          onClick={() => go(at - 1)}
          disabled={at === 0}
          aria-label={B.prev}
        >
          <ChevronLeft className="size-4" strokeWidth={2} aria-hidden />
        </button>
        <div className="ob-dots">
          {projects.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-label={`${B.goto} ${p.name}`}
              aria-current={i === at || undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(at + 1)}
          disabled={at === projects.length - 1}
          aria-label={B.next}
        >
          <ChevronRight className="size-4" strokeWidth={2} aria-hidden />
        </button>
      </div>
    </div>
  );
}

// 0.security's install line, here the clone of this very site.
export function CloneLine({ labels }: { labels: Labels }) {
  const command = "git clone https://github.com/opensoftwarehouse/oss-house";
  const [done, setDone] = useState(false);
  return (
    <div className="ob-clone">
      <code>$ {command}</code>
      <button
        type="button"
        onClick={async () => {
          // the clipboard is missing on plain http and can be refused; then
          // the command stays on screen to copy by hand
          try {
            await navigator.clipboard.writeText(command);
          } catch {
            return;
          }
          setDone(true);
          window.setTimeout(() => setDone(false), 1600);
        }}
      >
        {done ? (
          <Check className="size-3.5" strokeWidth={2} aria-hidden />
        ) : (
          <Copy className="size-3.5" strokeWidth={2} aria-hidden />
        )}
        {done ? labels.page.copied : labels.page.clone}
      </button>
    </div>
  );
}
