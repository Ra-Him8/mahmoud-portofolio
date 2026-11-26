# Whole-site video feed — design

Date: 2026-11-26 · Status: draft, awaiting approval

## Why

Mahmoud is a video editor. Right now his 12 videos sit in a grid halfway down a
long text page, and 6 of them have no cover image, so they show as empty dark
boxes on a phone. The person who built the site (his brother) wants the work to
be the whole experience: open the site and you are watching his edits, swiping
from one to the next the way you would on TikTok. There should be motion
everywhere.

Success: a client opens the link on their phone, a reel is already playing
within a second or two, they swipe through a few, and the "Hire me" button is
always one tap away.

## Goals

- The site opens straight into a full-screen vertical video feed. Swipe or
  scroll up and down to move between videos, and arrow keys work on a laptop.
- Every other part of the site (services, about, FAQ, contact form, reviews
  invitation) is still there, reached through a TikTok-style bottom tab bar.
- Animation everywhere: the intro, switching tabs, switching videos, the
  buttons, cards appearing, and a heart burst when you double-tap.
- English and Arabic (right-to-left) both work, as they do today.
- `data.js` and `admin.html` keep working exactly as now. His brother still
  edits everything from the control panel. No new fields are required.
- No build step and no new libraries: plain HTML, CSS and JS, like today.

## Non-goals

- No accounts, real comments, or real like counts. There is no backend.
- No changes to the control panel's layout.
- No re-compression of videos. The `videos/web/` copies stay as they are.

## Anti-goals (would be a failure even if it "works")

- **Invented numbers.** The project already removed fake stats and reviews. The
  feed must not show fake likes, views or comment counts. Buttons show icons
  only, never numbers.
- **Eating the visitor's mobile data.** Only the video on screen plays. Only
  the next one is preloaded. Nothing else downloads until it's needed.
- **Hard to hire.** Contact must never be more than one tap away.
- **A broken laptop view.** On desktop it must not look like a phone stuck in
  an empty black page.
- **Motion that makes people sick.** If the visitor's device asks for reduced
  motion, the decorative animation turns off.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | Feed inside the existing long page (grid, then a full-screen swipe player) | Keeps the page structure, but visitors land on text first |
| **B** | **The whole site is the feed, and other content lives in tabs** | **Most app-like and work-first. Text content is one tap away instead of a scroll away** |

**The user picked B.**

## The design

### Layout: phone (under 768px wide)

```
┌─────────────────────────┐
│ [M] Following | For You  EN/ع │  ← top bar ("For You" = all, others = categories)
│                         │
│                    (◉)+ │  ← avatar (spinning ring); + opens WhatsApp
│      VIDEO PLAYING      │
│      FULL SCREEN        │    ♥   like (just an animation, no number)
│                         │    💬  "Ask about this" → WhatsApp naming this video
│                         │    ↗   share (phone's share sheet, or copy link)
│ @mahmoud · Reel         │    🔊  sound
│ Featured Reel #1        │
│ #Reel #ColourGrade      │
│ ♪ 0:31 ─────────        │  ← progress bar you can drag to seek
├─────────────────────────┤
│ ⌂Home ⊞Work [Hire] ✦Services ☺Me │ ← bottom tab bar
└─────────────────────────┘
```

- The **category chips** across the top (For You / Reels / Commercials /
  YouTube) filter the feed. They come from `categories` in data.js.
- **Sound:** browsers block sound until the visitor taps once. The first video
  plays muted with a pulsing "Tap for sound" badge. After one tap, sound stays
  on for every video that follows.
- **Tap** pauses and plays. **Double-tap** gives a heart burst. **Long-press**
  is left to the browser.
- The **wide YouTube video** plays centred with a blurred, enlarged copy of
  itself filling the bars above and below (the standard trick).
- **Covers:** the 6 reels with no cover image get one taken automatically from
  their video (a frame about one second in), saved in `assets/img/`, and
  written into `data.js`.

### Layout: desktop (768px and wider)

The TikTok web layout. A left sidebar holds the logo, the tabs as a vertical
menu, the language toggle and the Hire button. The feed sits in the centre as a
tall 9:16 card that fills the window's height. The action buttons sit beside
the card, not on top of it. On wide screens, a right panel shows "Up next"
thumbnails. Mouse wheel, arrow keys and the J/K keys move between videos.

### Tabs (each is a full-screen panel that slides in)

1. **Home**: the feed. Its order is the `work` list in data.js, so the admin's
   move up and down buttons control the order.
2. **Work**: a TikTok-profile-style 3-column grid of every video, with
   category filters. Tiles play silently when you hover over them on desktop.
   Tapping a tile jumps the Home feed to that video.
3. **Hire** (centre button, gradient like TikTok's +): the contact panel. It
   has the WhatsApp button, response time, phone, socials, and the existing
   lead form, which builds a WhatsApp message.
4. **Services**: the service cards, the 4-step process, and the FAQ.
5. **Me**: a profile header (photo, name, role, availability dot, location,
   bio), the About text and highlights, tools, and the reviews invitation.

Sections that are empty in data.js hide themselves, as today: stats, clients,
before/after, packages. Each one reappears in its tab when its data is filled
in.

### Animation list

- **Intro:** the existing logo-draw preloader, then the first video zooms in
  from a soft blur.
- **Feed:** snap-scroll between videos. The caption text rises in, the action
  buttons pop in one after another, the avatar ring spins while playing, and
  little music notes float up from the sound icon.
- **Double-tap:** a heart bursts with particles at the tap point.
- **Tabs:** panels slide sideways (mirrored in Arabic), and the active tab icon
  bounces.
- **Grid / cards / FAQ:** elements fade and rise in one after another as they
  appear.
- **Buttons:** the press squishes, the existing magnetic hover stays on
  desktop, and the Hire button has a slow gradient shimmer.
- **Background (desktop):** the existing colour blobs drift behind the
  sidebar and panels.
- **Reduced motion:** everything above becomes instant. Videos still play, but
  only when tapped.

### Deep links

`#v=<id>` opens the feed on a specific video. The Share button uses this, so a
client can send a teammate one exact reel. `#services`, `#contact` and so on
open their tab. Old anchors from the current site still land somewhere
sensible.

### What stays the same

- `assets/js/data.js` shape, `admin.html`, the localStorage live preview, and
  the SEO meta and structured data. All text is still in the page, so Google
  can read it.
- Brand colours, fonts and logo.
- Hosting: GitHub Pages, no build.

## Calls I made (the user can change any of them)

- No numbers on like, comment or share. This follows the project's
  "nothing invented" rule.
- "Comment" became "Ask about this", which opens WhatsApp. It is the only
  honest version of comments without a backend.
- Bottom tabs are Home, Work, Hire, Services, Me. Before/After and Pricing are
  folded in rather than given their own tabs, because they are empty now.
- Desktop copies TikTok web's layout (sidebar, centre card).
- The feed starts on the first item in `work`, not on `showreel`. The showreel
  video is already first in that list.
- The design doc lives in `docs/`, which is added to `_config.yml`'s exclude
  list so GitHub Pages doesn't publish it.
- **Covers, now and later:** the 6 missing covers are extracted once with
  ffmpeg and written into `data.js`. On top of that, whenever a video has no
  `poster`, the page shows the video's own early frame as its cover, so any
  video added later from the control panel never shows an empty box. If the
  control panel's saved copy (localStorage) has an item with an empty poster
  and `data.js` has one for the same `id`, the page uses the `data.js` one.
- **YouTube/Vimeo items** in the feed show their cover with a big play button.
  Tapping it loads the embedded player in place. Swiping still works
  everywhere except over the playing embed. None exist today.
- **`showreel`** is pinned as the first video in the feed. If the same file is
  also in `work`, it only appears once. Clearing it in the control panel
  simply removes the pin, so the control panel's Showreel editor keeps
  meaning something.
- **Before/After**, when it has content, is a section at the top of the Work
  tab, not a feed item, because a drag-slider fights the swipe. Stats go in
  the Me tab's profile header. Clients and tools scroll across the Me tab.
  Packages go in the Services tab.

## Left to the builder

- How the feed scrolls (CSS scroll-snap plus an IntersectionObserver is the
  expected route) and how many videos stay in the page at once.
- The exact animation timings and easing, within the brand's existing
  `--ease`.
- How to split `app.js`, which is a full rewrite of the front end. Keeping it as
  one file is fine.
