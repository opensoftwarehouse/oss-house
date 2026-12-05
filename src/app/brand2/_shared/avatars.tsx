import Image from "next/image";
import type { CSSProperties } from "react";
import "./avatars.css";

export type AvatarUser = "di0rio" | "luannzin";

// GitHub avatar CDN id per user (github.com/<user>.png only redirects here).
const IDS: Record<AvatarUser, number> = {
  di0rio: 126248745,
  luannzin: 107646613,
};

export const avatarSrc = (u: AvatarUser, size = 160) =>
  `https://avatars.githubusercontent.com/u/${IDS[u]}?s=${size}&v=4`;

/**
 * GitHub-style facepile: overlapping round photos with a ring in the page
 * colour. On hover/focus (or a parent's `data-open`) the photos spread. `size` is px (number) or any CSS length (e.g. ".86em"). `link`
 * wraps each photo in a link to its GitHub profile; turn it off when the
 * pile is decorative.
 */
export function Avatars({
  users,
  size = 32,
  link = true,
}: {
  users: AvatarUser[];
  size?: number | string;
  link?: boolean;
}) {
  const s = typeof size === "number" ? `${size}px` : size;
  return (
    <span className="avs" style={{ "--avs-size": s } as CSSProperties}>
      {users.map((u, i) => {
        const img = (
          <Image
            src={avatarSrc(u)}
            alt={link ? `${u} on GitHub` : ""}
            width={80}
            height={80}
          />
        );
        return (
          <span
            key={u}
            className="avs-item"
            style={{ "--i": i } as CSSProperties}
          >
            {link ? (
              <a href={`https://github.com/${u}`} className="avs-photo">
                {img}
              </a>
            ) : (
              <span className="avs-photo">{img}</span>
            )}
          </span>
        );
      })}
    </span>
  );
}
