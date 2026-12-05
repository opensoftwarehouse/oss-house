# Forensic study: cal.com/pt-BR (reference only, build our own)

Method: Claude built-in browser, desktop 1440x900 and mobile 375x812, computed-style extraction, getAnimations(), stylesheet + JS chunk reading. Observed in **dark** scheme (html.dark). Page is a Next.js app (Turbopack, Tailwind v4, Base UI accordion/nav-menu, shadcn-ish tokens). **No GSAP / Lenis / framer-motion / Lottie / Rive / video / scroll-timeline.** Everything is CSS transitions + keyframes + `IntersectionObserver` + `setInterval/setTimeout` + canvas 2D. No scroll-linked or pinned sections; the only sticky things are the nav and the FAQ title column.

Do not copy: brand, logo, copy, photos. Techniques only.

---

## 1. Inventory (1440 viewport, scrollbar 15px, doc height 18658)

Root: `main > div.hp` (16956px) then `footer` (1581px). All sections use `.page-measure` (container) and, except hero/CTA, `.section-y`.

| # | Section | y | h | pad-y | Layout | Content |
|---|---|---|---|---|---|---|
| 0 | Hero | 72 | 816 | 168 / 96 | centered, h1 max-w 980 | pill "NOVO + release", h1 with 3 inline chips, lead, 2 big OAuth CTAs, tiny note, 4 agent icon buttons |
| 1 | Product frame | 888 | 1096 | 0 / 128 | single figure 1292x728 | photo wallpaper + simulated OS (Win taskbar / Mac menubar by UA) + app window running a booking demo, 6 scenes autoplay |
| 2 | Problem->solution steps | 1984 | 1024 | 128/128 | 2 col 614/614, gap 64, items-center | h2 + 3-row accordion (autoplay, ring progress) + proof line, right: 4:5 photo with inbox/chat card over it |
| 3 | AI assistant | 3008 | 1228 | 128/128 | grid gap 56; header 2 col (h2 left, lead+2 CTAs right) | segmented tab control (4 tabs autoplay 6-7s) + 620px plate containing fake browser/desktop/Slack/iMessage scripted chat |
| 4 | Bento "every way to meet" | 4236 | 1545 | 128/128 | 3-col grid gap 16, spans 2+1 / 1+2 / 2+1 / 1+1+... | 7 cards each with live mini-demo + h3 + 1-line copy |
| 5 | Integrations hub | 5781 | 1618 | 128/128 | grid gap 56; header max-w 760 | big plate (r28, p40) with central "Cal" tile + curved connector lines to app tiles L/R, below 3-col list of integration name + 1 line |
| 6 | Agents / MCP | 7399 | 913 | 128/128 | 2 col 614/614, gap 64 | h2, lead, code-prompt box with tabs, 2 CTAs; right: plate with chat demo (agent logos row, typing, results) |
| 7 | Customer proof | 8312 | 1770 | 128/128 | header + accordion list (gap 12) + big rotating quote | 4 case-study rows (open row 685px: photo + stats chips), then 40px quote carousel, 6 quotes, 7s each |
| 8 | Wall of love | 10083 | 1572 | 128/128 | header + 3-col masonry (items-start, gap 16) | ~12 tweet/review cards + "show more" |
| 9 | Events (product) | 11654 | 1294 | 128/128 | header + 2-col plate 634/634 (r28) | typed sentence demo left, photo+cards right |
| 10 | Discover (product) | 12948 | 1536 | 128/128 | header + full-width linked plate 1292x776 | photo bg + app window "Services near you" |
| 11 | Enterprise | 14484 | 947 | 128/128 | 668 / 560, gap 64 | copy + check list (2 col) + cert badges; right: plate with 3 tilted "print" cards |
| 12 | FAQ | 15431 | 838 | 128/128 | 1fr / 1.3fr, gap 64; left col `sticky top-28` | h2 + lead + 2 CTAs; right accordion (rows r22, gap 12) incl. a last "ask anything" row |
| 13 | Final CTA | 16269 | 759 | 0 (inner py 128) | centered | 80px h2, 18px lead, 72px-tall button, "or contact sales", 3 rating chips (Trustpilot/PH/G2) |
| F | Footer | 17028 | 1581 | pt 96 | `1.3fr + 6x1fr` link columns, gap 48/32 | bottom bar (certs left, legal right), then giant logo wordmark filled with dithered photo, cropped by -7.5% margin |

Rhythm: 12 content sections, every one has a **plate** (visual) larger than its copy; copy blocks are short (h2 + <=3-line lead + 1-2 buttons).

Section order logic: Hero (promise) -> big product frame (proof it works) -> problem->solution steps -> AI (new) -> breadth bento -> integrations -> agents (new narrative) -> customer proof -> wall of love -> 2 new products (Events, Discover) -> enterprise -> FAQ -> CTA.

---

## 2. Spacing system

Tokens (`:root`): `--page-max:1320px; --page-margin:24px; --page-gutter:14px; --radius:.625rem (10px)`.

`.page-measure { width: calc(100% - 2*var(--page-margin)); max-width: var(--page-max); padding-inline: var(--page-gutter); margin-inline:auto }`

- 1440 (1425 usable): box 1320 centered (x 52.5), content 1292 (x 67). Nav matches box (1320).
- 375: page-margin 8px, gutter 14 -> box 359, content 331. (`--page-margin` is 8 on mobile.)
- Section padding (`.section-y`): **128px** >=1200, **96px** <1200, **72px** <810 (breakpoints named `desktop`=1200, `tablet`=810).
- Hero: pt 168 (1200+), 136 (<1200), 112 (<810); pb 96.
- Inside section: header stack `gap-6` (24); header -> visual `gap-14` (56) desktop, 40 (<1200 / <810), 32 on some.
- Hero vertical stack (px): sticky nav 8..72, eyebrow pill at 240 (h32), +28 -> h1 (259 tall = 3 lines x 86.4), +20 -> lead (28 tall), +32 -> CTA row (64 tall, gap 16), +16 -> note line (21), +16 -> agent icons (36 tall, gap 12).
- Cards: bento card padding **8px** (22px bottom), radius 22, inner demo plate radius 18, h=248, text `px-3` (12), h3 -> p gap ~4. Grid gap 16.
- Accordion rows: `px-6 py-5` (24/20), radius 22, row gap 12, collapsed 65-80px.
- Big plates: radius 28, padding 24 (AI plate) or 40 (integrations).
- Base unit: **4px**, with a visible preference for 8/12/16/24/56/64/128. Radii ladder: 4, 8, 10, 12, 14, 16, 18, 22, 28 (concentric: outer = inner + 4 or + 10 around an 8px inset).

---

## 3. Typography

One family: **Cal Sans variable** (`calSans`, file `CalSansVF-s.p…woff2`, `font-weight` axis 400-700, also fallback face). Used for everything (body too). Fonts loaded: only that + system-ui fallback.

| Role | Desktop | Tablet (<1200) | Mobile (<810) | Notes |
|---|---|---|---|---|
| Hero h1 | 80/86.4 (lh 1.08), 700, ls -0.8px (-0.01em), `text-wrap:balance`, max-w 980 | 60 | 42/45.4 (ls -.42) | color #f2f2f2 |
| H2 | 56/58.8 (lh 1.05), 700, ls -0.56 (-0.01em), balance | 44 | 34/35.7 (ls -.34) | each line a `span.block` to control breaks |
| Final CTA h2 | 80/76 (lh .95), 700, max-w 896 | - | 44/41.8 | tighter lh |
| Quote | 40/44 (lh 1.1), 700, ls -0.4 | - | - | rotating |
| Lead (hero) | 20/28, 500, #9c9c9c, balance | - | 17/23.8 | mt 20 |
| Lead (sections) | 24/32.4 (lh 1.35), 500, #9c9c9c (`hp-quiet`), `text-pretty`, max-w 640 | - | 19/25.65, color muted | |
| Bento h3 | 17/22.1, 700, ls -0.17 | | | |
| Body small | 14/21, 400-500, #d4d5d8 | | | card desc, proof line |
| Final CTA lead | 18/26.1, 400, #9c9c9c | | | max-w 576 |
| Nav links | 14/21, 500 | | | |
| Buttons | hero 20/28 500; nav+section 14/21 500; final CTA 32/32 700 ls -.32 | | | |
| Badge/eyebrow | 14/20 500 in a 32px pill (r8, bg #171717, px12) | | | not uppercase |
| Tag "NOVO" | 11/11, 500, UPPERCASE, ls .06em, chip r4 h24 px8 bg #272727 | | | only uppercase usage |
| Fine print | 13-14px #9c9c9c | | | |

Colour tiers for text: `#f2f2f2` ink (headings) / `#fafafa` text / `#d4d5d8` body / `#ababb3` subtle / `#9c9c9c` muted+lead. Light tiers are 100%/ ~86% / ~66%: hierarchy is carried by **luminance only**, no hue.

Tabular numerals on proof lines (`tabular-nums`). No fluid `clamp()`; sizes step at 1200/810 via Tailwind `max-desktop:` / `max-tablet:`.

### Hero headline with inline mini-UI chips (how it is built)

DOM: `h1` (80px, text-center, balance) contains words and 3 inline-block `span` chips. Everything is sized in **em of the h1 font-size** so chips scale with the type (60px / 42px automatically).

```
Onde [CHIP A photo] as pessoas
[CHIP B booking pill] acham [CHIP C clock]
tempo para se reunir
```
Common chip: `inline-block relative overflow-hidden rounded-[.2em] bg-field(#242424) shadow-[inset_0_0_0_1px_#282828] text-left tracking-normal align-[-.12em]`
- A (photo): `h-[.86em] w-[1.5em]` (69x120 @80px). 3 stacked `canvas` (absolute inset-0) = dithered film frames, cross-faded by opacity every ~5s (in `0.4s cubic-bezier(.4,0,1,1)` ... in `0.7s cubic-bezier(0,0,.2,1)`: asymmetrical, slow fade-in, quick fade-out). Rotation measured: change at ~0.7s, ~5.5s, ~10.8s.
- B (booking pill): `h-auto p-[.125em]` with inner text `text-[.19em] leading-[1.25] font-medium` (so ~15px at 80px; font-size 0.19em keeps it microscopic and proportional). Contains "Intro call [30m chip r.35em]" row, then a `grid h-[1.7em] rounded-[.45em]` slot whose 5 spans are stacked in `grid-area:1/1` and cross-faded: `[green dot] 12:00 AM` -> `selected (bg slot-selected, text on-ink)` -> `check Booked` (accent color) -> `12:30 AM`/other-with-brand-logo (CSS mask `--logo:url(svg)` + `bg-current`). 100-200ms opacity swaps, `ease-out`.
- C (clock): `h-[.86em] w-[max(1.45em,70px)] px-[.06em]`, inner round face `aspect-square h-[calc(100%-.12em)] rounded-full bg-raised` with SVG ticks + hands + city label "SAO" (text-.19em). Hands drawn in SVG; time follows real tz.
- Vertical alignment: `vertical-align:-0.12em` (-0.16em <810). Chip height .86em = just taller than x-height+cap so it reads as an oversized glyph. On mobile chip A `h:.98em`, h1 wraps to 5 lines.
- Appear: no entrance animation for chips; they are part of first paint (LCP safe); only the internal loops animate.

---

## 4. Colour + surfaces (dark; token names `--color-hp-*`)

```
page        #0f0f0f  (--background)
footer      #161616
plate       #181818   big frames, bento inner demos (hp-plate)
surface     #1c1c1c   bento cards, popover, app window body
surface-2   #202020
raised      #212121   cards over plates (+ inset hairline shadow)
field       #242424   chips, accordion rows (hover -> #282828 line)
chip        #272727
line        #282828   line-2 #2e2e2e   slot #303030   slot-selected #e5e7eb
well        #0a0a0a
hairline    #ffffff14 (8% white)   plate-line #ffffff0f
paper       #e3dccd (canvas bg before dither)
accent      #e8602a  accent-ink #f08a5f   (used for a handful of states: "Booked")
primary btn lab(90.95) ~#e2e2e2 on ink #141414;  secondary = white @4.8% alpha
```
No gradients on the page background, no noise overlay. Depth = **stepped greys (15 -> 18 -> 1c -> 21 -> 24) + 1px inner hairlines**. Photography provides the only colour.

Shadow tokens (dark):
- `shadow-hp-plate`: `inset 0 0 0 1px #ffffff0d` (frame edge)
- `shadow-hp-raised`: `inset 0 1px 0 #ffffff0f, 0 0 0 1px #ffffff12, 0 1px 2px #0000004d`
- `shadow-hp-lift`: `0 0 0 1px #ffffff14, 0 1px 2px #0000004d`
- `shadow-hp-well`: `inset 0 1px 3px #00000080, inset 0 0 0 1px #ffffff0d, 0 1px 0 #ffffff0a`
- `shadow-hp-window` (fake OS window): `inset 0 .5px 0 #ffffff29, 0 0 0 1px #000000b3, 0 28px 72px -8px #000000b3` (layered: top highlight, 1px black ring, long soft drop)
- `shadow-print` (tilted photo cards): `0 1px 2px #0003, 0 8px 14px -8px #0000005c`
- Popover: `0 20px 25px -5px #0000001a, 0 8px 10px -6px #0000001a` (Tailwind shadow-xl) on `#1c1c1c` + 1px border.
- Primary button: `inset 0 1px 0 rgba(255,255,255,.16)` + `0 1px 2px rgba(0,0,0,.05)` (top highlight bevel).
- Light scheme tints shadows blue-navy (`#0f234b0f`), dark scheme pure black/white alpha.

Glass: nav `rgba(23,23,23,.72)` + `backdrop-filter: blur(12px)` + `inset 0 0 0 1px rgba(255,255,255,.06)`, r18, h64. Fake OS chrome uses `.hp-material { backdrop-filter: blur(40px) saturate(1.8) }`, Windows variant `blur(60px) saturate(1.4)` (mica), `.hp-bar` (taskbar/menubar) `blur(30px) saturate(1.8)` at 45% alpha. OS chosen from `data-os` (windows/mac) => the demo looks native to the visitor.

### The big product frame (section 1, 1292x728, r16, bg #181818)
Layers (back to front): (1) `canvas` photo wallpaper, `image-rendering:pixelated`, opacity .42, `brightness(.88)`; (2) centered grid `px-24 pt-64 pb-80`; (3) `.hp-window` **real DOM** 933x440 fixed size, r12 (r8 on Windows), `font-os 13px`; (4) OS bar: macOS menubar or Windows taskbar 48px, `.hp-bar`. Window scenes are `grid-area:1/1` siblings; swap = outgoing `opacity 0, scale .985, blur(2px), 200ms ease-in, visibility`; incoming `opacity 1, scale 1, blur 0, 260ms ease-out, delay 100ms`. 6 scenes, ~5s each. Inner calendar content fades with `hp-swap` (opacity 0->1, 200ms linear). Frame edge: `::after inset 0 shadow inset 0 0 0 1px #ffffff0f` above everything (z-10) so the photo never bleeds past the hairline.

### Photography treatment ("Print" component) - the signature
Not CSS filters: JS draws each photo to a `<canvas>`:
1. Downscale image to `ceil(clientW/cell) x ceil(clientH/cell)` (cell = px size, 1-3) with `imageSmoothingQuality=high`, cover-crop with focus x/y/zoom.
2. Per pixel, per channel: `v = clamp((c/255-.5)*contrast+.5)`, quantize with **4x4 Bayer ordered dither**: `q = min(L-1, floor(v*(L-1) + bayer[y%4*4+x%4])) / (L-1)` with `bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(e=>(e+.5)/16)`, `L = 2*levels` (default `levels:6, contrast:1.05`).
3. Remap to a 2-colour ramp: `out = ink + (paper-ink)*q` (paper `#e3dccd` -> warm sepia/film look; ink from `--color-hp-print-ink`).
4. Scale canvas up with `imageSmoothingEnabled=false` (+CSS `image-rendering:pixelated`), `dark:brightness(.88)`. Retina-aware (`devicePixelRatio * html zoom`).
5. **"Develop" reveal**: pre-renders frames at cells `[cell, cell/2 ... 1]` with levels+3, plus a final cell-1 / 16-level frame. On hover/focus of the parent link/figure it steps through frames every ~70ms (+/-30% jitter) from coarse to fine, then fades in the true `<img>` (opacity transition ~200ms+). On leave it reverts. When in view and idle it randomly "develops" a frame every 1.5-2.8s (30% full develop, else a partial flicker). Respects `prefers-reduced-motion` (jumps to end state). Lazy via `IntersectionObserver` (`rootMargin:100% 0`), ResizeObserver redraw, responsive image widths 384/640/1280.
Used: hero chip A, product frame wallpaper, step photo (2 stacked canvases cross-fade `opacity .6s cubic-bezier(0,0,.2,1)`), footer wordmark fill, mobile nav logo fill, menu thumbnails.

Footer wordmark: `div.relative.-mb-[7.5%].aspect-[101/22].w-full` with `mask: url(/landing/logo.svg) center/contain no-repeat` and a dithered photo canvas inside -> logo shows photo through letterforms, bottom 7.5% cropped by negative margin + overflow hidden. Above it the page background ends in a 48px strip with `rounded-b-[40px]` (page "lid" over the footer, 24px/r24 on mobile).

---

## 5. Motion system

Easing tokens: `--ease-hp = cubic-bezier(.19,1,.22,1)` (expo-out, the house curve); menus `cubic-bezier(.22,1,.36,1)` (quint-out-ish); fades `cubic-bezier(0,0,.2,1)` (ease-out) / `(.4,0,1,1)` (ease-in); ring `cubic-bezier(.37,0,.63,1)` (sine in-out).

Duration vocabulary: 100ms (hover bg on dense items), 150ms (buttons, rows, links, hover bg), 200ms (swap/crossfade), 260ms (scene in), 300ms (dot color), 450ms (accordion height, list reorder, `expo-out`), 500ms (quote crossfade), 600ms (reveal + photo crossfade), 700ms (hero chip fade-in).

- **Reveal on scroll**: `translate-y-6 opacity-0` -> `translate-y-0 opacity-100`, `transition: opacity .6s, transform .6s var(--ease-hp)`, `transition-delay: calc(var(--i)*60ms)`. Trigger: section gets `data-in` (`group-data-in/section:`) from an IntersectionObserver; individual blocks use `--i` index for 60ms stagger (badge 0, h2 1, lead 2, CTA row 3 ...). Cards in bento reveal one by one by their own `data-in`. Distance 24px only; no scale on text. `motion-reduce` disables all. (Defined keyframes `appear-up` 24px/opacity, `feature-fly-in` 28px+scale .96 exist for specific blocks.)
- **Autoplay time-driven, not scroll-driven**:
  - Hero chip photos: ~5s loop.
  - Product-frame scenes: ~5s each, 6 scenes.
  - Step accordion (problem->solution): 3 rows, active row shows a **progress ring**: two SVG `<path>`s (left/right halves clipped by `clipPath`) tracing the rounded-rect border from the vertical midline, `pathLength=1`, `stroke-dasharray:1 2`, `stroke-width 4`, `stroke-linecap round`, `@keyframes hp-ring { from stroke-dashoffset:1 to 0 }`, duration **scaled to text length (6.1-7.06s observed, 18s for case-study rows)**, `animation-fill-mode:forwards`, easing sine in-out; `group-hover:[animation-play-state:paused]` and paused while `:focus-visible`. On end -> next row opens (height 450ms expo-out; height 117 <-> 65). The photo swaps in sync (2 stacked canvases, opacity .6s) and the inbox UL (rows absolutely positioned with `translateY(slot*60px)` transitions 450ms expo-out) re-orders like a real mailbox.
  - AI tabs (segmented control): advance every ~6.2-7.4s (measured 7.0, 6.2, 6.4, 7.4s) through scripted chat demos.
  - Customer-story accordion: ~20s per story (ring 18s).
  - Quote carousel: 7s hold, 500ms crossfade (`opacity` only, stacked `grid-area:1/1`).
  - Integration hub, bento demos: CSS keyframes loops (`notif-cycle` 3 stacked cards cycling translateY -14/-28 + scale .95/.9 + opacity .75/.45; `caret-blink`; `as-typing` dots 0.4->1 with -3px bounce; `flow-type` clip-path typewriter; `flow-draw` stroke-dashoffset; `flow-cursor` fake cursor translate in then `flow-press` scale .95; `dl-*` multi-step pointer-driven "download" demo with `translate`/`scale .86` click press; `desktop-wave` scaleY .35->1 audio bars; `companion-route` stroke-dashoffset to 0; `teams-face-in/out` scale .85; `enterprise-breathe` opacity .05<->.28; `hp-shimmer` text gradient `background-position 100%->0` 1.2s linear infinite for "thinking" labels; `story-show/flow-show` = opacity + `blur(2px)` + 2px translate in).
  - Marquee: `.marquee-track { animation: marquee-x var(--marquee-duration,30s) linear infinite }` (translateX 0 -> -50%, duplicated content), pause on hover, reverse + 60s variants exist, but no visible marquee on this page (logo wall is light-theme only; invisible in dark).
- Pixel "develop" on hover: see section 4 (JS, ~70ms steps).
- Counters: no number counters observed.
- Page-load intro: none for hero (instant). Only `nav-print-in` (opacity + translateY(12px) + rotate(var(--tilt)), .5s `cubic-bezier(.22,1,.36,1)`, delay var) for the mega-menu "print" cards and `nav-drift` (scale 1.08 -> 1.02) for menu photos.
- Hover transitions: buttons `box-shadow .15s`, bg `.15s ease-out`; nav pill `transform/width/height .22s cubic-bezier(.22,1,.36,1)`, opacity .15s; rows `bg .15s`; menu tiles `bg .1s` to `foreground/4%`; icon buttons `.15s expo`; primary CTA hover = bg at 90% alpha (lab 90.95 -> 92.2 @ .9) - nearly imperceptible, plus the pointer-fine hover only (`@media (hover:hover)`).
- Libraries: none. React state timers + CSS. `prefers-reduced-motion` honoured everywhere (stops animations, shows end states).

---

## 6. Product UI presentation

- 100% **real DOM/React components** (no video, no screenshots), styled as faux macOS/Windows/Chrome windows. Real text, real calendar with the current month, tabular numerals, scripted state machines. Benefits: crisp at any scale, themeable, localised (pt-BR UI labels in some, EN in chat demos).
- Window chrome: `.hp-window` r12 (Win r8), translucent `hp-material` header, traffic lights (red/yellow/green) on mac, min/max/close glyphs on Windows, Chrome tab strip with favicon + "+" and URL pill with lock. OS bar (menubar/taskbar) 48px at frame bottom.
- Placement over photography: wallpaper canvas (dithered, 42% opacity, darkened .88) fills frame; window centered with `pt-64 pb-80` (more bottom space for taskbar), 933px wide at 1292 frame (72%); shadows layered (hairline ring + soft 72px drop) to lift it.
- Scale/depth: fixed pixel sizes inside (`w-[933px] h-[440px]`) but container queries (`@container`) and `max-tablet:w-full` re-flow it; below 810 the OS frame disappears and a bare phone-width booking card is used (r16, 12px frame padding).
- Smaller plates use **plate -> raised -> field** nesting (#181818 -> #212121 -> #242424) each with 1px inner hairline, so UI-in-UI reads as depth without any real shadow.
- Fade/mask: bottom of tall demos clipped by plate (`overflow-hidden`, r18/28). No gradient masks used.
- Tilted "print" cards in Enterprise: polaroid-like photo + text cards with `rotate(var(--tilt))`, `shadow-print`.

---

## 7. Nav

- Floating pill, `sticky top-2 (8px) mt-2 z-40`, width `calc(100% - 48px)` max 1320, **h64, r18**, bg `rgba(23,23,23,.72)`, `blur(12px)`, inner hairline `rgba(255,255,255,.06)`. **No change on scroll** (no shrink, no hide); page text visibly blurs beneath it.
- Left: logo (101x22). Items (14px/500, h36, r10, px14 at xl, gap 4): Produtos, Casos de uso, IA, Funcionalidades, Recursos (menus with chevron), Enterprise, Preços (links). Right: avatar stack "Fale com vendas" (ghost), "Entrar" (ghost), "Comecar" (primary, r12, h36, px14, bottom-heavy 1px top pad).
- Hover pill: one absolutely-positioned `.sliding-pill` (`bg ink/7%`, r10) that **slides** between items: `transform/width/height .22s cubic-bezier(.22,1,.36,1)`, opacity .15s (shared-element hover; no per-item hover bg).
- Mega menu = Base UI NavigationMenu. Popup r18, `#1c1c1c`, 1px border, shadow-xl, positioned 8px below nav (x 52.5, y 80, w 746 for "Produtos"). Open: `opacity 0 + scale .98 -> 1`, `transition: opacity/transform/width/height/scale .2s cubic-bezier(.22,1,.36,1)`, close `.1s`. **Popup morphs width/height between menus** (single popup, content cross-slides). Transform-origin from trigger (`--transform-origin`). Invisible 22px hover bridge (`before:top-[-22px] h-22`) so the pointer can travel.
  - Content for Produtos: 2 large live thumbnails (344x218) of the products, then 3 photo cards (224 wide, ~64x42 thumbnails w/ dithered print) with title + 1-line + "Novo" tag; footer strip `border-t px-7 py-3.5` "Novo - release - Saiba mais". Each tile `-m-2 p-2 r18`, hover `bg foreground/4%` 100ms.
- Responsive: `data-tight` 0-3 progressively hides sales label, sign-in, then shows sheet toggle (hamburger). Mobile: nav 359 wide at x8, logo is the **dithered-photo wordmark**, "Comecar" + burger. Above nav a **Google Play app banner** (dismissable).
- Fixed bottom-right 56px circular launcher (assistant, dotted-sphere icon), `right-6 bottom-6 z-55` (16px on mobile).

---

## 8. Mobile (375)

- Margins 8 + gutter 14 -> 331 content, nav 8px inset. Section py 72, hero pt 112.
- h1 42/45 (5 lines, chips wrap inline and shrink: chip height .98em); lead 17; buttons full width stacked (Google, Microsoft), 16px gap.
- Product frame: OS desktop removed; only a bare booking card (browser-mini, calendar 7-col fluid via `@container`) in a 12px-padding plate.
- Steps: accordion rows show text; photo moves below, `aspect-[4/4.x]`; inbox card overlaid at bottom.
- Bento 1 col (2 col at tablet); cards unchanged (p8, r22, demo 248 tall).
- AI plate 600 tall, p12; tabs `px-2.5 text-[13px]`, horizontally scrollable (`overflow-x-auto`).
- Enterprise/FAQ/Agents: single col; FAQ title `static` (not sticky).
- Lead sizes 19px (vs 24); h2 34; CTA h2 44; footer grows to 3739px (3 / 2 col link grid, `max-desktop:grid-cols-3`).
- Doc height 23469 vs 18658 desktop (1.26x); same section count.

---

## 9. Content strategy

Argument arc: **Promise (hero) -> Proof (the product running) -> Pain->fix (problem/solution steps) -> New bet (AI assistant) -> Breadth (7-card bento) -> Ecosystem (integrations) -> Next-gen audience (agents/MCP) -> Trust (case studies w/ metrics + rotating quote) -> Volume of love (12 reviews) -> Expansion products (Events, Discover) -> Enterprise (SSO/SOC/SLA) -> Objections (FAQ) -> Close (free, no card, ratings).**

Headline formulas (structure only):
- Hero: "Where [image] people [chip] find time to meet": sentence with **object slots** filled by tiny live UI.
- Problem->solution: "Finding a time took a week of emails. Now it is a link." (past vs present, 2 sentences, one period each).
- Product: "One [thing], wherever you ask." / "A calendar for every way of meeting." (single noun phrase, 2 lines, balanced).
- Question headlines for new products: "Hosting more than a meeting?" + answer line. "Free slot on your calendar?"
- Social: "The trust of teams that meet at scale." / "See why our users love X."
- Enterprise: "Scheduling the whole company actually adopts."
- Close: "Scheduling for everyone." (2-3 words, 80px).
Lengths: h2 3-8 words; lead 12-30 words (max 3 lines at 640px); card copy <= 1 line (8-12 words); CTA labels 1-3 words. Every section ends with 1-2 CTAs (primary + secondary ghost, `Comecar >` / `Explorar >`) except bento/hub which relies on cards. CTA cadence: hero, AI, integrations, agents, story, events, discover, enterprise, FAQ, final = 10 CTAs in 14 sections. Proof is specific (e.g. a customer's % time saved and hours/week, ARR range) and sits **next to** the thing it proves (under steps, inside case-study rows, as stat chips over photo).

---

## 10. Ten micro-details that make it feel premium

1. **Dithered sepia film photography** (Bayer 4x4, ink/paper ramp) makes stock-feel photos a coherent brand texture; hover "develops" them pixel-cell by pixel-cell.
2. **Type-scaled chips in the h1**: all sizes in em of the headline so the UI chips are always exactly proportional, aligned at `-0.12em`, radius `.2em`.
3. **Sliding hover pill** in the nav (one element, 220ms quint-out) instead of per-item backgrounds.
4. **Mega menu morphs** its width/height between tabs and uses a 22px hover bridge; open at scale .98, close in 100ms.
5. **Ring progress traced on the border** of the active accordion row, pausing on hover/focus; duration proportional to copy length.
6. **Faux OS adapts to visitor** (`data-os` mac/windows: traffic lights vs mica, menubar vs taskbar) with real blur/saturate glass.
7. **Hairline-everything**: `inset 0 0 0 1px #ffffff0d`, top bevel highlight on buttons, `::after` frame ring above photos; no coloured borders.
8. **Letter-spacing -0.01em on every display size** and `text-wrap: balance/pretty`; lead color `#9c9c9c` vs ink `#f2f2f2` (only luminance hierarchy).
9. **Scene swaps include blur(2px) + scale .985** (out 200ms ease-in, in 260ms ease-out with 100ms delay), so crossfades feel like focus pulls, not dissolves.
10. **Footer wordmark filled with photo and cropped 7.5%** beneath a rounded "page lid"; page curves over the footer with `rounded-b-[40px]`.
Bonus: 60ms stagger via `--i`; fake cursor + press (scale .86-.95) in demos; "thinking" shimmer text; blinking caret; state-synced inbox row reordering; tabular numerals; `prefers-reduced-motion` end-states.

---

## Techniques worth stealing (ranked by impact)

### 1. Real-DOM product window over dithered photo plate (highest impact)
Plate: `bg #181818; radius 16; box-shadow: inset 0 0 0 1px #fff1;` Photo canvas `opacity .42; brightness(.88)` behind; window `width:72%; border-radius:12px; background: rgb(28 28 28 / .86); backdrop-filter: blur(40px) saturate(1.8); box-shadow: inset 0 .5px 0 #ffffff29, 0 0 0 1px #000000b3, 0 28px 72px -8px #000000b3`. Put scenes in one grid cell (`grid-area:1/1`) and swap with `opacity/scale(.985)/blur(2px)`; drive with a single `useEffect` interval (5s) + `IntersectionObserver` to pause off-screen.

### 2. Dither "Print" photo component
```ts
const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
function dither(data:Uint8ClampedArray,w:number,{levels,contrast,ink,paper}){
  const L=Math.max(1,levels-1);
  for(let i=0;i<data.length;i+=4){const p=i/4,x=p%w,y=(p/w)|0,t=B[(y%4)*4+x%4];
    for(let c=0;c<3;c++){const v=Math.min(1,Math.max(0,(data[i+c]/255-.5)*contrast+.5));
      const q=Math.min(L,Math.floor(v*L+t))/L; data[i+c]=ink[c]+(paper[c]-ink[c])*q;}}}
// draw: tmp canvas = ceil(w/cell) x ceil(h/cell); putImageData; then ctx.imageSmoothingEnabled=false; drawImage(tmp,0,0,W,H)
```
CSS: `canvas{image-rendering:pixelated}`. Params: levels 12 (2x6), contrast 1.05, cell 1-3, ink near-black warm, paper `#e3dccd`. Add hover develop: pre-render frames for cell [4,2,1] and step every 70ms +-30%, then crossfade to `<img>` over 200ms. Use `IntersectionObserver rootMargin:'100% 0'`, `ResizeObserver`, honor reduced motion.

### 3. Inline-chip headline
```css
h1{font-size:clamp(42px,6vw,80px);line-height:1.08;letter-spacing:-.01em;text-wrap:balance}
.chip{display:inline-block;position:relative;overflow:hidden;vertical-align:-.12em;height:.86em;border-radius:.2em;
  background:#242424;box-shadow:inset 0 0 0 1px #282828}
.chip.photo{width:1.5em} .chip.ui{font-size:.19em;padding:.125em 0} /* inner text auto-scales */
```
Inside: stacked children `grid-area:1/1` swapped by opacity (200ms). Keep first paint static for LCP; loops start after load. Mobile: chip height .98em, `vertical-align:-.16em`.

### 4. Progress-ring accordion (autoplay steps)
```html
<li class="row"><button>...</button>
<svg class="ring" aria-hidden><path d="M{w/2} 2H{w-22}A20 20 0 0 1 {w-2} 22V{h-22}A20 20 0 0 1 {w-22} {h-2}H{w/2}" pathLength="1" stroke-dasharray="1 2" stroke-width="4" stroke-linecap="round" fill="none"/></svg>
```
```css
.ring path{animation:ring var(--dur) cubic-bezier(.37,0,.63,1) forwards;stroke:#ffffff26}
.row:hover .ring path{animation-play-state:paused}
@keyframes ring{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.panel{height:var(--h);transition:height .45s cubic-bezier(.19,1,.22,1);overflow:hidden}
```
Mirror one path for the left half (clipPath rects) so the stroke closes at the midline. `--dur = 3500 + chars*40` ms. `animationend` -> next step; pause when hover/focus-visible/offscreen.

### 5. Reveal system (cheap, consistent)
```css
.rv{opacity:0;transform:translateY(24px);transition:opacity .6s var(--e),transform .6s var(--e);transition-delay:calc(var(--i,0)*60ms);--e:cubic-bezier(.19,1,.22,1)}
[data-in] .rv,.rv[data-in]{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.rv{opacity:1;transform:none;transition:none}}
```
One `IntersectionObserver` (`threshold:.15`, `rootMargin:'0px 0px -10% 0px'`) sets `data-in` on the section once; set `--i` 0..n on badge, h2, lead, CTAs, visual.

### 6. Surface ladder + hairlines (dark UI depth without shadows)
Tokens: `#0f0f0f page, #181818 plate, #1c1c1c surface, #212121 raised, #242424 field, #282828 line`; each raised layer gets `box-shadow: inset 0 1px 0 #ffffff0f, 0 0 0 1px #ffffff12`. Concentric radii `28 > 22 > 18 > 10` with 8px insets. Text tiers `#f2f2f2 / #d4d5d8 / #9c9c9c`.

### 7. Floating glass nav with sliding hover pill
`position:sticky;top:8px;height:64px;border-radius:18px;background:rgb(23 23 23/.72);backdrop-filter:blur(12px);box-shadow:inset 0 0 0 1px #ffffff0f`. Pill: absolutely positioned span, on `pointerenter` set `transform:translate(x,y); width; height` from `getBoundingClientRect` relative to list, `transition:transform .22s,width .22s cubic-bezier(.22,1,.36,1)`, opacity .15s; hide on list leave. Mega menu: single popup, `scale(.98)->1`, 200ms same curve, width/height transition, 22px hover bridge.

### 8. Bento with live mini-demos
`display:grid;grid-template-columns:repeat(3,1fr);gap:16px`; card `padding:8px 8px 22px;border-radius:22px;background:#1c1c1c`; demo `height:248px;border-radius:18px;background:#181818`; text `padding-inline:12px`; h3 17px/700, p 14px #d4d5d8. Alternate 2-span cards (2+1,1+2). Each demo is a CSS keyframe loop (<=3 properties) started when card gets `data-in`.

### 9. Time-driven tabs with scripted scenes
Segmented control: wrapper `padding:4px;border-radius:14px;background:#ffffff0d`; active tab `background:#1c1c1c` (swap 100ms). Advance every scene's own length (~6-7s), clear on user click, resume after leaving. Quote carousel: stack in one grid cell, `opacity` only, 500ms, 7s hold.

### 10. Photo-filled wordmark footer
```css
.wordmark{aspect-ratio:101/22;margin-bottom:-7.5%;-webkit-mask:url(logo.svg) center/contain no-repeat;mask:url(logo.svg) center/contain no-repeat}
footer{background:#161616} .lid{height:48px;border-radius:0 0 40px 40px;background:var(--page)}
```
Put the dither canvas inside the masked box; container `overflow:hidden` to crop the bottom.

### 11. Sticky left column FAQ
Grid `1fr 1.3fr`, left `position:sticky;top:112px`, accordion rows `border-radius:22px;background:#242424` hover `#282828` 150ms, panel height 450ms expo-out, final row "ask anything" with sparkle.

### 12. Type recipe
Single variable display font, weights 700 headings / 500 lead / 400 body, `letter-spacing:-.01em` on all display, `text-wrap:balance` on headings, `pretty` on leads, 56/44/34 step at 1200/810, h2 lines forced with block spans, hero 80/60/42, lh 1.05-1.08 for display, 1.35-1.4 for lead.
