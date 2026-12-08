"use client";

import { ArrowUpRight, X } from "lucide-react";
import {
  startTransition,
  useEffect,
  useRef,
  useState,
  ViewTransition,
} from "react";
import { createPortal } from "react-dom";
import { GitHubMark } from "../_shared/github-mark";
import { Shot } from "../_shared/shot";
import type { Project } from "../projects";

type Card = {
  p: Project;
  what: string;
  code: string | null;
  site: string | null;
};
type Labels = { open: string; close: string; site: string; code: string };

/**
 * A grid of captures. Opening one is a shared-element view transition: the
 * same capture leaves its card and grows into the overlay, and closing flies
 * it back. Browsers without view transitions simply swap.
 */
export function ProjectMorph({
  cards,
  labels,
}: {
  cards: Card[];
  labels: Labels;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  // the page root: the overlay renders there (it keeps the dark scheme's
  // variables) and everything else in it goes inert while it is open
  const [host, setHost] = useState<Element | null>(null);
  const cur = cards.find((c) => c.p.id === open);

  useEffect(() => {
    setHost(grid.current?.closest(".ob") ?? null);
  }, []);

  // <ViewTransition> only animates updates made inside a transition
  const show = (id: string | null) => startTransition(() => setOpen(id));

  useEffect(() => {
    if (!open || !host) return;
    // Tab can't leave the dialog: the rest of the page stops being focusable
    const rest = [...host.children].filter(
      (el) => !el.classList.contains("lab-morph-over"),
    ) as HTMLElement[];
    for (const el of rest) el.inert = true;
    closeBtn.current?.focus();
    const html = document.documentElement;
    const was = { overflow: html.style.overflow, pad: html.style.paddingRight };
    // the scrollbar's width, kept as padding, so the page doesn't shift
    // sideways under the flying capture
    html.style.paddingRight = `${innerWidth - html.clientWidth}px`;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") startTransition(() => setOpen(null));
    };
    addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = was.overflow;
      html.style.paddingRight = was.pad;
      removeEventListener("keydown", onKey);
      for (const el of rest) el.inert = false;
      opener.current?.focus({ preventScroll: true });
    };
  }, [open, host]);

  return (
    <>
      <ul ref={grid} className="lab-morph-grid">
        {cards.map((c) => (
          <li key={c.p.id}>
            <button
              type="button"
              className="lab-morph-card"
              aria-label={`${labels.open} ${c.p.name}`}
              onClick={(e) => {
                opener.current = e.currentTarget;
                show(c.p.id);
              }}
            >
              {open === c.p.id ? (
                // the flying copy is in the overlay; this one only holds the space
                <div className="lab-morph-hole">
                  <Shot p={c.p} sizes="(min-width: 1024px) 33vw, 100vw" />
                </div>
              ) : (
                <ViewTransition
                  name={`lab-shot-${c.p.id}`}
                  share="lab-morph"
                  default="none"
                >
                  <Shot p={c.p} sizes="(min-width: 1024px) 33vw, 100vw" />
                </ViewTransition>
              )}
              <span className="lab-morph-name">{c.p.name}</span>
              <span className="lab-morph-what">{c.what}</span>
            </button>
          </li>
        ))}
      </ul>

      {cur &&
        host &&
        createPortal(
          <ViewTransition enter="lab-fade" exit="lab-fade" default="none">
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: the click only catches the backdrop; Esc and the close button cover the keyboard */}
            <div
              className="lab-morph-over"
              role="dialog"
              aria-modal="true"
              aria-labelledby="lab-morph-title"
              onClick={(e) => {
                if (e.target === e.currentTarget) show(null);
              }}
            >
              <div className="lab-morph-panel">
                <ViewTransition
                  name={`lab-shot-${cur.p.id}`}
                  share="lab-morph"
                  default="none"
                >
                  <Shot p={cur.p} sizes="(min-width: 1280px) 1100px, 100vw" />
                </ViewTransition>
                <div className="lab-morph-info">
                  <h3 id="lab-morph-title">{cur.p.name}</h3>
                  <p>{cur.what}</p>
                  <div className="ob-actions">
                    {cur.site && (
                      <a href={cur.site} className="ob-btn is-small">
                        {labels.site}
                        <ArrowUpRight className="size-4" aria-hidden />
                      </a>
                    )}
                    {cur.code && (
                      <a href={cur.code} className="ob-btn is-small is-ghost">
                        <GitHubMark />
                        {labels.code}
                      </a>
                    )}
                  </div>
                </div>
                <button
                  ref={closeBtn}
                  type="button"
                  className="lab-morph-close"
                  aria-label={labels.close}
                  onClick={() => show(null)}
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>
            </div>
          </ViewTransition>,
          host,
        )}
    </>
  );
}
