# Forensic design study: 0.security (home)

Reference only. We build our OWN design inspired by technique, not brand/copy/assets.
Method: live DOM + computed styles + readable (unminified-enough) site JS/CSS, desktop 1440x900 and mobile 375. Captured 2026-12-04.
Limits: mid-run the browser pane stopped compositing, so some visual checks (enterprise tower, FAQ, footer) are from code/DOM, not screenshots. Pointer reactions are read from source, not observed live.

Stack: Astro (islands + ClientRouter view transitions) + one React island (hero, testimonials) + Tailwind-ish utility classes + shadcn-style `[data-slot=button]`. Motion library ("motion"/framer-motion) bundled but used only for the findings-dialog morph and testimonial layout. No GSAP, no Lenis, no three.js, no WebGL on the page, no Lottie/Rive. `html{scroll-behavior:smooth}` native. Analytics: PostHog, Cloudflare.

---

## 1. Inventory (1440 wide, doc height 8751px, scrollbar ~14px so content box is 1426)

| # | Section (class) | Top y | Height | Padding T/B | Layout | Content |
|---|---|---|---|---|---|---|
| 0 | `header.landing-header` fixed | 0 | 74 | 0 | grid `1fr auto auto`, gap 24 | wordmark SVG h24, links, star chip, white CTA |
| 1 | `section.hero-content` | 122 | 372 | 112/0 | grid 3 cols `470 / 353 / 392` (1.2fr / .9fr min260 / 1fr), col-gap 42.75 (clamp 16,3vw,48), align center | left: YC "Backed by" chip, 68px title, 2 buttons. Center: logo mark 214px + 705px sonar canvas. Right: 16px description (this is the real `h1`, the visual title is a `p`) |
| 2 | `.oh-testimonials` | 664 | 481 | 71/0 | single col, 1300 | trust label "Trusted by engineers at" + logo tabs (6 across, last auto) acting as tab selectors; quote 22px/30.8 w500; avatar + name 16/600 + role 13/500. Entire block `blurFadeUp` |
| 3 | `.home-proof` | 1145 | 1185 | 157/86 | stack | h2 2 lines (48px) -> 3-up stats `dl` (433 each, pad 40/48, 1px dividers) -> "shipped fixes" logo strip (15 cols, gap 24, logos max 56x30, mono-white filter for dark logos) -> findings preview card (960 wide, 3 rows 48px min) + "Show all findings" |
| 4 | `.home-product` | 2329 | 1149 | 86/86 | stack | 3 `product-points` (433 each, pad 8/32, h3 22 + p 15/23) then `figure.hero-product` 1300x813 = real `<video>` 16:10 in a window frame |
| 5 | `.open-core-workflows` | 3479 | 1223 | 86/86 | header (960) + 3x2 grid, col 417, gap 24 | 6 `workflow-tile` cards: 256px art area (live scripted mini-app) + 24px body (mono index `01`, h3 22, p 16) |
| 6 | `.home-where` | 4701 | 753 | 86/86 | header + 3 cards (417x480, gap 24) | "Sovereign by design" local / cloud / air-gap cards (middle one `--featured`: inset 1px ring) |
| 7 | `.home-enterprise` | 5454 | 775 | 86/86 | grid 2 cols `619 / 681` | copy (h2 48/54, lead, ghost button) left, dithered isometric office-tower canvas 681x640 right |
| 8 | `.home-faq` | 6229 | 972 | 86/86 | header 960 + card 960 | 10 `<details>` rows (68px each), card pad 4/32 |
| 9 | `.home-mission` (closing CTA) | 7201 | 1118 | 86/86 | centered column | dithered glow field behind, logo moment 1300x428, h2, lead 20px/30 (max 640), 2 buttons, `curl` install pill 783x40 |
| 10 | `footer.site-footer` | 8318 | 433 | 0 | 1 lede + 4 link cols (Product/Company/Legal/Origin, 197 wide) | bg `#09090a`, giant wordmark SVG, links 13px |

Rhythm: sections are NOT visually separated by borders or colour change. Same `#09090a` bg throughout; separation = 86px + 86px padding (so ~171px between content blocks) plus the cards' hairlines. Heads (`home-section-head`) are center-aligned 960 max, lead 640 max.

Section heights/paddings come from tokens: `--home-section-space: clamp(64px,6vw,96px)` (86 at 1440 since 6vw=86.4), `--home-block-space: clamp(72px,8.5vw,120px)` (=120 at 1440, used between stat/logo/findings blocks), `--home-chapter-space: clamp(96px,11vw,160px)` (=158), `--home-head-gap: clamp(32px,4vw,48px)` (=48 heading->content), `--home-pair-space: clamp(40px,5vw,72px)`.

## 2. Spacing system

- Rail: `--site-rail-width:1300px`; `--site-rail: min(1300px, 100% - 2*inset)`; `--site-rail-inset: clamp(20px,4vw,64px)` -> 57.6px at 1440 (content actually 1300 wide since (1426-1300)/2=63), **20px at 375**.
- Nav header uses the same rail (left/right = (100%-rail)/2).
- Section vertical: 86 desktop / **64 mobile** (clamp floor). Hero top pad `clamp(112px,12vh,140px)` -> 112. Home-proof top pad 157 (=86 + header clearance) desktop, 96 mobile.
- Head -> content: 48 desktop. Hero: title -> buttons `margin-top:40px`; button gap 12; mobile margin-top 28.
- Card grid gap: 24 (desktop) / 16 (<=1000). Stats: pad 40/48. Product points: pad 8/32. Tile body: pad 24/24/0, row gap 8. FAQ: card pad 4/32, summary pad 20/0.
- Footer link col width 197, col gap ~24.
- Base unit: 4px (8px for rhythm: 8,12,16,24,40,48,64,86). Section values are fluid clamp()s on vw, not a fixed scale.

## 3. Typography

Fonts (self-hosted woff2): **Geist Variable** (all UI, headings, body; `--font-sans`; weights 100-900), **Satoshi Variable** (buttons only, 14/500), **Commit Mono** 400/700 (tile index labels `01`, 12px), Switzer + Nippo declared but unused on home. Code in mini-apps falls back to `ui-monospace`.

| Role | Family | Desktop | Mobile 375 | Weight | LH | Tracking | Colour |
|---|---|---|---|---|---|---|---|
| Hero title (p#hero-title) | Geist | 68px (= clamp(44,4.2vw,64)+overrides; computed 68) | 41.25 (11vw) | 600 | 1.0 (68px) / CSS says 1.06 | -3.4px (-0.05em; CSS -.045em) | #f5f4f2 |
| Hero description (h1) | Geist | 16 | 14 | 400 | 27.2 (1.7) | -0.08px | #a7a8ad |
| H2 section | Geist | 48 (clamp(32px,3.4vw,48px)) | 32 | 500 | 53.76 (1.12) | -1.92px (-0.04em) | #f5f4f2 |
| H3 card | Geist | 22 (clamp(22,2vw,28) var `--card-title`) | 20 | 500 | 27.5 (1.25) | -0.33px (-0.015em) | #f5f4f2 / oklch(.96 .002 286) |
| Testimonial quote | Geist | 22 | 20 (lh 1.5) | 500 | 30.8 (1.4) | -0.33px | #e4e5e8 |
| Body card | Geist | 16 (`--card-body`, lh 1.55) | 15 | 400/500 | 24.8 | 0 | #e4e5e8 |
| Section lead | Geist | 20 (`--home-body-size`) / workflow-intro 18 | 18 | 400 | 30 (1.5) | 0 | #a7a8ad (mission), #e4e5e8 |
| Stat number (dt) | Geist | 56 max (clamp(40,4vw,56) -> 50 at the 1440 inner) | 37.5 | 500 | 1.05 | -0.04em (-2px) | #f5f4f2, `white-space:nowrap` |
| Stat caption (dd) | Geist | 16/15 | 15 | 400 | 1.55 | 0 | #e4e5e8, max 30ch |
| Eyebrow/meta | Geist | 12-13 | 12 | 400/500 | 1.4-1.5 | 0 | #a7a8ad |
| Index label `01` | Commit Mono | 12 | 12 | 400 | 16 | 0 | oklch(.567 .002 286) (~52% white-ish) |
| Nav links | Geist | 16 (white) | 14 | 400 | 24 | 0 | #fff |
| Buttons | Satoshi | 14 | 14 | 500 | 20 | 0 | #0a0a0a on white / #eeece7 on dark |
| Star chip | Geist | 14 | 14 | 500 | 14 | 0 | #f5f4f2, tabular-nums |
| FAQ summary | Geist | 18 | | 500 | 24.3 | 0 | #f5f4f2 |
| Footer link / title | Geist | 13 / 13 (500) | | 400 | 20 | 0 | #a7a8ad / #f5f4f2 |

Text colour tiers (dark): strong `#f5f4f2` (headings), body `#e4e5e8`, muted `#a7a8ad`, `--text-2` ~68% mix, `--text-3` ~52% mix (oklch mix of 96% L toward 14% L). Headings tight negative tracking (-0.04em) and 500 weight (not bold) = signature. `text-wrap: balance` on hero title, `pretty` on quotes.

## 4. Colour + surfaces

- Page bg `#09090a` (everything: body, sections, footer). Foreground `#fff`/`#f5f4f2` (warm off-white).
- Surfaces (oklch, neutral with hue 286 = faint cool violet): panel `oklch(18.26% .002 286.2)` (~#171718) = cards, FAQ, app window; card/art-area `oklch(21.82%)`; popover `oklch(25%)`; hover wash `#ffffff0a`; video bg `#0c0c0d`.
- Borders (all white alpha, 1px): `--border-1` 8%, `--border-2` 12% (cards default), `--border-3` 16% (hover), `--border-strong` `#ffffff40` (featured). Controls: border `#454541`, surface `#1b1c1c`, hover `#282828`.
- Radii: card 12px (`--radius-panel`), controls/inner windows 8px, buttons 10px, panels-large 24px (subpages), nav pill 12px.
- Shadows: almost none. Only: product window `0 48px 120px -48px #000, 0 24px 48px -32px #000c`; mini-app window `inset 0 1px 0 border-1, 0 12px 32px -16px #000c`; nav scrolled `0 12px 32px rgba(0,0,0,.35)`; logo `drop-shadow(0 0.07*size 0.07*size #000b) drop-shadow(0 0 .14*size #ffffff22)`.
- Accent: orange `#fd802e` (focus ring, tiny logo slash in the mini-app bars, blips in sonar `228,102,63`); `#cbfd3c` signal lime defined; star `#facc15`; success green in diffs. Otherwise strictly monochrome.
- Gradients: no gradient backgrounds. Only masks (radial) on dither canvases, and a 3-stop vertical linear gradient `#f7f7f8 -> #e6e6e9 (55%) -> #b8b9bf` in the logo fill.
- Textures: Bayer-dither canvases (section 5) at 12% opacity, `mix-blend-mode:screen` inside every tile art and the closing CTA (`--dither-opacity .07`).
- Glass: only the nav (blur 16px saturate 1.2, bg rgb(9 9 10 / .78), border white/.11), driven by `--hp`.

## 5. Hero visual (exact)

Not WebGL, not video, not three.js. It is:

1. **Logo** = inline SVG (viewBox 20x20), two paths (slash + chamfered octagon ring, evenodd) with the vertical gradient above, `overflow:visible`, double drop-shadow (dark offset + soft white halo). Size `--hm: clamp(148px,15vw,220px)` (214px at 1440), 140px mobile.
2. **Sonar radar** = `<canvas class=hero-mark__sonar>` 2D, absolutely centred, `width: min(3.3*--hm, 110vw)` (705px css), `image-rendering:pixelated`, `opacity .8`, `mask-image: radial-gradient(closest-side,#000 0,#000 50%,transparent 100%)`. Canvas is tiny: css px / `scale:3` = 236x236 backing px, so every dot is a 3px "pixel". Per frame (`fps:15`, throttled; pauses off-screen via IntersectionObserver, when tab hidden, on `prefers-reduced-motion` or `saveData`):
   - Precomputed per-pixel `angle` (atan2) and `radius` arrays.
   - A rotating sweep: head angle = `(t / period(18s) % 1) * 2PI`. Trail intensity lookup table (2048 entries) `max(0, 1 - a/tail)^1.9`, tail = 2.5 rad. Brightness = radial falloff * `glow .42`.
   - Static overlay "scope": 6 concentric dotted rings (`ringAlpha .3`), cross ticks every 8px at 0.8, 72 outer tick marks (long every 30deg).
   - Per-pixel threshold with an **8x8 Bayer matrix** (built recursively from [[0,2],[3,1]]) -> binary alpha. Colour = ink `rgb(154,156,163)` at alpha 0.3/0.62/0.95 packed straight into a Uint32Array over the ImageData (no per-pixel branches in draw API). Sweep head is a 1-px bright line (ink .95), dotted every other px.
   - 11 "blips": hashed pseudo-random (angle, radius), each lives 9 s, ramps in 0.25s then `(1-v)^1.4` decay, orange accent `[228,102,63]` three tiers, with expanding ring (radius 5 + v*14) — the small orange dot you see by the logo.
   - Start time offset `t0: 6` so the sweep is already mid-sweep at load.
3. Intro: logo `heroMarkIn` 1.1s `cubic-bezier(.16,1,.3,1)` delay .2s (opacity 0 + scale .94 -> 1); sonar `heroRadarIn` 1.6s ease-out delay .1s (opacity 0 -> .8).
4. Interaction: **none on the hero mark** (no pointer/scroll handlers). The only parallax is on the closing-CTA logo (below).

**Closing-CTA logo moment (same logo, "materialise")** — `[data-logo-moment]`, section 9. 2D canvas `lm-canvas` (130% of mark, inset -15%, pixel size 3px). When 40% visible (once per session; `sessionStorage lm-seen:/`), plays 1.6s (`f=1600`): `o = smoothstep(t/1.6)`. Per pixel alpha = `logoMask * (.12 + .88*o)` + **value-noise field** (scrolls `i*.09 + t*.7`) * `(1-o)` within a radial window + random grain `(rand-.5)*.5*(1-o)`, thresholded against a 4x4 Bayer matrix. Also horizontal "glitch" row-shifts: per 5-row band, `hash(band, floor(t*9)) > .62` shifts that band by up to `s*.22*(1-o)^2` px. Result: logo resolves from dithered noise with scanline tearing. Then crossfades (opacity .55s) to the crisp SVG. A second sonar (`lm-sonar`, 3.2x mark, masked by radial + vertical linear so it fades below the mark) and `lm-floor` shadow ellipse. Pointer parallax: on `pointermove` over the section (mouse only, rAF throttled) sets `--lx/--ly` = clamp(-1..1) * (10px, 8px) on the mark; resets to 0 on leave. SVG initial state before play: `opacity 0; scale .985`; `transition: opacity .55s, scale .9s cubic-bezier(.2,.7,.2,1)`.

## 6. Motion system

**Entrance (page load only; everything below the hero is not scroll-revealed):**
- `.hero-backing` (YC chip): `heroIn` .8s `--ease-out-quint cubic-bezier(.23,1,.32,1)` delay .05s, from opacity 0 + translateY(14px).
- Title: **masked line reveal**. `.hero-line{display:inline-block; overflow:hidden; padding-bottom:.1em; margin-bottom:-.1em}` wraps `.hero-line__text` starting at `translateY(108%)`; `heroLine` .95s `cubic-bezier(.16,1,.3,1)`; line 1 delay .12s, line 2 delay .26s (stagger 140ms).
- `.hero-actions` and `.hero-description`: heroIn .8s quint (same 14px rise).
- Product window: `heroProduct` 1.1s `cubic-bezier(.16,1,.3,1)` delay .9s; from `opacity 0; translateY(40px) scale(.985)`.
- Testimonial block: `blurFadeUp` 1s ease-out: `opacity 0, blur(20px), translateY(40px)` -> clear. (Only one with blur.)
- All entrance animations disabled under `prefers-reduced-motion` (`animation:none; opacity:1`).
- Nothing else uses IntersectionObserver reveals. Below-fold motion is "alive content", not transitions.

**Scroll-linked:**
- Nav `--hp = smoothstep(clamp(scrollY/96))`, set via rAF on scroll (see section 8).
- Enterprise tower: `--rise = round((1-r)^2 * 80)px` translateY, with `r = clamp((vh - top)/(vh*.75))` -> tower rises 80px into place as it enters.
- Mission dither field & tile dithers: `data-interactive` shapes shift time by `(1 - elementCenter/vh)*.35` (scroll phase).
- No pinned/sticky sections (only the fixed header), no horizontal scroll, no marquee (logo strips are static grids), no counters (stats are static text), no typing effects.

**Dither fields (`[data-dither-field]`, 10 on page):** 2D canvases at `cell = max(3px, sqrt(area/90000))`, ImageData pre-filled ink `rgb(212,212,216)`, only alpha rewritten each frame = `shape(x,y) > Bayer4x4[(y&3)*4+(x&3)]`. Container: `position:absolute; inset:0; z-index:-1; opacity: var(--dither-opacity,.12); mix-blend-mode:screen; image-rendering:pixelated`. **12 fps**, delta clamp .25s, runs only while visible (IO `rootMargin 64px`), tab visible, not reduced-motion. Shapes: glow, bands, stairs, ramp, rings, grid, grain, radar, topo, rain, diffusion, waveform, warp, sphere (formulas are noise/sine functions of (x,y,t,seed)). Each tile gets a different shape (bands, stairs, grid, waveform, radar@.8 speed, diffusion, topo, bands reversed, waveform). `data-dither-host` hover: time speeds to 1.8x (eased `*.25`/frame) and pointer offsets the field (`px,py` lerp .2).
- Mission section field: `glow` shape, `edge=bottom`, opacity .07, mask = `radial-gradient(52% 78% at 50% 100%, #000 0 18%, transparent 74%)` intersected with `linear-gradient(transparent 0, #000 34% 62%, transparent 100%)`; inset `-86px 0`.

**Product UI animation:**
- Big window = **real MP4** `/hero/product.mp4` (1.13 MB, 1280x800 H.264, muted loop playsinline), poster `/hero/product-poster.jpg`, `preload=metadata`. React effect sets `src` lazily only when within 200px of viewport (IO rootMargin `200px 0`), plays when visible, pauses when tab hidden / reduced-motion / saveData. Records the actual app: findings list, patch, verify.
- Tile "mini-apps" (`.workflow-tile__art .core-window`) = **live DOM scenes driven by a tiny timeline engine**: container `data-len=9200` (ms loop); children carry `data-at="<ms>"` (toggle class `.on` when t >= at) and `data-seq="0|scanning;1200|1 finding;..."` (text/CSS-var changes at times). A single rAF accumulates time (delta clamped 100ms), runs only when >=40% visible and tab visible; at `len-700` adds `.out` (opacity .45s fade of scenes), at `len` resets with `.reset` class (transitions off). CSS states like `.at.on{opacity:1; transform:none}`, `.type.on{clip-path:inset(0)}` (typing via clip), `.beam.on{transform:translateY(calc(var(--row)*4)); transition: transform 2.6s linear}` (scan beam), `.chk.on path{stroke-dashoffset:0}` (check draw), `.edge/.node` stroke-dash flow. Reduced-motion: scenes not initialised (static end state). Cheap, crisp, no video.
- Findings preview card -> full list: **shared-element morph** via native `<dialog>`. Click: record preview rect, `showModal()`, animate the dialog from preview rect to its final rect (`left/top/width/height`, `motion.animate`, **.48s `cubic-bezier(.22,1,.36,1)`**), clone of preview rows crossfades out (.22s, delay .1), dialog header+scroll crossfade in (.26s, delay .16). Close: .4s morph back, clone in .2s delay .12, content out .16s. Backdrop `proof-backdrop-in/out`. `#findings-list` hash deep-link opens without animation. Reduced-motion: instant.
- Testimonial: logos act as tab buttons (`opacity .72` inactive / 1 active, 1px bottom border `#ffffff1a` -> `#f5f4f2` active, `transition opacity .2s, border-color .2s`); quote swaps with motion layout (.45s `[.4,0,.1,1]`).

**Hover/transition inventory (all deliberately tiny):**
- Buttons: `transition: color/background/border/opacity .12s cubic-bezier(.4,0,.2,1)`; primary white->`opacity .9` hover; secondary `#1b1c1c -> #282828`. Focus ring 2px `#eeece7` offset 2 (3px ring orange/50 on tw buttons). No transforms, no shadows.
- Nav links: `transition: transform .24s`, hover `scale(1.04)` + underline (1px, offset 5px). Star chip: `color .2s`, hover underline.
- Cards: `[data-glow]` `border-color .2s` -> `--border-3` (12% -> 16%) only on `(hover:hover)`.
- Tile hover: inner window `translateY(-2px)` + border -> 16%, `.2s ease`.
- FAQ rows: chevron `rotate` .2s ease-out; chevron bg `.1s linear`. Rows hover `background #ffffff0a`, `.1s linear`.
- YC chip: `filter brightness 1.2 .18s`.
- Durations: 100/120/180/200/240 ms for UI; 450-950 ms for entrances; 1100 ms hero product. Easings: quint-out `(.23,1,.32,1)`, expo-ish `(.16,1,.3,1)`, `(.22,1,.36,1)`, tailwind `(.4,0,.2,1)`.
- Pause discipline: **every** rAF loop checks IO visibility + `document.hidden` + `prefers-reduced-motion` + `navigator.connection.saveData`.

`document.getAnimations()` at load (6): heroIn x3 (800ms), heroLine (950ms), blurFadeUp (1000ms), heroProduct (1100ms) — all CSS animations, `forwards`, linear timing (easing set in keyframes per-animation shorthand).

## 7. Product UI presentation

- Frame: `.hero-window` `overflow:hidden; border:1px solid white/.12; radius 12 (8 on mobile); bg panel; shadow 0 48px 120px -48px #000, 0 24px 48px -32px #000c`. **No fake chrome** (no traffic lights, no title bar): the video itself is the real app window incl. its sidebar.
- Width = full rail 1300, aspect 16:10 (1300x813 at 1440), `margin-top: clamp(40px,5vw,64px)` below the product-points row.
- No edge mask/fade, no perspective tilt, no scale on scroll. Presence comes from the reveal (rise 40px + scale .985, 1.1s) and the deep ambient shadow only.
- Tile windows: 36px title bar (13px, logo glyph 14px + "0security" 500, right-aligned context label muted), 1px divider, body = monospace 12px with 28px row grid (`--row`), inside a 256px art well (`surface-card`, bottom hairline) with a 12% dither behind. Window 208px tall, 8px radius, hairline + inset top highlight.
- Findings preview: real table-like rows (severity icon, ID in mono-ish, title, tag chip right-aligned, 48px rows, hairline separators, hover wash). Opens into dialog.

## 8. Nav + CTAs

- `header.landing-header` `position:fixed; inset:0 0 auto; left/right:(100%-1300)/2; isolation:isolate; z-index:60`. At top: fully transparent (bg 0, border transparent, no blur), nav height 72 (min-height 72, padding 12/0), padding-inline 0.
- On scroll (`--hp` smoothstep over 96px, no CSS transition — it's scrubbed): `transform: translateY(12px*hp)`, inner padding-inline `24px*hp` left / `16px*hp` right, `::before` pseudo = `background rgb(9 9 10 / .78*hp)`, `border 1px rgb(255 255 255 / .11*hp)`, `backdrop-filter blur(16px*hp) saturate(1.2)`, `box-shadow 0 12px*hp 32px*hp rgb(0 0 0/.35*hp)`, radius 12. So it morphs from bare bar into a floating glass pill continuously with scroll. Also toggles `.is-scrolled` at >48px.
- Contents: wordmark SVG 24px high (pixel/mono-style "0SECURITY", slashed zero in orange); links About/Enterprise/Research/Contact 16px white, gap ~24; GitHub star chip (octocat + yellow star + `1,720`, live from `/api/github-stars`, tabular-nums, 14/500, pad 8/6, radius 8); CTA "Book a demo" white pill 40px high, radius 10, pad 0/16, Satoshi 14/500, `#0a0a0a`.
- Hero CTAs: primary white (same as nav CTA) + secondary "Try open source" = dark `#1b1c1c`, 1px `#454541`, GitHub glyph + label + star + count with 1px divider before count; height 40, radius 10, gap 12.
- Closing CTA: same pair + code pill `$ curl -fsSL ... | bash` (783x40, bg `#121212`, 1px white/.12, radius 8) with copy button.
- Mobile: links + CTA hidden (`display:none`), keeps wordmark (clamp(104,32vw,160)) + star chip (label hidden, only star + count) + "Open navigation" icon button -> `dialog.landing-menu` (fixed).

## 9. Mobile (375)

- Doc height 11402 (vs 8751): single column everywhere, no horizontal overflow.
- Gutters 20px; section pad 64/64 (hero 112 top); h2 32/35.84/-1.28; h3 20; stat 37.5px; body 15; card pad same.
- Hero: grid collapses to 1 col, row-gap 8, order = backing, title (41.25px, 83 high), buttons stacked full width max 360 (margin-top 28), logo 140px (margin-block 56) with sonar 413px bleeding to the edges (-19px, `max 110vw`), then description 14px. Dither/sonar `scale` goes 2 below 560px.
- Testimonial tabs become 3 columns (101px, gap 12/16) -> 2 cols at narrower; stat strip 5 cols x 48 gap 32/24.
- Tile art well 240px (from 256), grids gap 16, product/stats/points 1 col with 40px bottom pad per stat.
- Enterprise: copy above, tower canvas below (cell 2px <560px, more detail).
- Nav as above; hero actions animations unchanged.

## 10. The 10 details that make it feel premium

1. **Hairline-only structure**: every card/divider is `1px white@12%` (16% hover, 8% inner rows). No fills competing, no shadows — depth by luminance steps `#09090a -> 18% -> 22% -> 25%`.
2. **Dithered everything**: one Bayer-threshold technique (3px cells, ink `212,212,216`, 12fps, `mix-blend: screen`, 7-12% opacity) reused as hero radar, card backdrops, CTA glow, 3D tower, logo materialise. A single texture language = brand.
3. **Negative-tracked 500-weight headings** (-0.04em, lh 1.12) and warm off-white `#f5f4f2` instead of pure white; pure white reserved for the CTA button.
4. **Masked line-reveal hero title** (translateY 108% inside overflow-hidden line, 140ms stagger) with expo-out `(.16,1,.3,1)`.
5. **Scroll-scrubbed nav** (no breakpoints/classes): one smoothstep var morphs transparent bar into blurred pill (padding, blur 0-16px, border, shadow, 12px drop).
6. **Radial masks on canvases** (`closest-side` 0-50% solid, to transparent) so the dot field has no edges; sweeping radar with 2.5rad fading tail and orange blips as the single accent.
7. **Product shown as real motion** (lazy 1.1MB mp4) in a chrome-less 12px frame with a deep, offset ambient shadow (`0 48px 120px -48px`).
8. **Live DOM mini-apps in tiles** on a 9.2s scripted loop with fade-out/reset, paused off-screen, plus a 2px lift on hover.
9. **Shared-element dialog morph** (.48s quint) from a list preview to a full modal, with crossfaded clones — feels native.
10. **Restraint + performance discipline**: no scroll-jacking, no reveal spam (one blur-fade, one rise), tiny canvases scaled up with `image-rendering:pixelated`, every loop gated by visibility/reduced-motion/saveData; orange `#fd802e` used on <1% of pixels.

---

## Techniques worth stealing (ranked by impact)

### 1. Dithered canvas texture system (Bayer threshold) — highest impact
Tiny canvas, scaled up with `image-rendering: pixelated`. One ImageData pre-filled with ink RGB, rewrite only alpha per frame.
```ts
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
function draw(c,w,h,t,shape){ // shape(x,y,t) -> 0..1.15
  const d=c.img.data;
  for(let y=0;y<h;y++){const o=y*w*4,r=(y&3)*4;
    for(let x=0;x<w;x++) d[o+x*4+3]=shape(x,y,t)>B4[r+(x&3)]?255:0;}
  c.ctx.putImageData(c.img,0,0);
}
```
- Cell 3px: `canvas.width = ceil(cssW/3)`, cap total cells ~90k, CSS `width:100%;height:100%;image-rendering:pixelated`.
- Ink `rgb(212,212,216)`, host `opacity:.12; mix-blend-mode:screen; position:absolute; inset:0; z-index:-1; pointer-events:none`.
- Throttle to 12fps; run only when IntersectionObserver visible, `!document.hidden`, no `prefers-reduced-motion`; draw one static frame when reduced.
- Shape functions: glow = `valueNoise(x*.022+t*.9, y*.03-t*.35) * clamp(vertical^2*1.15)*1.25`; bands = `(.5+.5*sin(y/9*2PI - t*9 + noise))^2`; radar = angle trail; topo = iso-lines of noise `fract(noise*7)`. Mask with radial-gradient so edges vanish.
- For us: use as the dot field behind hero + section edge glows, keep 7-12% opacity so it is texture not decoration.

### 2. Logo + radar-sonar hero (pure 2D canvas + SVG)
- Layout: `grid` 3 cols `1.2fr .9fr 1fr`, center column holds the mark; canvas absolutely centred, `width:min(3.3*mark,110vw)`, `mask-image: radial-gradient(closest-side,#000 0,#000 50%,transparent 100%)`.
- Per frame at 15fps: precomputed `angle[]`/`radius[]` Float32Arrays; `trail = max(0,1-((head-angle) mod 2PI)/2.5)^1.9`; output `trail*glow` + static ring/tick mask, threshold with 8x8 Bayer, write packed Uint32 (`alpha<<24|b<<16|g<<8|r`).
- Add 8-11 hashed blips in a single accent colour that bloom & decay (9s life). Start time offset so first paint is mid-sweep.
- SVG logo: vertical 3-stop silver gradient + `drop-shadow(0 .07s .07s #000b) drop-shadow(0 0 .14s #fff2)`, intro scale .94->1 1.1s expo-out.

### 3. Masked line-reveal headline + staggered 14px rise
```css
.line{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.1em;margin-bottom:-.1em}
.line>span{display:inline-block;transform:translateY(108%);animation:up .95s cubic-bezier(.16,1,.3,1) forwards}
.line:nth-of-type(2)>span{animation-delay:.26s} /* first .12s */
@keyframes up{to{transform:none}}
.rise{opacity:0;transform:translateY(14px);animation:in .8s cubic-bezier(.23,1,.32,1) forwards}
@keyframes in{to{opacity:1;transform:none}}
```
Delays: chip .05s, line1 .12, line2 .26, description/actions ~.3-.4, product .9s (rise 40px + scale .985, 1.1s). Wrap in `@media (prefers-reduced-motion:no-preference)`.

### 4. Scroll-scrubbed glass nav (single CSS variable)
```js
const hp=t=>t*t*(3-2*t);
addEventListener('scroll',()=>raf(()=>nav.style.setProperty('--hp',hp(Math.min(1,scrollY/96)))),{passive:true});
```
```css
.nav{position:fixed;inset:0 auto auto 50%;width:min(1300px,100% - 2*var(--inset));translate:-50% calc(var(--hp)*12px);isolation:isolate}
.nav::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:12px;
  background:rgb(9 9 10/calc(var(--hp)*.78));border:1px solid rgb(255 255 255/calc(var(--hp)*.11));
  backdrop-filter:blur(calc(var(--hp)*16px)) saturate(1.2);box-shadow:0 calc(var(--hp)*12px) calc(var(--hp)*32px) rgb(0 0 0/calc(var(--hp)*.35))}
.nav-inner{padding-inline:calc(var(--hp)*24px) calc(var(--hp)*16px)}
```
No CSS transitions (scrub only).

### 5. Hairline surface system (tokens)
```css
:root{--bg:#09090a;--panel:oklch(18.26% .002 286.2);--card:oklch(21.82% .0019 286.2);
 --line-1:oklch(100% 0 0/.08);--line-2:oklch(100% 0 0/.12);--line-3:oklch(100% 0 0/.16);
 --ink:#f5f4f2;--body:#e4e5e8;--muted:#a7a8ad;--radius:12px;--ctl:8px}
.card{border:1px solid var(--line-2);border-radius:var(--radius);background:var(--panel);transition:border-color .2s}
@media(hover:hover){.card:hover{border-color:var(--line-3)}}
```
Headings: `font-weight:500; letter-spacing:-.04em; line-height:1.12; font-size:clamp(32px,3.4vw,48px)`. Section padding `clamp(64px,6vw,96px)` x2; head gap `clamp(32px,4vw,48px)`; grid gap 24 (16 mobile). No section dividers.

### 6. Product shown as lazy real video in chrome-less window
```css
.window{overflow:hidden;border:1px solid var(--line-2);border-radius:12px;background:var(--panel);
 box-shadow:0 48px 120px -48px #000,0 24px 48px -32px #000c}
.window video{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;background:#0c0c0d}
```
JS: IO `rootMargin:'200px 0'` -> set `src` once, `play()` when visible, `pause()` when hidden/reduced-motion/saveData; `preload=metadata`, poster. Keep mp4 ~1MB, 1280x800, muted loop playsinline. Reveal: `opacity 0; translateY(40px) scale(.985)` -> none, 1.1s `(.16,1,.3,1)`.

### 7. Scripted DOM mini-app scenes with a 40-line timeline engine
Markup: `data-at="1200"` toggles `.on`; `data-seq="0|scanning;1200|1 finding"` swaps text. One rAF accumulator `t+=min(dt,100)`, loop length `data-len`, paused unless IO >=40% visible. CSS does the visuals (`.type.on{clip-path:inset(0)}`, `.chk.on path{stroke-dashoffset:0}`, scan beam `translateY(calc(var(--row)*4)) 2.6s linear`). Fade out scenes at len-700 (.45s), reset with a `.reset *{transition:none}` frame. Gives product storytelling with zero video weight and crisp text. Hover: window `translateY(-2px)` + border 16%.

### 8. Dither "materialise" logo reveal (once per session)
Draw logo path to offscreen canvas for a mask, then per frame `alpha = mask*(.12+.88*e) + (noise(x*.09+t*.7, y*.09-t*.4)-.42)*1.1*(1-e) + grain*(1-e)`, `e=smoothstep(t/1.6)`, threshold with Bayer 4x4, plus per-5-row horizontal tear `shift = (rand-.5)*size*.22*(1-e)^2` when `hash(band,floor(t*9))>.62`. Crossfade to crisp SVG over .55s; gate with IO threshold .4 and `sessionStorage`. Pointer parallax `--lx:±10px --ly:±8px` on the mark.

### 9. Shared-element dialog morph for lists -> detail
Native `<dialog>`: measure preview rect, `showModal()`, set dialog `position:fixed` at preview rect, animate `left/top/width/height` to final over .48s `cubic-bezier(.22,1,.36,1)` (WAAPI or motion), crossfade a cloned preview (out .22s, delay .1) with dialog content (in .26s, delay .16). Close reverses in .4s. Instant under reduced-motion. Overflow hidden on html while open.

### 10. Isometric dithered object as section art (enterprise tower)
Canvas 2D, analytic isometric projection (`x' = ox + (x - z)*cos30*k`, `y' = oy + ((x+z)*.5 - y)*k`), per-pixel inverse-project to find which box face a pixel hits (top/left/right), tone per face, Bayer-dither, hover = hit-test buffer -> label chip + dotted leader line (`repeating-linear-gradient(90deg, muted 0 1px, transparent 1px 4px)`), 12fps, scroll `--rise` translateY `(1-r)^2*80px`. High effort; cheaper stand-in: a static pre-rendered dithered PNG/WebP + same rise + labels.

### 11. Small but cheap wins
- Orange (single accent) used only for ring focus, logo slash, blips; everything else monochrome.
- Logo strip: monochrome-white filtered logos (`filter:brightness(0) invert(1)`) at 56x30 max, 15 columns, gap 24; selective colour exceptions per logo.
- Trust tabs as hairline-underlined buttons: inactive `opacity .72`, active `1` + bottom border `#f5f4f2`.
- Star chip fetched from `/api/github-stars`, `tabular-nums`, yellow star `#facc15`.
- Command pill: `$` prompt + `curl ... | bash` + copy button in `#121212` / `1px white@12%` / radius 8.
- Footer: oversized wordmark SVG (575x49 at the narrow case) under 4 link columns; links 13px `#a7a8ad`.

### Implementation notes for our stack (Next.js)
- Dither canvases = client components with a shared RAF scheduler (one loop, Map of fields), IO + `matchMedia('(prefers-reduced-motion)')` + `saveData` gating, `ResizeObserver` to rebuild ImageData.
- Build the nav var with a single passive scroll listener; no Framer needed.
- Prefer CSS keyframes for entrance (zero JS) and keep to 3 easings: `(.16,1,.3,1)`, `(.23,1,.32,1)`, `(.4,0,.2,1)`; durations 120ms hover, 800-1100ms entrance.
- Use `oklch` neutrals with a faint hue (286) rather than pure grays for the layered panels.
