"use client";

import { useId, useState } from "react";
import "./faq.css";

/** Accordion without a box: hairlines, one question open at a time. */
export function Faq({
  items,
  initial,
}: {
  items: { key: string; q: string; a: string }[];
  initial: string;
}) {
  const [open, setOpen] = useState<string | null>(initial);
  const uid = useId();
  return (
    <div className="faq">
      {items.map(({ key, q, a }) => {
        const on = open === key;
        return (
          <div key={key} className="faq-item" data-open={on || undefined}>
            <h3>
              <button
                type="button"
                id={`${uid}-q-${key}`}
                aria-expanded={on}
                aria-controls={`${uid}-a-${key}`}
                onClick={() => setOpen(on ? null : key)}
              >
                {q}
                <i aria-hidden />
              </button>
            </h3>
            <section
              id={`${uid}-a-${key}`}
              aria-labelledby={`${uid}-q-${key}`}
              className="faq-a"
            >
              <div>
                <p>{a}</p>
              </div>
            </section>
          </div>
        );
      })}
    </div>
  );
}
