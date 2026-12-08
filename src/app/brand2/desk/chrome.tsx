"use client";

import { type KeyboardEvent, type RefObject, useEffect, useState } from "react";
import { Snake } from "../scene/snake";
import { APP_IDS, type AppId, type IconName, type Os, PixelIcon } from "./apps";

/** The visitor's system, read after mount (mac on the server). */
export function useOs() {
  const [os, setOs] = useState<Os>("mac");
  useEffect(() => {
    const nav = navigator as Navigator & {
      userAgentData?: { platform: string };
    };
    const id = nav.userAgentData?.platform || nav.platform || nav.userAgent;
    setOs(/win/i.test(id) ? "windows" : "mac");
  }, []);
  return os;
}

// null until mounted, so the server and the first paint agree
function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let id = 0;
    const tick = () => {
      setNow(new Date());
      id = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 50);
    };
    tick();
    return () => window.clearTimeout(id);
  }, []);
  return now;
}

/** Menubar on mac, the taskbar's ends on windows: the app in focus, the clock. */
export function Bar({ os, app }: { os: Os; app: string }) {
  const now = useClock();
  const time = now?.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  return (
    <div className="os-bar">
      <span className="os-mark">
        <Snake />
      </span>
      <b className="os-app">{app}</b>
      <span className="os-clock" suppressHydrationWarning>
        {os === "mac" ? (
          <>
            {now?.toLocaleDateString([], { weekday: "short" })}{" "}
            {time ?? "--:--"}
          </>
        ) : (
          <>
            <span>{time ?? "--:--"}</span>
            <small>{now?.toLocaleDateString() ?? ""}</small>
          </>
        )}
      </span>
    </div>
  );
}

export type DockItem = {
  app: AppId;
  label: string;
  icon: IconName;
  on: boolean;
  run: boolean;
  shown: boolean;
};

export function Dock({
  label,
  items,
  refs,
  onPick,
}: {
  label: string;
  items: DockItem[];
  refs: RefObject<Partial<Record<AppId, HTMLButtonElement | null>>>;
  onPick: (app: AppId) => void;
}) {
  const key = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const at = APP_IDS.findIndex(
      (a) => refs.current[a] === document.activeElement,
    );
    if (at < 0) return;
    e.preventDefault();
    refs.current[APP_IDS[(at + d + APP_IDS.length) % APP_IDS.length]]?.focus();
  };
  return (
    <div className="os-dock" role="toolbar" aria-label={label} onKeyDown={key}>
      {items.map((it) => (
        <button
          key={it.app}
          ref={(el) => {
            refs.current[it.app] = el;
          }}
          type="button"
          className="os-dock-btn"
          data-tip={it.label}
          data-run={it.run || undefined}
          aria-label={it.label}
          aria-pressed={it.on}
          aria-expanded={it.shown}
          onClick={() => onPick(it.app)}
        >
          <PixelIcon name={it.icon} />
          <i className="os-dot" aria-hidden />
        </button>
      ))}
    </div>
  );
}

export type DeskIcon = {
  id: string;
  label: string;
  icon: IconName;
  open: () => void;
};

/** Icons on the wallpaper: click to select, double-click or Enter to open. */
export function Icons({ label, items }: { label: string; items: DeskIcon[] }) {
  const [sel, setSel] = useState<string | null>(null);
  return (
    <ul className="os-icons" aria-label={label}>
      {items.map((it) => (
        <li key={it.id}>
          <button
            type="button"
            className="os-icon"
            aria-pressed={sel === it.id}
            onBlur={() => setSel((s) => (s === it.id ? null : s))}
            // detail is 0 for a key or an assistive tech: open at once
            onClick={(e) => (e.detail === 0 ? it.open() : setSel(it.id))}
            onDoubleClick={it.open}
          >
            <PixelIcon name={it.icon} />
            <span>{it.label}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
