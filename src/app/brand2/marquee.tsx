import type { ReactNode } from "react";
import type { MarqueeItem } from "./marquee-items";
import "./marquee.css";

function Mark({ item }: { item: MarqueeItem }) {
  const { name, logo } = item;
  if (typeof logo === "string") {
    // biome-ignore lint/performance/noImgElement: tiny static marks
    return <img src={logo} alt={name} height={24} />;
  }
  return (
    <>
      {(logo as ReactNode) ?? null}
      <span>{name}</span>
    </>
  );
}

/** Caption plus an endless, edge-faded row of monochrome marks. */
export function Marquee({
  caption,
  items,
}: {
  caption: string;
  items: MarqueeItem[];
}) {
  return (
    <section className="mq" aria-label={caption}>
      <p className="mq-caption">{caption}</p>
      <div className="mq-view">
        <ul className="mq-track">
          {[0, 1].map((copy) =>
            items.map((item) => (
              <li key={`${copy}-${item.name}`} aria-hidden={copy === 1}>
                <Mark item={item} />
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
