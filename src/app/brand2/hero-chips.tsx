"use client";

import { Popover } from "@base-ui/react/popover";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Avatars, type AvatarUser, avatarSrc } from "./_shared/avatars";
import "./hero-chips.css";

const SWAP_MS = 3500;

/**
 * cal.com's inline chip: the two of us as a GitHub facepile, set in the
 * headline. The names live in a popover outside the masked line, opened by a
 * real pointer's hover or by a tap; the chip itself stays out of the
 * heading's accessible text (the footer links the same people).
 */
export function PeopleChip({ people }: { people: string[] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setRoot(ref.current?.closest<HTMLElement>(".ob") ?? null);
  }, []);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <span
        ref={ref}
        className="hc-people"
        aria-hidden
        data-open={open || undefined}
      >
        <Popover.Trigger
          nativeButton={false}
          openOnHover
          delay={80}
          closeDelay={120}
          tabIndex={-1}
          render={<span className="hc-trigger" />}
        >
          <Avatars users={people as AvatarUser[]} size=".86em" link={false} />
        </Popover.Trigger>
      </span>
      <Popover.Portal container={root}>
        <Popover.Positioner side="bottom" align="start" sideOffset={10}>
          <Popover.Popup className="hc-pop" aria-label="GitHub">
            {(people as AvatarUser[]).map((u) => (
              <a
                key={u}
                className="hc-pop-row"
                href={`https://github.com/${u}`}
                target="_blank"
                rel="noreferrer"
              >
                <Image src={avatarSrc(u, 56)} alt="" width={28} height={28} />
                <span className="hc-pop-handle">{u}</span>
                <span className="hc-pop-go">
                  GitHub
                  <ArrowUpRight
                    className="size-3"
                    strokeWidth={2}
                    aria-hidden
                  />
                </span>
              </a>
            ))}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

type Slide = { id: string; src: string; w: number; h: number };

/** Crisp top-left crops of the project captures, cross-fading in turn. */
export function ShotChip({ shots }: { shots: Slide[] }) {
  const [at, setAt] = useState(0);

  useEffect(() => {
    if (
      shots.length < 2 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setAt((i) => (i + 1) % shots.length);
    }, SWAP_MS);
    return () => window.clearInterval(timer);
  }, [shots.length]);

  return (
    <span className="hc hc-shot" aria-hidden>
      {shots.map((s, i) => (
        // biome-ignore lint/performance/noImgElement: tiny static crop, no optimizer needed
        <img
          key={s.id}
          src={s.src}
          alt=""
          width={s.w}
          height={s.h}
          loading="lazy"
          decoding="async"
          data-on={i === at || undefined}
        />
      ))}
    </span>
  );
}
