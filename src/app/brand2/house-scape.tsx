"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { House } from "./house";
import { visitSeed } from "./scene/engine";
import { Landscape } from "./scene/landscape";
import { LANDS, LANDSCAPES, plotFor } from "./scene/landscapes";

// css px per dot, for the landscape and the house alike: finer on phones, so
// the house (about 80 dots across) still fits beside the copy
const cellFor = () => (window.innerWidth < 640 ? 3 : 4);
// how far the house's front corner sits below the ground line, in dots: its
// footprint differs per building, so each kind is seated by eye
const SINK: Record<(typeof LANDSCAPES)[number], number> = {
  farm: 12,
  industry: 9,
  cosmos: 17,
  mountains: 9,
  coast: 7,
  desert: 9,
};

// One roll per visit, shared by the landscape and the house: a different
// place and a different house each time. The server renders neither.
let visit: { seed: number; place: (typeof LANDSCAPES)[number] } | null = null;
const roll = () => {
  if (!visit) {
    const seed = visitSeed();
    visit = { seed, place: LANDSCAPES[seed % LANDSCAPES.length] };
  }
  return visit;
};
const useVisit = () =>
  useSyncExternalStore(
    () => () => {},
    roll,
    () => null,
  );

type Spot = { left: number; top: number; width: number; height: number };

/**
 * The dithered landscape with the house standing in it: the house is drawn on
 * the landscape's own dot grid and seated on its ground line, so both read as
 * one render.
 */
export function HouseScene({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  const v = useVisit();
  const ref = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<Spot | null>(null);
  const cellRef = useRef(0);
  if (v && !cellRef.current) cellRef.current = cellFor();
  const CELL = cellRef.current;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !v) return;
    const place = () => {
      const { width: W, height: H } = el.getBoundingClientRect();
      if (!W || !H) return;
      // the same grid the worker rounds to
      const cols = Math.max(8, Math.round(W / CELL));
      const rows = Math.max(8, Math.round(H / CELL));
      const plot = plotFor(W);
      const ground = LANDS[v.place](v.seed >>> 3, cols / rows, plot).ground;
      const size = Math.round(plot.hw * 2 * cols);
      const left = Math.round(plot.u * cols - size / 2);
      const top = Math.round(ground * rows) + SINK[v.place] - size;
      const cw = W / cols;
      const ch = H / rows;
      setSpot({
        left: left * cw,
        top: top * ch,
        width: size * cw,
        height: size * ch,
      });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [v, CELL]);

  return (
    <div ref={ref} className={className} aria-hidden={!v}>
      {v && (
        <Landscape
          key={v.place}
          name={v.place}
          seed={v.seed >>> 3}
          className="ob-house-land"
          cell={CELL}
          fps={10}
        />
      )}
      {v && spot && (
        <div className="ob-house-plot" style={spot}>
          <House label={label} seed={v.seed} kind={v.place} cell={CELL} />
        </div>
      )}
    </div>
  );
}
