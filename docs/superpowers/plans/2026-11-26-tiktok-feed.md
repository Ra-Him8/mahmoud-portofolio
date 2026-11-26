# Whole-Site Video Feed Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the portfolio into an app-style full-screen vertical video feed, with the rest of the content in bottom tabs and motion throughout.

**Architecture:** Plain static site, no build. Pure logic (building the feed list, merging posters, parsing deep links) lives in `assets/js/feed-core.js`. It is a UMD-style file usable from the browser as `window.FeedCore` and from Node for tests. `assets/js/app.js` is rewritten as the app shell: the feed engine, tabs and panels. It reuses the existing panel renderers (services, process, faq, about, leadForm, testimonials, packages, beforeAfter) and the SEO code unchanged. The new shell and feed styling lives in `assets/css/feed.css`, loaded after `style.css`. Old component styles are reused as-is.

**Tech Stack:** HTML, CSS (scroll-snap, keyframes), vanilla ES5-style JS (matches the existing code), Node 25 `node --test` for logic tests, ffmpeg for covers.

**Spec:** `docs/superpowers/specs/2026-11-26-tiktok-feed-design.md`

## Global Constraints

- `data.js` shape is unchanged; `admin.html` / `admin.js` are not modified.
- No numbers on like/comment/share — icons only.
- Only the on-screen video plays; only the next one gets `preload="auto"`, every other one `preload="none"` (or `metadata` when it has no poster).
- `prefers-reduced-motion: reduce` → decorative animation off, no autoplay.
- EN + AR (RTL) both work; tab slide direction mirrors in RTL.
- Breakpoint: `< 768px` phone layout, `>= 768px` desktop layout (sidebar + centre 9:16 card; "Up next" rail at `>= 1200px`).
- No new libraries, no build step.

## Review Focus

1. Saved admin copy in localStorage with empty posters → covers still come from `data.js` by `id` (test in Task 1).
2. `showreel.src` equal to a `work[i].src` → that video appears once, first (Task 1).
3. Deep link `#v=<id>` for an unknown id → feed opens at the first video, no crash (Task 1).
4. Category filter that leaves zero videos → "Nothing in this category yet." card, not a blank screen (Task 3).
5. Browser refuses sound autoplay → video still plays muted with the "Tap for sound" badge (Task 3).

---

### Task 1: Feed logic + covers

**Files:**
- Create: `assets/js/feed-core.js`, `tests/feed-core.test.js`
- Create: `assets/img/poster-top-real.jpg`, `poster-second-top-real.jpg`, `poster-before-after-real.jpg`, `poster-real0.jpg`, `poster-real1.jpg`, `poster-real2.jpg`
- Modify: `assets/js/data.js` (the six `poster: ""` lines for r1–r6)

**Interfaces — Produces (`window.FeedCore` / `module.exports`):**
- `buildFeed(data) -> Item[]` — `Item = {id, src, poster, title, category, ratio, duration, tags, kind}` where `kind` is `'video' | 'embed'`. Showreel first (id `'showreel'`, category `'shortform'`, ratio `'9/16'`, title from `showreel.title`) unless `showreel.src` is empty; any `work` item with the same `src` is dropped and its id/title/tags win for the pinned item.
- `mergePosters(saved, base) -> data` — returns `saved` with each `work[i].poster` that is empty filled from the `base.work` item with the same `id`; same for `showreel.poster`. Never mutates inputs.
- `parseHash(hash) -> {tab: string|null, videoId: string|null}` — `#v=r3` → `{tab:'home', videoId:'r3'}`; `#services|#process|#faq|#pricing` → `'services'`; `#contact` → `'hire'`; `#about|#testimonials` → `'me'`; `#work|#showcase` → `'work'`; `#showreel|#top|''` → `'home'`; anything else → `{tab:null, videoId:null}`.
- `indexOfId(items, id) -> number` — `-1`→ caller uses `0`.
- `isEmbedURL(src) -> bool` — same regex as current `app.js`.

- [ ] **Step 1: Write failing tests** in `tests/feed-core.test.js` using `node:test` + `node:assert`:
  `showreel pinned first and deduped` (data with showreel.src = work[0].src → length = work.length, `[0].src` = showreel src); `empty showreel not pinned`; `embed kind` (`https://youtu.be/abc123` → `'embed'`, `videos/web/youtube-longform.mp4` → `'video'`); `mergePosters fills empty from base by id` and `keeps saved non-empty poster`; `mergePosters does not mutate`; `parseHash` for `#v=r3`, `#contact`, `#services`, `#nonsense`, `''`; `indexOfId unknown → -1`.
- [ ] **Step 2:** `node --test tests/` → FAIL (module not found).
- [ ] **Step 3:** Implement `assets/js/feed-core.js` (UMD wrapper: `module.exports` if defined, else `window.FeedCore`).
- [ ] **Step 4:** `node --test tests/` → all pass.
- [ ] **Step 5:** Extract covers: for each of `top_real, second-top-real, before-and-after-real, real0, real1, real2` run `ffmpeg -y -ss 1 -i videos/web/<f>.mp4 -frames:v 1 -vf scale=540:-2 -q:v 4 assets/img/poster-<f with _→->.jpg`; set the matching `poster:` in `data.js` and `showreel.poster` to the top_real cover. Check each jpg is non-black (open one).
- [ ] **Step 6:** Commit `feat: feed logic + cover images for the six new reels`.

### Task 2: App shell — markup, tabs, panels

**Files:**
- Modify: `index.html` (body replaced; `<head>` kept, add `feed.css` link and `feed-core.js` script before `app.js`)
- Create: `assets/css/feed.css`
- Modify: `assets/js/app.js` (rewrite shell; keep helpers, ICONS, I18N, renderers listed above, SEO, preloader)

**Structure (ids the JS relies on):** `#app` > `aside.side` (logo, `nav.tabs` with `button.tab[data-tab=home|work|hire|services|me]`, lang toggle, Hire button) + `main.stage` > `section.panel#panel-home` (`.chips#chips`, `.feed#feed`, `.upnext#upnext`), `#panel-work`, `#panel-hire`, `#panel-services`, `#panel-me`. On phones `nav.tabs` is fixed at the bottom; the centre `hire` tab is the gradient "+" button. Existing `data-render` hosts move into panels: work → `beforeAfter`, `filters[data-target=grid]`, `grid`; hire → cta block + `leadForm` + `socials`; services → `services`, `process`, `packages`, `faq`; me → profile header (`photo`, name, role, availability, location, bio, `stats`), `about`, `clients`, `tools`, `testimonials`. Lightbox and cursor markup removed.

**Interfaces — Produces in `app.js`:** `showTab(name, opts?)` (sets `.is-active` on panel + tab, writes `location.hash` with `history.replaceState`, slide-in direction from tab order, mirrored when `dir=rtl`); `R.grid(el)` (3-column tiles, `data-goto=<id>`, hover-play muted on `(hover:hover)`, poster fallback = `<video preload="metadata" src="…#t=0.5">`).

- [ ] **Step 1:** Rewrite markup + shell JS + `feed.css` layout (phone and desktop) with panels rendered from data; Home panel can be empty for now.
- [ ] **Step 2: Verify in preview** (`preview_start portfolio`): each tab shows its content; `#services`, `#contact`, `#about` open the right tab on load; AR toggle flips layout to RTL and labels translate; no console errors; at 375×812 tabs sit at the bottom, at 1280×800 the sidebar shows.
- [ ] **Step 3:** Commit `feat: app shell with tabs`.

### Task 3: The feed

**Files:** Modify `assets/js/app.js`, `assets/css/feed.css`, I18N strings (EN+AR) for: `feed.tapSound`, `feed.like`, `feed.ask`, `feed.share`, `feed.copied`, `feed.sound`, `feed.forYou`, `feed.upNext`, `feed.askMsg` (`"Hi Mahmoud! I just watched \"{title}\" on your portfolio — I'd like something like it."` / Arabic equivalent).

**Interfaces — Consumes:** `FeedCore.buildFeed`, `mergePosters`, `parseHash`, `indexOfId`. **Produces:** `Feed.goTo(id)` (used by Work grid tiles and up-next), `Feed.filter(categoryId)`.

Behaviour (spec values):
- One `.slide` per item, `scroll-snap-type: y mandatory`, slide height `100dvh` (phone, minus tab bar) / card height `calc(100dvh - 2rem)` at 9:16 (desktop).
- IntersectionObserver threshold 0.6: the visible slide plays, all others pause and rewind; neighbour `+1` gets `preload="auto"`.
- First play muted with pulsing `Tap for sound` badge; first tap anywhere on a slide → `soundOn = true` for every later slide; sound button toggles.
- Single tap = play/pause (240ms delay to tell apart from double-tap); double-tap = heart burst at the tap point + like state on.
- Action rail: avatar (+ → WhatsApp), like, ask (WhatsApp with `feed.askMsg`), share (`navigator.share` with `location.origin+pathname+'#v='+id`, else clipboard + `feed.copied` toast), sound.
- Caption: `@short`, category label, title, `#tags` (spaces removed), duration; progress bar updated on `timeupdate`, seek with pointer drag.
- 16:9 items: `object-fit: contain` video over a blurred `scale(1.3)` copy of the poster.
- Embed items: cover + play button; tap → iframe (`isEmbedURL` URL helpers from the old lightbox) replaces the cover.
- Keys on desktop: ArrowUp/ArrowDown, J/K, Space (play/pause), M (mute).
- Chips filter: rebuilds slides; zero results → a slide with `empty.filter` text.
- `#v=<id>` on load and on `hashchange` → `goTo`.
- Up-next rail (`>= 1200px`): next 4 posters, `data-goto`.

- [ ] **Step 1:** Implement feed render + playback observer + controls.
- [ ] **Step 2: Verify in preview:** first video plays muted with badge; scroll/ArrowDown moves to the next and the previous pauses; network panel shows no request for slides beyond current+1 at load; tap enables sound; double-tap heart; share falls back to copy toast; Reels/Commercials/YouTube chips filter correctly, an emptied list shows the empty card; `#v=w2` opens the YouTube edit with blurred bars; Work tile tap lands on that video; RTL check.
- [ ] **Step 3:** Commit `feat: full-screen swipe video feed`.

### Task 4: Motion pass + cleanup

**Files:** `assets/css/feed.css`, `assets/js/app.js`, `README.md` (short "the site is now a feed" note in both languages and the localStorage covers warning).

Animations (spec list): preloader → first slide zooms from `blur(12px) scale(1.08)`; caption lines rise in staggered 60ms on active slide; action buttons pop in staggered 70ms; avatar ring spins while playing; music notes float from the sound button while playing with sound; heart burst with 6 particles; panels slide in 18px + fade, mirrored in RTL; active tab icon bounce; `[data-reveal]` stagger inside panels re-runs on each tab open; button press `scale(.94)`; Hire button gradient shimmer; desktop background blobs kept. All inside `@media (prefers-reduced-motion: no-preference)` or neutralised in the reduced block.

- [ ] **Step 1:** Implement motion.
- [ ] **Step 2: Verify in preview** at 375×812 and 1280×800, EN and AR: animations visible, no layout shift, no horizontal scroll (`document.documentElement.scrollWidth <= innerWidth`), no console errors; emulate reduced motion check via `matchMedia` override not possible → read CSS to confirm the reduced block covers each new animation.
- [ ] **Step 3:** `node --test tests/` still passes.
- [ ] **Step 4:** Commit `feat: motion everywhere + README note`.
