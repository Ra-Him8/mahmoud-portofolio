# Mahmoud Mohamed — Portfolio

Video editor portfolio. No build step, no framework, no monthly cost.
Open `index.html` and it runs.

---

# English

## 0. The site is a video app now

Open the link and a reel is already playing, full screen, like TikTok.

* **Swipe up/down** (or scroll, or press the arrow keys) to move between videos.
* **Tap once** to turn the sound on. Tap again to pause. **Double-tap** for a heart.
* The buttons down the side: **Ask** opens WhatsApp already naming that video,
  **Share** sends a link that opens on that exact video.
* The tabs at the bottom (on a laptop: down the left) hold everything else:
  **Work** (every video as a grid), **Hire** (contact + the form),
  **Services** (services, steps, FAQ) and **Me** (profile + about).

The **order of the videos** is the order in admin.html → Projects. Move one up
and it moves up in the feed. The **Showreel** video always plays first.

> **Covers:** every video now has a cover picture in `assets/img/poster-*.jpg`.
> If you have unsaved edits in admin.html from before this change, press
> **Download data.js** once and replace the old file, so the covers are in it.
> A video with no cover still works: the site shows its own first frame.


## 1. Look at your site

Double-click **`index.html`**.

The before/after videos need a real web server to play (browsers block local video
files opened directly). To start one, open a terminal in this folder and run:

```bash
python -m http.server 4321
```

Then open <http://localhost:4321> in your browser. Press `Ctrl+C` in the terminal to stop it.

## 2. Change anything on the site

Open **`admin.html`** in your browser. That is your control panel.

* Every change saves **instantly** and shows up in the preview tab right away.
* When you're happy, press **Download data.js**.
* Put that downloaded file into `assets/js/` and let it replace the old `data.js`.

That last step is what makes the change permanent for visitors. Until you do it,
the changes only exist in your own browser.

> **Backup:** the downloaded `data.js` *is* your backup. Keep a copy somewhere safe.
> The **Import** button loads one back if you ever break something.

## 3. Your videos: two folders, and why

Your six videos are on the site. But there are now **two** video folders, and the
difference matters:

| Folder | What's in it | Goes online? |
|---|---|---|
| `videos/` | your masters — 382 MB | **No. Never.** |
| `videos/web/` | the compressed copies — 22 MB | **Yes. This is what you upload.** |

Masters and deliverables. Same idea you already use.

`reel1.mp4` was 293 MB — 4K, 60fps, 18 seconds. On Egyptian mobile data that file
would not have finished loading before the client closed the tab. It is now 4.8 MB
and looks the same on a phone.

### Adding a new video

1. Drag your export **onto** `videos/COMPRESS-FOR-WEB.bat`.
2. A black window opens, works, and says DONE.
3. Open `admin.html` → **Projects** → Add, and pick the new file from `videos/web/`.

You never have to think about bitrates. If you'd rather export it yourself:
H.264 MP4, 30fps, 2.5–3 Mbps, AAC audio 128k, under 8 MB — then put it in `videos/web/`.

**Keep the audio.** Your sound design is half the edit; the site plays it when a
client opens a video.

### The before/after section is currently switched off

It compares a raw shot against your graded one, side by side with a draggable
handle. It needs **pairs**, and you gave me finished edits — so rather than fake it
with a desaturated copy of your own work, I hid the section.

To switch it on, export the same shot twice:

```
videos/web/ba1-before.mp4    straight from camera, no grade
videos/web/ba1-after.mp4     your finished version
```

Same shot, same length, same first frame, 5–10 seconds. Then open
`assets/js/data.js`, find `beforeAfter`, and delete the `//` in front of the block
that's already written there. The section reappears on its own.

## 4. Add a normal project

`admin.html` → **Projects** → Add.

The video can be a file in `videos/web/`, **or** you can just paste a YouTube or
Vimeo link — the site works out which one you gave it.

Set **Length** (e.g. `0:19`) so the badge on the card is right. Clients check how
long something is before they watch it.

Pick the **Shape** to match your video, or it will look stretched:
`16/9` wide · `9/16` reels · `1/1` square · `4/5` Instagram feed.

## 5. Hide a section you don't want

Delete every item inside it. An empty section disappears from the page **and**
from the menu automatically. Nothing is left half-broken.

Example: delete all three packages and the whole Pricing section vanishes.

## 6. Your site is live

**<https://ra-him8.github.io/mahmoud-portofolio/>**

It is hosted free on GitHub Pages, from this repository:
<https://github.com/Ra-Him8/mahmoud-portofolio>

---

## 7. Only you can change it — here is exactly why

You asked to make sure nobody but you can edit the portfolio. Three things
make that true, and it is worth understanding which one actually matters.

**1. The control panel is not on the internet.**
`admin.html` lives in your repository but is never published. `_config.yml`
tells GitHub Pages to skip it. Check for yourself — this address returns
"404 Not Found":
<https://ra-him8.github.io/mahmoud-portofolio/admin.html>

**2. The panel has a passcode.**
Your code is in `ADMIN-PASSCODE.txt` on your computer. That file is *not*
uploaded to GitHub. Instructions for changing it are inside.

**3. This is the one that really matters.**
Your live site reads its content from `assets/js/data.js` **in your GitHub
repository**. Changing that file requires signing in as **Ra-Him8**. Even if a
stranger somehow opened the control panel, their edits would only change what
*they* see in *their own* browser, on their own computer, until they cleared it.
Your site, and everyone else's view of it, would be untouched.

So: the passcode is a lock on a door that isn't on the street. Useful, but your
GitHub account is the real key.

---

## 8. Changing your site after it is live

Editing is two steps: change it, then publish it.

### Step 1 — change it

1. Open `admin.html` from **your own computer** (double-click it).
2. Enter your passcode.
3. Edit anything — add a video, remove one, change your phone number.
4. Click **Download data.js**. A new `data.js` lands in your Downloads.

Nothing is live yet. What you see now is only on your machine.

### Step 2 — publish it

**The easy way, no software needed:**

1. Go to <https://github.com/Ra-Him8/mahmoud-portofolio/tree/main/assets/js>
2. Click on `data.js`.
3. Click the pencil icon (top right) → select everything → paste in the new file.
   Or use **Add file → Upload files** and drag the new `data.js` in.
4. Click **Commit changes**.

Wait about a minute. Your site updates itself.

**If the change involves a new video:** upload it to `videos/web/` the same way
(**Add file → Upload files**), then point at it in the panel. Compress it first
by dragging it onto `videos/COMPRESS-FOR-WEB.bat` — GitHub refuses files over
100 MB, and an uncompressed export will be too big *and* too slow for visitors.

**If you know git:**

```bash
git add -A
git commit -m "Update portfolio"
git push
```

---

## 9. Adding and removing videos

**To add one:**
1. Drag your export onto `videos/COMPRESS-FOR-WEB.bat`.
2. `admin.html` → **Projects** → **Add**. Set the title, category, shape
   (`9/16` for reels, `16/9` for wide), length, and pick the file from
   `videos/web/`.
3. Download `data.js`, then publish both it and the new video (step 2 above).

**To remove one:** `admin.html` → **Projects** → the **×** on that project →
Download `data.js` → publish. The video file can stay where it is; nothing
points at it any more.

**To hide a whole section:** empty its list in the panel. The section and its
menu link disappear on their own. That is how pricing, reviews, the client
strip and the numbers are hidden right now.

---

# ✅ Publish checklist

Work down this list. The first section is **required** — the site will go live
without it, but you'll be advertising placeholder content.

## Before you publish

- [x] ~~Replace the fake testimonials~~ — removed. The section now invites real
      clients to send one over WhatsApp. Paste them in as they arrive:
      `admin.html → Client reviews`.
- [ ] **Put your real numbers in.** `admin.html → Numbers`. The invented ones
      (320 videos, 65 clients, 18M views) are gone and the strip is hidden. Add
      true figures and it comes back — even modest real numbers beat none.
- [ ] **Add your real photo.** `admin.html → About you → Your photo`. Right now
      it's the "MM" monogram where your face should be.
- [x] ~~Put your videos in~~ — done. Six videos are live and compressed.
- [ ] **Check the titles I gave your videos.** `admin.html → Projects`. I named
      them from what's visible on screen ("Crover", "Me & You Café"). If a client
      name is wrong, or that job was spec work, fix it before anyone sees it.
- [ ] **Upload `videos/web/` only.** Not `videos/`. That's 382 MB of masters the
      site never touches.
- [ ] **Fix your social links.** `admin.html → Social links` — they all point at
      the homepages of Instagram, TikTok etc., not at your profiles.
- [ ] **Decide about pricing.** The section is off, as you asked. The four
      researched packages are kept commented inside `assets/js/data.js` — delete
      the `//` in front of them to bring it back.
- [ ] **Add the real brands you have worked with.** `admin.html → Client logos`.
      Empty right now because the names there were invented.
- [ ] **Publish your changes** — see section 8 above.

## After you buy a domain

Three files hard-code the address. Change all three:

- [ ] `assets/js/data.js` → `seo.url` → `"https://yourdomain.com"`
- [ ] `robots.txt` → the `Sitemap:` line
- [ ] `sitemap.xml` → every `REPLACE-WITH-YOUR-DOMAIN.com`

Until you do this the site still works — it just works out its own address,
which is fine for a Netlify link but weaker for Google.

## Tell Google you exist

- [ ] Go to <https://search.google.com/search-console>, add your domain, verify it.
- [ ] Submit `https://yourdomain.com/sitemap.xml`.
- [ ] Paste your URL into <https://search.google.com/test/rich-results> — it should
      find **FAQPage**, **Person** and **ProfessionalService**.
- [ ] Paste your URL into <https://www.opengraph.xyz> to see exactly what a client
      sees when you send the link on WhatsApp.

Indexing takes a few days to a couple of weeks. That's normal.

## What's already done for you

- Page title, description and keywords — **and Arabic versions**, which swap
  automatically when a visitor switches language.
- Open Graph and Twitter cards, with a proper **1200×630 PNG** preview image
  (`assets/img/og.png`). Social platforms do not display SVG previews, which is
  why this is a PNG.
- Structured data (JSON-LD): `Person`, `ProfessionalService` with your prices and
  service list, `WebSite`, and a **`FAQPage`** — that last one can make your
  answers appear as an expandable list directly in Google results.
- `robots.txt`, `sitemap.xml` with `hreflang` for English and Arabic.
- `site.webmanifest` — clients can add your site to their phone home screen.
- Favicons in every format Google and Apple ask for (`.svg`, `.ico`, `.png`).
- A branded `404.html`.
- Security headers and caching rules (`netlify.toml` and `_headers`).
- `admin.html` blocked from search engines, in the page, in `robots.txt`, and by
  an HTTP header.

---

# Your logo

The `brand/` folder has your logo in every format — static and animated,
transparent, colour, white and black, plus a **ProRes 4444 file with a real
alpha channel** you can drop straight onto a timeline in Premiere.

Open `brand/README.md` for what to use where, and `brand/preview-on-dark.png`
to see everything at a glance.

---

# بالعربي

## ٠. الموقع بقى تطبيق فيديو

أول ما حد يفتح اللينك، ريل بيشتغل على الشاشة كلها زي تيك توك.

* **اسحب لفوق ولتحت** (أو اعمل سكرول، أو دوس على الأسهم) عشان تنقل بين الفيديوهات.
* **دوسة واحدة** بتشغّل الصوت. دوسة تانية بتوقّف الفيديو. **دوستين ورا بعض** بيطلعوا قلب.
* الزراير اللي على الجنب: **اسأل** بتفتح واتساب ومكتوب فيها اسم الفيديو،
  و**شارك** بتبعت لينك بيفتح على نفس الفيديو بالظبط.
* التابات اللي تحت (وعلى اللابتوب على الشمال) فيها باقي الموقع:
  **الشغل** (كل الفيديوهات جنب بعض)، **كلمني** (التواصل والفورم)،
  **الخدمات** (الخدمات والخطوات والأسئلة) و**عني** (البروفايل).

**ترتيب الفيديوهات** هو نفس الترتيب في admin.html ← Projects. وفيديو الـ **Showreel** دايماً بيشتغل الأول.

> **الصور:** كل فيديو بقى ليه صورة غلاف في `assets/img/poster-*.jpg`.
> لو عندك تعديلات في admin.html من قبل التغيير ده، دوس **Download data.js** مرة
> وحط الملف الجديد مكان القديم عشان الصور تبقى فيه.


## ١. تشوف الموقع

دوس دبل كليك على **`index.html`**.

فيديوهات قبل/بعد محتاجة سيرفر عشان تشتغل. افتح terminal في الفولدر ده واكتب:

```bash
python -m http.server 4321
```

وبعدين افتح <http://localhost:4321>. اضغط `Ctrl+C` عشان توقفه.

## ٢. تغيّر أي حاجة

افتح **`admin.html`** — دي لوحة التحكم بتاعتك.

* أي تعديل بيتحفظ **فوراً** وبيظهر في التاب المفتوح على طول.
* لما تخلص اضغط **Download data.js**.
* حط الملف اللي نزل في فولدر `assets/js/` مكان الملف القديم.

الخطوة الأخيرة دي هي اللي بتخلي التعديل دائم للزوار. من غيرها التعديلات
موجودة في المتصفح بتاعك بس.

> **نسخة احتياطية:** ملف `data.js` اللي بينزل هو النسخة الاحتياطية بتاعتك.
> خليك محتفظ بنسخة منه. وزرار **Import** بيرجّعه لو حصلت أي مشكلة.

## ٣. تضيف فيديوهات قبل وبعد

دي أهم حاجة في الموقع، فاعملها صح.

**خطوة ١ — صدّر مقطعين لنفس اللقطة.** واحد خام وواحد بعد المونتاج. نفس الطول
ونفس بداية الفريم. من ٥ لـ ١٠ ثواني، ويكون لوب نضيف.

**خطوة ٢ — استخدم الإعدادات دي.** الملفات الكبيرة بتبطّأ الموقع والعميل بيمشي.

| الإعداد | القيمة |
|---|---|
| الصيغة | H.264 MP4 |
| الأبعاد | 1920×1080 (أو 1080×1920 للطولي) |
| البِت ريت | 4–6 Mbps |
| الفريم ريت | 30 fps |
| الصوت | **بدون** — المقاطع دي مكتومة أصلاً، فالصوت حجم زيادة |
| الحجم المستهدف | من ٢ لـ ٥ ميجا لكل واحد |

**خطوة ٣ — حط الملفين في فولدر `videos/`.**

**خطوة ٤ — افتح `admin.html` ← "Before / After" ← Add.** اكتب أسماء الملفات في
خانة BEFORE و AFTER، مثلاً `videos/coffee-before.mp4` و `videos/coffee-after.mp4`.

لو اسم الملف غلط، الموقع هيقولك بالظبط الملف اللي مالقاهوش بدل ما يبقى مربع أسود.
مفيش حاجة بتتكسر.

## ٤. تضيف مشروع عادي

`admin.html` ← **Projects** ← Add.

الفيديو ممكن يكون ملف في `videos/`، **أو** تحط لينك يوتيوب أو فيميو عادي —
الموقع هيعرف لوحده.

اختار **Shape** المناسب للفيديو، وإلا هيبان مشدود:
`16/9` عرضي · `9/16` ريلز · `1/1` مربع · `4/5` انستجرام.

## ٥. تخفي قسم مش عايزه

امسح كل العناصر اللي جواه. القسم الفاضي بيختفي من الصفحة **ومن القائمة** لوحده.
مفيش حاجة بتفضل ناقصة.

مثال: امسح الباقات التلاتة وقسم الأسعار كله هيختفي.

## ٦. الموقع شغّال دلوقتي

**<https://ra-him8.github.io/mahmoud-portofolio/>**

مستضاف مجاناً على GitHub Pages من الريبو ده:
<https://github.com/Ra-Him8/mahmoud-portofolio>

---

## ٧. محدش غيرك يقدر يغيّر فيه — وده السبب

**١. لوحة التحكم مش موجودة على النت أصلاً.**
ملف `admin.html` موجود في الريبو بس مش بيتنشر. جرّب بنفسك — اللينك ده
بيطلّع صفحة غير موجودة:
<https://ra-him8.github.io/mahmoud-portofolio/admin.html>

**٢. اللوحة عليها كود.**
الكود بتاعك في ملف `ADMIN-PASSCODE.txt` على جهازك. الملف ده مش بيترفع على GitHub.

**٣. وده أهم حاجة.**
الموقع بيقرا محتواه من ملف `assets/js/data.js` **اللي في الريبو بتاعك**،
وعشان تغيّر الملف ده لازم تكون داخل بحساب **Ra-Him8**. يعني حتى لو حد فتح
اللوحة، التعديل هيظهر في المتصفّح بتاعه هو بس، وموقعك مايتأثرش خالص.

---

## ٨. إزاي تغيّر في الموقع بعد ما بقى شغّال

خطوتين: تعدّل، بعدين تنشر.

### خطوة ١ — تعدّل

١. افتح `admin.html` من **جهازك انت**.
٢. اكتب الكود.
٣. غيّر أي حاجة — ضيف فيديو، امسح فيديو، غيّر رقمك.
٤. دوس **Download data.js**.

لحد دلوقتي مفيش حاجة اتنشرت — اللي شايفه ده على جهازك بس.

### خطوة ٢ — تنشر

**الطريقة السهلة، منغير أي برامج:**

١. ادخل على <https://github.com/Ra-Him8/mahmoud-portofolio/tree/main/assets/js>
٢. دوس على `data.js`.
٣. دوس علامة القلم ← حدد كل المحتوى ← الصق الملف الجديد مكانه.
٤. دوس **Commit changes**.

استنى حوالي دقيقة والموقع بيحدّث نفسه.

**لو التغيير فيه فيديو جديد:** ارفعه في `videos/web/` بنفس الطريقة
(**Add file ← Upload files**)، بس **اضغطه الأول** بإنك تسحبه على
`videos/COMPRESS-FOR-WEB.bat` — GitHub بيرفض أي ملف أكبر من ١٠٠ ميجا.

---

## ٩. تضيف أو تمسح فيديوهات

**عشان تضيف:** اسحب الفيديو على `COMPRESS-FOR-WEB.bat` ← `admin.html` ←
**Projects** ← **Add** ← حدد الاسم والنوع والشكل (`9/16` للريلز،
`16/9` للعريض) والمدة ← نزّل `data.js` ← انشر.

**عشان تمسح:** `admin.html` ← **Projects** ← علامة **×** ← نزّل `data.js` ← انشر.

**عشان تخفي قسم كامل:** فضّي اللستة بتاعته من اللوحة. القسم ولينكه في
المنيو بيختفوا لوحدهم. كده الأسعار والريفيوز والعملاء والأرقام مخفيين دلوقتي.

---

# Brand reference

Keep these consistent everywhere — business cards, invoices, thumbnails, Instagram.

## Logo

The mark is an **M** next to a play triangle, split by a vertical line with a grab
handle. That line is a before/after slider — cool cyan on the left (raw), warm
ember on the right (graded). Your logo is your pitch.

Files: `assets/img/favicon.svg` (icon) · `assets/img/og.svg` (link preview card)

## Colours

| Swatch | Hex | Use |
|---|---|---|
| Ink | `#07070B` | page background, letterbox black |
| Aqua | `#14E0C8` | "before" / raw / cool accent |
| Ember | `#FF6A2B` | "after" / graded / main call-to-action |
| Gold | `#FFB020` | highlights, star ratings |
| Text | `#F2F3F7` | body text |
| Muted | `#8C90A6` | secondary text |

Signature gradient: `135°` from Aqua → Gold → Ember. This is the teal-and-orange
cinematic grade — the thing you actually sell — used as your identity.

## Type

* **Sora** — headings (700/800, tight letter-spacing)
* **Inter** — body text
* **Cairo** — all Arabic

All three are free Google Fonts.

---

# File map

```
index.html            the website
admin.html            your control panel  ← edit everything here
README.md             this guide

assets/js/data.js     ALL your content lives here (the only file that matters)
assets/js/app.js      builds the site from data.js — don't edit
assets/js/admin.js    the control panel — don't edit
assets/css/style.css  site design
assets/css/admin.css  panel design
assets/img/           logo, favicon, placeholder thumbnails

videos/               ← your masters. Never upload these.
videos/web/           ← the compressed copies the site actually uses
videos/COMPRESS-FOR-WEB.bat   ← drag a video onto this to make a web copy
```

## If something breaks

Open `admin.html` and press **Reset**. That throws away browser edits and goes back
to whatever is in `data.js`. If `data.js` itself is broken, press **Import** and load
a `data.js` backup you downloaded earlier.
