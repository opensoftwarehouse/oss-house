# /brand2: what to take from 0.security and cal.com

Sources: `design/refs/0security.md`, `design/refs/calcom.md`, Impeccable critique of `/brand2` (2026-12-05).
Rule: take the techniques, not the look. Our own world stays: near-black, Geist, one signal yellow, the snake logo, real projects as proof.

## What the references actually do (the short version)

Both sites are much simpler under the hood than they look:

- No WebGL, no three.js, no GSAP, no Lenis, no scroll-pinned scenes. Canvas 2D, CSS transitions, IntersectionObserver and timers.
- The "premium" feel comes from four things: **ordered dithering** (Bayer matrix on low-res canvas, upscaled with `image-rendering: pixelated`), **real product UI that moves** (DOM mini-apps on a timeline, or a muted MP4), **hairline surfaces** (1px white at 8/12/16% alpha instead of shadows), and **one consistent motion curve**.
- Everything that loops pauses off-screen, on hidden tabs, under `prefers-reduced-motion` and under `saveData`.

## Why our hero looks bad (diagnosis)

`particle-mark.tsx` draws ~1px dots (7% at 2px), three hues (grey, yellow, orange), fill 0.6, assembling from a random cloud. First paint is a formless speckle; settled state is a faint, noisy "OSS" that reads as static. The detail budget is spent on thousands of sub-pixel dots instead of on a shape.

0.security proves the fix: **a crisp vector logo on top, a coarse dithered procedural field behind it.** The field carries the motion and the texture; the logo carries legibility. Never ask particles to be the letterforms.

## 1. Hero: crisp snake + procedural dither scenes

Layout (keep the 1fr 1fr grid at ≥1024):

- Right column: the snake "o" alone (the logo's own head, from `@/components/logo`), crisp SVG, ~220px at 1440, ink `#f5f4f2`, eye in signal yellow. This also delivers the brand brief ("the header carries only the snake").
- Behind it: one `<canvas>` with a low backing resolution (~240px wide), shown at ~700px with `image-rendering: pixelated` and `mask-image: radial-gradient(closest-side, #000 60%, transparent)`. Bayer 4×4 threshold, cell 3px, ink grey `rgb(154 156 163)`, 12–15 fps.
- Pointer: snake parallax ±10px x / ±8px y (lerp 0.08). Field reacts locally (cells near the cursor push brightness +0.25, falloff 120px).

### Procedural scene engine ("always changing")

One canvas, one renderer, many scenes. Each scene is a pure function `brightness(x, y, t, seed) → 0..1`; the Bayer threshold turns it into dots. Seed = `hash(date) ^ random per visit`, so every visit and every day differs, but a scene never shimmers on resize.

Scenes, each tied to something real we build:

| Scene | Function sketch | Ties to |
| --- | --- | --- |
| Orbit | rings + a bright arc sweeping around the snake (period 18s, tail 2.5 rad, falloff ^1.9), yellow blips = recent commits | the logo itself |
| Signal | 3 summed sines across x, amplitude modulated by a slow noise | echo, partyline (realtime/audio) |
| Mesh | 8–14 drifting nodes, links when dist < r, a pulse travels a link; no centre node | deskline, sightline ("no server in the middle") |
| Topo | contour bands of 2D value noise, `fract(n * 6) < 0.08` | data / garden-log |
| Build | isometric house rising from the ground in dots (reuse `house.tsx` geometry) | "House" |

- Rotation: 9s per scene. Transition = **dither dissolve**: per cell, switch to the next scene when `bayer(x,y) < progress` over 1.2s, with 2–3 rows "tearing" horizontally ±6px (0.security's CTA materialise trick).
- Yellow (`--signal`) is used for ≤1% of cells: blips, a pulse, a lit window. Grey carries the rest.
- Reduced motion / saveData: render one frame of a seeded scene, no loop.
- Cost: 240×240 buffer at 15fps is trivial; pause with IntersectionObserver + `visibilitychange`.

First paint: draw frame 0 synchronously on mount (no assembling from noise). The snake SVG is server-rendered, so the hero is never empty.

## 2. Headline with live chips (cal.com's inline-chip trick)

"Two people. [chip] Thirteen projects [chip] in the open."

- Chips are `inline-block`, `height: .86em`, `border-radius: .2em`, `vertical-align: -.12em`, sized in `em` of the h1 so they scale with the clamp.
- Chip A: two avatar dots (di0rio, luannzin) or the two GitHub handles at `.19em`.
- Chip B: a dithered project screenshot that cross-fades every 5s through the 13 projects (`grid-area: 1/1` stack, opacity 400ms).
- Optional chip C: a tiny live "last commit 3h ago" pill (from the projects snapshot).
- Entrance: masked line reveal, each line `translateY(108%) → 0`, .95s `cubic-bezier(.16,1,.3,1)`, 140ms stagger; chips fade in 200ms after their line.

## 3. Every screenshot goes through a Dither Print

cal.com renders every photo as canvas: downscale, Bayer 4×4 ordered dither (12 levels), map to an ink→paper ramp, upscale pixelated. On hover it "develops": pixel size steps coarse→fine every ~70ms, then cross-fades to the real image.

For us: a `<DitherShot src>` component used by tiles, highlights and the chip. Ramp: ground `oklch(0.135 0.003 250)` → ink `#f5f4f2`, signal yellow kept for pixels above a hue/brightness threshold. This turns our soft, small screenshots from "blurry" into "intentional", and hover gives the sharp proof.

## 4. Product proof that moves

- **facet window** (currently a flat 1180px webp with an empty bottom third): either a muted lazy MP4 in a chrome-less frame (radius 12, 1px white/12% border, shadow `0 48px 120px -48px #000`, plays only near viewport), or a real-DOM replay: typed prompt, streamed answer, switching CLI tab. MP4 is cheaper to make and sharper.
- **Six tiles**: 0.security's timeline engine. Children get `data-at="1200"` (ms); a single 9.2s loop toggles `data-on` as time passes; runs only when ≥40% visible. Each tile animates its own fact (i18n key typed, CLIs light up one by one, "they accept" ticks). Replace the accidental bottom crop with `mask-image: linear-gradient(#000 75%, transparent)`. Hover lifts the inner window 2px.

## 5. Merge tiles + highlights into one time-driven section (cal.com accordion)

The critique found the same projects shown 3–4 times. Replace the highlights carousel with cal.com's pattern:

- Left: 4–5 rows (deskline, sightline, facet, echo, converter-hub). Active row expands (height 450ms `cubic-bezier(.19,1,.22,1)`) and traces a **progress ring along its border**: SVG path with `pathLength="1"`, `stroke-dashoffset 1 → 0`, duration 6–7s scaled to copy length, pauses on hover/focus.
- Right: one product frame (radius 16) holding a dithered texture plate at 42% opacity and the active project's window on top; swap = opacity + `scale(.985)` + `blur(2px)`, 200ms out / 260ms in.
- Window chrome can follow the visitor's OS (`data-os`), cal.com does this.

## 6. Nav: scroll-scrubbed glass pill

One variable, no transitions: `--hp = smoothstep(0, 1, scrollY / 96)`.
Drives bg alpha 0 → .78, `backdrop-filter: blur(calc(var(--hp) * 16px)) saturate(1.2)`, border white/11%, 12px top offset, inner padding. Add cal.com's single sliding hover pill between links (220ms `cubic-bezier(.22,1,.36,1)`).
Logo motion from the brief: as `--hp` → 1, the two "s" slide out left and fade, the snake rotates 90°.

## 7. Closing beat = the hero, inverted

- Close CTA: the snake "materialises" once per session (1.6s dither resolve with row tearing, .55s cross-fade to crisp SVG), parallax ±10/±8.
- Footer giant wordmark: CSS-masked (`mask: url(logo.svg)`) and filled with the **same procedural scene engine**, cropped at -7.5%. The page opens and ends on the same living field: peak-end.

## Tokens to adopt

| Token | Now | Proposal | Source |
| --- | --- | --- | --- |
| Gutter | 20px fixed | `clamp(20px, 4vw, 64px)` | 0.security |
| Section padding | `clamp(56px, 8vw, 104px)` (varies) | `clamp(64px, 6vw, 96px)` everywhere; 128 for hero→next | both |
| Head → content gap | mixed | `clamp(32px, 4vw, 48px)` | 0.security |
| Grid gap | mixed | 24px / 16px mobile | 0.security |
| Surfaces | ad-hoc oklch | ladder: ground, plate +4%, surface +6%, raised +8% (oklch L steps) | cal.com |
| Borders | ad-hoc | 1px white at 8 / 12 / 16% | both |
| Radii | 3, 5, 7, 9, 10, 12, 14, 18, 28, 999 (detector: 28 drift hits) | 8 controls, 12 cards, 16 frames, 28 feature cards, 999 pills | both |
| Motion curve | various | reveal `cubic-bezier(.19,1,.22,1)` 600ms, 24px, stagger `calc(var(--i) * 60ms)`; hover 120–150ms | cal.com |
| Headline reveal | none | masked lines .95s `cubic-bezier(.16,1,.3,1)`, 140ms stagger | 0.security |

## Content gaps the references expose

- **Contact is GitHub only.** Both refs put a real action at every beat. Use a Cal.com booking link for "Talk to us" (fits the reference, zero backend) plus a plain email; GitHub becomes the secondary button.
- **No "how we work with companies" band.** Three steps, no invented clients. Proof next to the claim, as cal.com does.
- Stats are inventory (677 commits). Reframe as buyer facts: "12 of 13 readable before you hire us", last-commit dates.
- Leads under ~30 words, headlines 3–8 words (cal.com's discipline).

## Build order

1. Scene engine + crisp snake hero (biggest visible win, replaces the particle mark).
2. Nav `--hp` + headline line reveal + reveal tokens (cheap, page-wide).
3. DitherShot component, then tiles timeline engine with mask fades.
4. Merge highlights into the progress-ring accordion + product frame.
5. facet MP4, footer wordmark filled with the engine, close CTA materialise.
6. Tokens cleanup (radii/surfaces/spacing) and contact path.
