/* ============================================================================
   app.js — renders the whole site from data.js
   You should never need to edit this file. Edit data.js or use admin.html.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- state ---------- */
  var DATA = {};
  var lang = 'en';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var FC = window.FeedCore;

  /* Merge saved admin edits over the file defaults. A saved copy made before
     the cover images existed borrows them from data.js by project id. */
  function loadData() {
    var base = window.PORTFOLIO_DATA || {};
    try {
      var saved = localStorage.getItem('mm_portfolio_data');
      if (saved) {
        var merged = FC.mergePublishedAdditions(FC.mergePosters(JSON.parse(saved), base), base);
        var updated = JSON.stringify(merged);
        if (updated !== saved) { try { localStorage.setItem('mm_portfolio_data', updated); } catch (storageError) {} }
        return merged;
      }
    } catch (e) { /* corrupt save — fall back to the file */ }
    return base;
  }

  /* ---------- helpers ---------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* Resolve {en,ar} objects, plain strings, and numbers alike. */
  function t(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object' && !Array.isArray(v)) return v[lang] || v.en || v.ar || '';
    return String(v);
  }

  /* "profile.name" -> DATA.profile.name */
  function get(path) {
    return path.split('.').reduce(function (o, k) {
      return (o && o[k] !== undefined) ? o[k] : undefined;
    }, DATA);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function waLink() {
    var c = DATA.contact || {};
    var num = String(c.whatsapp || '').replace(/\D/g, '');
    if (!num) return '#contact';
    var msg = t(c.whatsappMessage);
    return 'https://wa.me/' + num + (msg ? '?text=' + encodeURIComponent(msg) : '');
  }

  /* Single source of truth — these two checks used to be separate and drifted apart. */
  var IMG_RE = /\.(jpe?g|png|webp|avif|gif|svg)$/i;
  function isImage(src) { return IMG_RE.test(src || ''); }

  /* Real YouTube/Vimeo links only. This used to be /youtu|vimeo/i, which also
     matched the local file videos/web/youtube-longform.mp4 and rendered it as
     a dead thumbnail instead of a playable video. Both the card renderer and
     the lightbox go through here so they cannot drift apart again. */
  var EMBED_RE = /(?:youtube\.com|youtu\.be|vimeo\.com)\//i;
  function isEmbedURL(src) { return EMBED_RE.test(src || ''); }

  /* ---------- icons ---------- */
  var ICONS = {
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/>',
    tiktok:    '<path d="M16.5 2h-3v13.2a2.9 2.9 0 1 1-2.4-2.85V9.3A6 6 0 1 0 16.5 15V8.6a7 7 0 0 0 4 1.25V6.8A4.3 4.3 0 0 1 16.5 2z" fill="currentColor"/>',
    youtube:   '<path d="M22 12s0-3.4-.4-5a2.6 2.6 0 0 0-1.8-1.8C18.1 4.8 12 4.8 12 4.8s-6.1 0-7.8.4A2.6 2.6 0 0 0 2.4 7C2 8.6 2 12 2 12s0 3.4.4 5a2.6 2.6 0 0 0 1.8 1.8c1.7.4 7.8.4 7.8.4s6.1 0 7.8-.4A2.6 2.6 0 0 0 21.6 17c.4-1.6.4-5 .4-5z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 15V9l5 3-5 3z" fill="currentColor"/>',
    behance:   '<path d="M2 6h6.2c2.1 0 3.4 1 3.4 2.7 0 1.2-.6 2-1.7 2.4 1.4.4 2.2 1.4 2.2 2.9 0 2-1.5 3.3-4 3.3H2V6zm3 4.3h2.6c.9 0 1.4-.4 1.4-1.1 0-.7-.5-1.1-1.4-1.1H5v2.2zm0 4.6h2.9c1 0 1.6-.5 1.6-1.3s-.6-1.3-1.6-1.3H5v2.6zM15 7h5v1.6h-5V7zm2.6 3.2c2.3 0 3.9 1.6 3.9 4v.6h-5.8c.2 1 .9 1.6 2 1.6.8 0 1.4-.3 1.7-.9h2c-.4 1.6-1.9 2.6-3.8 2.6-2.4 0-4-1.6-4-4s1.6-3.9 4-3.9zm-1.9 3.2h3.7c-.2-1-.9-1.6-1.8-1.6s-1.7.6-1.9 1.6z" fill="currentColor"/>',
    linkedin:  '<rect x="2" y="2" width="20" height="20" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 10v7M7 7v.01M11.5 17v-4a2 2 0 0 1 4 0v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    facebook:  '<path d="M14 9V7.5c0-.8.4-1.5 1.6-1.5H17V3h-2.4C11.9 3 11 4.7 11 6.9V9H9v3h2v9h3v-9h2.3l.4-3H14z" fill="currentColor"/>',
    x:         '<path d="M17.5 3h3.2l-7 8 8.3 10h-6.5l-5-6.2L4.6 21H1.4l7.5-8.6L1 3h6.6l4.6 5.7L17.5 3z" fill="currentColor"/>',
    vimeo:     '<path d="M22 8.1c-.1 2.1-1.6 5-4.4 8.7-2.9 3.9-5.3 5.8-7.3 5.8-1.2 0-2.3-1.2-3.1-3.5L5.5 13c-.6-2.3-1.3-3.5-2-3.5-.2 0-.7.3-1.5.9L1 9.2c1-.8 1.9-1.7 2.8-2.6C5.1 5.5 6 5 6.6 4.9c1.5-.1 2.4.9 2.7 3 .4 2.3.7 3.7.8 4.3.4 2 .9 3 1.4 3 .4 0 1-.6 1.8-1.9.8-1.3 1.2-2.2 1.3-2.9.1-1-.3-1.5-1.3-1.5-.4 0-.9.1-1.4.3 1-3.1 2.8-4.6 5.5-4.5 2 .1 2.9 1.4 2.8 3.9z" fill="currentColor"/>',
    whatsapp:  '<path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5 0-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.2-.6-.4zM12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2z" fill="currentColor"/>',
    email:     '<rect x="2" y="4" width="20" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 7l9 6 9-6" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    link:      '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12.2 19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',

    reel:  '<rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 8.5h19M8.5 2.5L6 8.5M15 2.5l-2.5 6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.5 12.5l5 2.7-5 2.8v-5.5z" fill="currentColor"/>',
    play:  '<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 8.5l6 3.5-6 3.5v-7z" fill="currentColor"/>',
    film:  '<rect x="2.5" y="4.5" width="19" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 4.5v15M17 4.5v15M2.5 12h19M2.5 8.2h4.5M2.5 15.8h4.5M17 8.2h4.5M17 15.8h4.5" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 7.7a4.4 4.4 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    spark: '<path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7L12 2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    mic:   '<rect x="9" y="2.5" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    wand:  '<path d="M4 20L16 8M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2zM19.5 12l.7 1.4 1.4.6-1.4.7-.7 1.3-.7-1.3-1.3-.7 1.3-.6.7-1.4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    clock: '<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 6.5V12l3.5 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',

    check: '<path d="M4 12.5l5 5 11-11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    star:  '<path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.6 6.1 20.7l1.2-6.6L2.5 9.5l6.6-.9L12 2.5z" fill="currentColor"/>',
    arrows:'<path d="M9 7l-5 5 5 5M15 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    expand:'<path d="M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    up:    '<path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    tri:   '<path d="M8 5l11 7-11 7V5z" fill="currentColor"/>',

    home:  '<path d="M3.5 10.5L12 3.5l8.5 7V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1v-9.5z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
    grid:  '<rect x="3.5" y="3.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="13.5" y="3.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="3.5" y="13.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="13.5" y="13.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/>',
    plus:  '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
    user:  '<circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M4 20.5c1.2-3.8 4.3-5.5 8-5.5s6.8 1.7 8 5.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    heartF:'<path d="M12 21s-8.5-5.2-8.5-11.1A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 8.5 3.3C20.5 15.8 12 21 12 21z" fill="currentColor"/>',
    chat:  '<path d="M12 3.5c4.9 0 8.5 3.4 8.5 7.6s-3.6 7.6-8.5 7.6c-1 0-2-.1-2.9-.4L4.5 20l1.2-3.6C4.3 15 3.5 13.1 3.5 11.1c0-4.2 3.6-7.6 8.5-7.6z" fill="currentColor"/><circle cx="8.3" cy="11.2" r="1.2" fill="#000" opacity=".55"/><circle cx="12" cy="11.2" r="1.2" fill="#000" opacity=".55"/><circle cx="15.7" cy="11.2" r="1.2" fill="#000" opacity=".55"/>',
    share: '<path d="M13.5 4.5l7 6.6-7 6.6v-4c-5 0-8 1.5-10 5 .7-5.3 3.5-9.4 10-10.3V4.5z" fill="currentColor"/>',
    vol:   '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    mute:  '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5z" fill="currentColor"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    note:  '<path d="M9 17.5V5.5l10-2v12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="6.8" cy="17.5" r="2.4" fill="currentColor"/><circle cx="16.8" cy="15.5" r="2.4" fill="currentColor"/>',
    eye:   '<path d="M8 5l11 7-11 7V5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
  };

  function icon(name, cls) {
    var p = ICONS[name] || ICONS.link;
    return '<svg viewBox="0 0 24 24" class="' + (cls || '') + '" aria-hidden="true">' + p + '</svg>';
  }

  /* ---------- static UI strings ---------- */
  var I18N = {
    en: {
      'nav.showcase': 'Before / After', 'nav.work': 'Work', 'nav.services': 'Services',
      'nav.process': 'Process', 'nav.pricing': 'Pricing', 'nav.contact': 'Contact', 'nav.hire': 'Hire me',
      'hero.cta': 'Start a project', 'hero.cta2': 'See before &amp; after', 'hero.scroll': 'Scroll',
      'ba.eyebrow': 'The difference', 'ba.title': 'Before <span class="grad-text">&amp;</span> after',
      'ba.before': 'Before', 'ba.after': 'After', 'ba.hint': 'Drag to compare',
      'ba.legendBefore': 'Raw camera file', 'ba.legendAfter': 'Edited &amp; graded',
      'work.eyebrow': 'Selected work', 'work.title': 'Recent <span class="grad-text">projects</span>',
      'svc.eyebrow': 'What I do', 'svc.title': 'Services built around <span class="grad-text">attention</span>',
      'proc.eyebrow': 'How it works', 'proc.title': 'Four steps, <span class="grad-text">no surprises</span>',
      'quo.eyebrow': 'Kind words', 'quo.title': 'What clients <span class="grad-text">say</span>',
      'pkg.eyebrow': 'Packages', 'pkg.title': 'Simple, <span class="grad-text">fixed pricing</span>',
      'pkg.lead': 'No hourly billing. You know the price before I open the timeline. Prices in USD — Egyptian clients can pay in EGP at the day’s rate.',
      'pkg.cta': 'Choose this', 'pkg.popular': 'Most popular',
      'faq.eyebrow': 'Questions', 'faq.title': 'Things clients <span class="grad-text">ask</span>',
      'cta.eyebrow': "Let's talk",
      'missing.title': 'Video not added yet',
      'missing.body': 'Drop this file into your videos folder:',
      'nav.showreel': 'Showreel', 'nav.about': 'About',
      'reel.eyebrow': 'Start here',
      'hero.cta2alt': 'See the work',
      'rev.none': 'No reviews here yet — I would rather show none than write my own.',
      'rev.title': 'Be the first one.',
      'rev.body': 'If we have worked together, one honest line from you carries more weight than anything I could write about myself. It takes a minute.',
      'rev.cta': 'Write a review on WhatsApp',
      'rev.more': 'Worked with me too? Add yours.',
      'rev.msg': 'Hi Mahmoud — here is my review for your portfolio:\n\nName:\nCompany / role:\nWhat I would say about the work:',
      'lb.muted': 'Your browser muted this — tap the speaker to hear the edit',
      'about.eyebrow': 'Who you are hiring',
      'form.name': 'Your name', 'form.namePh': 'e.g. Omar',
      'form.type': 'Project type', 'form.budget': 'Budget', 'form.when': 'Needed by',
      'form.details': 'Anything else', 'form.detailsPh': 'Length, platform, deadline, a reference you like…',
      'form.send': 'Send on WhatsApp',
      'form.note': 'Nothing is stored here. This opens WhatsApp with the message ready — you press send.',
      'form.msgHi': 'Hi Mahmoud, this is',
      'empty.filter': 'Nothing in this category yet.',
      'compare.expand': 'Fullscreen', 'top': 'Back to top',
      'player.previous': 'Previous', 'player.next': 'Next', 'player.toggle': 'Play / pause',
      'intro.skip': 'Enter portfolio', 'intro.replay': 'Play logo intro',
      'tab.home': 'Home', 'tab.work': 'Work', 'tab.hire': 'Contact', 'tab.services': 'Services', 'tab.me': 'About',
      'feed.forYou': 'For You', 'feed.tapSound': 'Tap for sound', 'feed.like': 'Like',
      'feed.ask': 'Ask', 'feed.share': 'Share', 'feed.sound': 'Sound', 'feed.copied': 'Link copied',
      'feed.upNext': 'Up next', 'feed.pinned': 'Start here', 'feed.hire': 'Hire me on WhatsApp',
      'feed.askMsg': 'Hi Mahmoud! I just watched "{title}" on your portfolio — I\'d like something like it.',
      'feed.original': 'original edit'
    },
    ar: {
      'nav.showcase': 'قبل وبعد', 'nav.work': 'الشغل', 'nav.services': 'الخدمات',
      'nav.process': 'طريقة الشغل', 'nav.pricing': 'الأسعار', 'nav.contact': 'تواصل', 'nav.hire': 'كلمني',
      'hero.cta': 'ابدأ مشروع', 'hero.cta2': 'شوف قبل وبعد', 'hero.scroll': 'انزل',
      'ba.eyebrow': 'الفرق', 'ba.title': 'قبل <span class="grad-text">و</span> بعد',
      'ba.before': 'قبل', 'ba.after': 'بعد', 'ba.hint': 'اسحب للمقارنة',
      'ba.legendBefore': 'ملف الكاميرا الخام', 'ba.legendAfter': 'بعد المونتاج والجريد',
      'work.eyebrow': 'مختارات', 'work.title': 'أحدث <span class="grad-text">المشاريع</span>',
      'svc.eyebrow': 'بعمل إيه', 'svc.title': 'خدمات مبنية على <span class="grad-text">جذب الانتباه</span>',
      'proc.eyebrow': 'إزاي بنشتغل', 'proc.title': 'أربع خطوات، <span class="grad-text">بدون مفاجآت</span>',
      'quo.eyebrow': 'كلام حلو', 'quo.title': 'العملاء <span class="grad-text">بيقولوا إيه</span>',
      'pkg.eyebrow': 'الباقات', 'pkg.title': 'أسعار <span class="grad-text">واضحة وثابتة</span>',
      'pkg.lead': 'مفيش حساب بالساعة. بتعرف السعر قبل ما أفتح البرنامج. الأسعار بالدولار — والعملاء في مصر يقدروا يدفعوا بالجنيه بسعر اليوم.',
      'pkg.cta': 'اختار دي', 'pkg.popular': 'الأكثر طلباً',
      'faq.eyebrow': 'أسئلة', 'faq.title': 'أسئلة العملاء <span class="grad-text">الشائعة</span>',
      'cta.eyebrow': 'يلا نتكلم',
      'missing.title': 'الفيديو لسه مااتضافش',
      'missing.body': 'حط الملف ده في فولدر videos:',
      'nav.showreel': 'الشوريل', 'nav.about': 'عني',
      'reel.eyebrow': 'ابدأ من هنا',
      'hero.cta2alt': 'شوف الشغل',
      'rev.none': 'مفيش ريفيوز لسه — ومفضل أسيبها فاضية على إني أكتبها بنفسي.',
      'rev.title': 'كون أول واحد.',
      'rev.body': 'لو اشتغلنا مع بعض، سطر واحد منك بيعمل شغل أكتر من أي كلام أقوله أنا عن نفسي. مش هياخد دقيقة.',
      'rev.cta': 'اكتب ريفيو على الواتساب',
      'rev.more': 'اشتغلنا مع بعض برضه؟ ضيف ريفيوك.',
      'rev.msg': 'أهلاً محمود — ده الريفيو بتاعي عشان تحطه في البورتفوليو:\n\nالاسم:\nالشركة / المنصب:\nرأيي في الشغل:',
      'lb.muted': 'المتصفّح قفل الصوت — دوس على السمّاعة عشان تسمع المونتاج',
      'about.eyebrow': 'مين اللي هتشتغل معاه',
      'form.name': 'اسمك', 'form.namePh': 'مثلاً عمر',
      'form.type': 'نوع المشروع', 'form.budget': 'الميزانية', 'form.when': 'محتاجه امتى',
      'form.details': 'أي تفاصيل تانية', 'form.detailsPh': 'المدة، المنصة، الميعاد، أو مثال عاجبك…',
      'form.send': 'ابعت على واتساب',
      'form.note': 'مفيش حاجة بتتخزن هنا. ده بيفتح واتساب والرسالة جاهزة — وانت اللي بتضغط إرسال.',
      'form.msgHi': 'أهلاً محمود، أنا',
      'empty.filter': 'مفيش حاجة في القسم ده لسه.',
      'compare.expand': 'ملء الشاشة', 'top': 'للأعلى',
      'player.previous': 'السابق', 'player.next': 'التالي', 'player.toggle': 'تشغيل / إيقاف',
      'intro.skip': 'ادخل البورتفوليو', 'intro.replay': 'شاهد حركة اللوجو',
      'tab.home': 'الرئيسية', 'tab.work': 'أعمالي', 'tab.hire': 'كلمني', 'tab.services': 'الخدمات', 'tab.me': 'عني',
      'feed.forYou': 'لك', 'feed.tapSound': 'دوس عشان تسمع الصوت', 'feed.like': 'عجبني',
      'feed.ask': 'اسأل', 'feed.share': 'شارك', 'feed.sound': 'الصوت', 'feed.copied': 'اتنسخ اللينك',
      'feed.upNext': 'اللي بعده', 'feed.pinned': 'ابدأ هنا', 'feed.hire': 'كلمني على واتساب',
      'feed.askMsg': 'أهلاً محمود! لسه شايف "{title}" في البورتفوليو بتاعك — وعايز حاجة زيه.',
      'feed.original': 'مونتاج أصلي'
    }
  };
  function s(key) { return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key; }

  /* ==========================================================================
     BEFORE / AFTER COMPARE
     ========================================================================== */
  var compareObserver = null;

  function mediaTag(src, poster, role) {
    if (!src) return '';
    if (isImage(src)) {
      return '<img class="compare__media" data-role="' + role + '" src="' + esc(src) +
             '" alt="" loading="lazy" decoding="async">';
    }
    return '<video class="compare__media" data-role="' + role + '" src="' + esc(src) + '"' +
           (poster ? ' poster="' + esc(poster) + '"' : '') +
           ' muted loop playsinline preload="metadata" disablepictureinpicture></video>';
  }

  function compareHTML(item) {
    var vert = item.vertical ? ' compare--vertical' : '';
    return '' +
      '<div class="compare' + vert + '" style="--pos:50%" data-compare>' +
        mediaTag(item.before, item.poster, 'before') +
        '<div class="compare__layer">' + mediaTag(item.after, item.poster, 'after') + '</div>' +
        '<span class="compare__tag compare__tag--before">' + s('ba.before') + '</span>' +
        '<span class="compare__tag compare__tag--after">' + s('ba.after') + '</span>' +
        '<div class="compare__handle">' +
          '<button type="button" class="compare__grip" role="slider" tabindex="0"' +
          ' aria-label="' + s('ba.hint') + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">' +
          icon('arrows') + '</button>' +
        '</div>' +
        '<span class="compare__hint">' + icon('arrows') + s('ba.hint') + '</span>' +
        '<button type="button" class="compare__full" aria-label="' + s('compare.expand') +
        '" title="' + s('compare.expand') + '">' + icon('expand') + '</button>' +
      '</div>';
  }

  function mountCompare(el) {
    var before = $('[data-role="before"]', el);
    var after  = $('[data-role="after"]', el);
    var grip   = $('.compare__grip', el);
    var pos = 50;
    var dragging = false;

    function set(p, silent) {
      pos = Math.max(0, Math.min(100, p));
      el.style.setProperty('--pos', pos + '%');
      grip.setAttribute('aria-valuenow', Math.round(pos));
      if (!silent) el.classList.add('is-touched');
    }

    function fromEvent(e) {
      var r = el.getBoundingClientRect();
      if (!r.width) return;
      set(((e.clientX - r.left) / r.width) * 100);
    }

    el.addEventListener('pointerdown', function (e) {
      dragging = true;
      el.classList.remove('is-animating');
      el.setPointerCapture(e.pointerId);
      fromEvent(e);
    });
    el.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      el.addEventListener(ev, function (e) {
        dragging = false;
        try { el.releasePointerCapture(e.pointerId); } catch (_) {}
      });
    });

    var full = $('.compare__full', el);
    if (full) {
      full.addEventListener('click', function (e) {
        e.stopPropagation();
        if (document.fullscreenElement) { document.exitFullscreen(); return; }
        if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
      });
      /* the container is the drag surface — don't start a wipe from the button */
      full.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    }

    grip.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 3;
      if (e.key === 'ArrowLeft')  { set(pos - step); e.preventDefault(); }
      if (e.key === 'ArrowRight') { set(pos + step); e.preventDefault(); }
      if (e.key === 'Home')       { set(0);   e.preventDefault(); }
      if (e.key === 'End')        { set(100); e.preventDefault(); }
    });

    /* Missing-file guard: show a helpful placeholder instead of a black box. */
    [before, after].forEach(function (m) {
      if (!m) return;
      m.addEventListener('error', function () {
        if ($('.compare__missing', el)) return;
        /* nothing to compare — hide the wipe controls so they don't sit on the message */
        el.classList.add('is-missing');
        var file = m.getAttribute('src') || '';
        var box = document.createElement('div');
        box.className = 'compare__missing';
        box.innerHTML = '<strong>' + s('missing.title') + '</strong><span>' + s('missing.body') +
                        '</span><code>' + esc(file) + '</code>';
        el.appendChild(box);
      }, true);
    });

    /* Keep the two clips locked together. */
    if (before && after && before.tagName === 'VIDEO' && after.tagName === 'VIDEO') {
      before.addEventListener('timeupdate', function () {
        if (Math.abs(after.currentTime - before.currentTime) > 0.2) {
          after.currentTime = before.currentTime;
        }
      });
    }

    /* Play only while on screen — saves the visitor's data. */
    if (!compareObserver) {
      compareObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          $$('video', en.target).forEach(function (v) {
            if (en.isIntersecting) { var p = v.play(); if (p) p.catch(function () {}); }
            else v.pause();
          });
          if (en.isIntersecting && !en.target.dataset.demoed && !reduced) {
            en.target.dataset.demoed = '1';
            demo(en.target);
          }
        });
      }, { threshold: 0.25 });
    }
    compareObserver.observe(el);

    /* One-time sweep so people learn the interaction without being told. */
    function demo(node) {
      setTimeout(function () {
        if (node.classList.contains('is-touched')) return;
        node.classList.add('is-animating');
        set(80, true);
        setTimeout(function () { if (!node.classList.contains('is-touched')) set(22, true); }, 950);
        setTimeout(function () { if (!node.classList.contains('is-touched')) set(50, true); }, 1900);
        setTimeout(function () { node.classList.remove('is-animating'); }, 2900);
      }, 700);
    }
  }

  /* ==========================================================================
     RENDERERS
     ========================================================================== */
  var R = {};

  function socialsHTML() {
    return (DATA.socials || []).map(function (x) {
      if (!x.url) return '';
      return '<a class="social-btn" href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer"' +
             ' aria-label="' + esc(x.label || x.icon) + '" title="' + esc(x.label || x.icon) + '">' +
             icon(x.icon) + '</a>';
    }).join('');
  }
  R.socials = function (el) { el.innerHTML = socialsHTML(); };

  R.stats = function (el) {
    /* no numbers -> hide it, or the empty grid leaves a hairline sliver */
    if (!(DATA.stats || []).length) { hideSection(el); return; }
    el.innerHTML = (DATA.stats || []).map(function (x, i) {
      return '<div class="stat" data-reveal style="--d:' + (i * 80) + 'ms">' +
             '<div class="stat__num" data-count="' + Number(x.value || 0) + '" data-suffix="' +
             esc(x.suffix || '') + '">0</div>' +
             '<div class="stat__label">' + esc(t(x.label)) + '</div></div>';
    }).join('');
  };

  function marquee(el, items) {
    if (!items.length) { el.style.display = 'none'; return; }
    var row = items.map(function (x) { return '<span class="marquee__item">' + esc(x) + '</span>'; }).join('');
    el.innerHTML = '<div class="marquee__track">' + row + row + '</div>';
  }
  R.clients = function (el) { marquee(el, DATA.clients || []); };
  R.tools   = function (el) { marquee(el, DATA.tools   || []); };

  R.filters = function (el) {
    var cats = DATA.categories || [];
    if (cats.length < 2) { el.style.display = 'none'; return; }
    el.innerHTML = cats.map(function (c, i) {
      return '<button type="button" class="filter' + (i === 0 ? ' is-on' : '') +
             '" aria-pressed="' + (i === 0) + '" data-cat="' + esc(c.id) + '">' + esc(t(c.label)) + '</button>';
    }).join('');

    var target = el.dataset.target;
    el.onclick = function (e) {
      var btn = e.target.closest('.filter');
      if (!btn) return;
      $$('.filter', el).forEach(function (b) { b.classList.toggle('is-on', b === btn); b.setAttribute('aria-pressed', String(b === btn)); });
      var cat = btn.dataset.cat;
      var scope = target === 'ba' ? $('[data-render="beforeAfter"]') : $('[data-render="grid"]');
      if (!scope) return;

      var shown = 0;
      $$('[data-cat-item]', scope).forEach(function (item) {
        var show = cat === 'all' || item.dataset.catItem === cat;
        item.style.display = show ? '' : 'none';
        if (show) shown++;
      });

      /* an empty filter used to leave a blank void with no explanation */
      var msg = $('.filter-empty', scope);
      if (!shown) {
        if (!msg) {
          msg = document.createElement('p');
          msg.className = 'filter-empty';
          scope.appendChild(msg);
        }
        msg.textContent = s('empty.filter');
        msg.style.display = '';
      } else if (msg) {
        msg.style.display = 'none';
      }
    };
  };

  R.beforeAfter = function (el) {
    var list = DATA.beforeAfter || [];
    if (!list.length) { hideSection(el); return; }

    el.innerHTML = list.map(function (x) {
      return '<article class="ba' + (x.vertical ? ' ba--vertical' : '') + '"' +
             ' data-cat-item="' + esc(x.category || 'all') + '" data-reveal>' +
               compareHTML(x) +
               '<div class="ba__info">' +
                 '<span class="ba__cat">' + esc(catLabel(x.category)) + '</span>' +
                 '<h3 class="ba__title">' + esc(t(x.title)) + '</h3>' +
                 '<p class="ba__note">' + esc(t(x.note)) + '</p>' +
                 '<div class="ba__legend">' +
                   '<span><i style="background:var(--aqua)"></i>' + s('ba.legendBefore') + '</span>' +
                   '<span><i style="background:var(--ember)"></i>' + s('ba.legendAfter') + '</span>' +
                 '</div>' +
               '</div>' +
             '</article>';
    }).join('');

    $$('[data-compare]', el).forEach(mountCompare);
  };

  function catLabel(id) {
    var c = (DATA.categories || []).filter(function (x) { return x.id === id; })[0];
    return c ? t(c.label) : (id || '');
  }

  /* A cover for any video. No poster? Let the browser show the video's own
     early frame (#t=0.5) instead of an empty dark box — this is what keeps
     videos added later from the control panel looking right. */
  function coverTag(item, cls) {
    if (item.poster) {
      return '<img class="' + cls + '" src="' + esc(item.poster) + '" alt="" loading="lazy" decoding="async">';
    }
    if (item.kind === 'embed' || !item.src) {
      return '<img class="' + cls + '" src="assets/img/poster-1.svg" alt="" loading="lazy" decoding="async">';
    }
    return '<video class="' + cls + '" src="' + esc(item.src) + '#t=0.5" muted playsinline preload="metadata"' +
           ' aria-hidden="true" tabindex="-1"></video>';
  }

  /* WORK tab: every video as a TikTok-profile grid. Tapping a tile jumps the
     feed to that video. */
  R.grid = function (el) {
    var list = FC.buildFeed(DATA);
    if (!list.length) { hideSection(el); return; }
    var hoverable = matchMedia('(hover:hover)').matches && !reduced;

    el.innerHTML = list.map(function (x, i) {
      return '<button type="button" class="tile" data-goto="' + esc(x.id) + '" data-cat-item="' +
             esc(x.category) + '" data-reveal style="--d:' + (i % 8 * 45) + 'ms" aria-label="' + esc(t(x.title)) + '">' +
               '<span class="tile__visual">' + coverTag(x, 'tile__img') + '<span class="tile__play" aria-hidden="true">' + icon('tri') + '</span></span>' +
               (i === 0 ? '<span class="tile__pin">' + s('feed.pinned') + '</span>' : '') +
               '<span class="tile__title">' + esc(t(x.title)) + '</span>' +
               '<span class="tile__meta">' + esc(catLabel(x.category)) + (x.duration ? ' / ' + esc(x.duration) : '') + '</span>' +
             '</button>';
    }).join('');

    if (!hoverable) return;
    /* preview on hover: a muted clip fades in over the cover */
    $$('.tile', el).forEach(function (tile, i) {
      var item = list[i];
      if (item.kind !== 'video') return;
      var v = null;
      tile.addEventListener('mouseenter', function () {
        if (!v) {
          v = document.createElement('video');
          v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
          v.src = item.src;
          $('.tile__visual', tile).appendChild(v);
        }
        tile.classList.add('is-hover');
        var p = v.play(); if (p) p.catch(function () {});
      });
      tile.addEventListener('mouseleave', function () {
        tile.classList.remove('is-hover');
        if (v) { v.pause(); try { v.currentTime = 0; } catch (e) {} }
      });
    });
  };

  /* ME tab header: the profile card, like the top of a TikTok profile. */
  R.profile = function (el) {
    var p = DATA.profile || {};
    el.innerHTML =
      '<div class="profile__photo" data-reveal><img src="' + esc(p.photo || p.avatar || 'assets/img/avatar.svg') +
        '" alt="' + esc(t(p.name)) + '" decoding="async"></div>' +
      '<h1 class="profile__name" data-reveal style="--d:60ms">' + esc(t(p.name)) + '</h1>' +
      '<div class="profile__role" data-reveal style="--d:110ms">' + esc(t(p.role)) + '</div>' +
      (p.available ? '<span class="profile__avail" data-reveal style="--d:160ms"><span class="dot"></span>' +
        esc(t(p.availableText)) + '</span>' : '') +
      '<p class="profile__bio" data-reveal style="--d:210ms">' + esc(t(p.bio)) + '</p>' +
      '<div class="profile__loc" data-reveal style="--d:250ms">' + esc(t(p.location)) + '</div>' +
      '<div class="profile__actions" data-reveal style="--d:290ms">' +
        '<a class="btn btn--wa" data-wa href="#">' + icon('whatsapp') + '<span>' + s('nav.hire') + '</span></a>' +
        '<button type="button" class="btn" data-tab-link="work">' + icon('grid') + '<span>' + s('tab.work') + '</span></button>' +
      '</div>' +
      '<div class="hero__socials" data-reveal style="--d:330ms">' + socialsHTML() + '</div>';
  };

  R.about = function (el) {
    var a = DATA.about || {};
    if (a.show === false) { hideSection(el); return; }
    var paras = t(a.body).split('\n').filter(Boolean)
      .map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('');

    el.innerHTML =
      '<div class="about__text" data-reveal>' +
        '<span class="eyebrow">' + s('about.eyebrow') + '</span>' +
        '<h2 class="section-title">' + esc(t(a.heading)) + '</h2>' +
        '<div class="about__body">' + paras + '</div>' +
        '<ul class="about__points">' +
          (a.highlights || []).map(function (h, i) {
            return '<li data-reveal style="--d:' + (i * 80) + 'ms">' + icon('check') + '<span>' + esc(t(h)) + '</span></li>';
          }).join('') +
        '</ul>' +
      '</div>';
  };

  /* The form sends no email. It assembles a tidy WhatsApp message so the
     first thing a stranger says already contains the brief. */
  R.leadForm = function (el) {
    var f = DATA.leadForm || {};
    if (f.show === false) { el.style.display = 'none'; return; }
    var cats = (DATA.categories || []).filter(function (c) { return c.id !== 'all'; });

    function opts(list) {
      return list.map(function (o) {
        var v = esc(t(o.label !== undefined ? o.label : o));
        return '<option value="' + v + '">' + v + '</option>';
      }).join('');
    }

    el.innerHTML =
      '<form class="lead" id="leadForm" data-reveal novalidate>' +
        '<div class="lead__head">' +
          '<h3 class="lead__title">' + esc(t(f.title)) + '</h3>' +
          '<p class="lead__sub">' + esc(t(f.sub)) + '</p>' +
        '</div>' +
        '<div class="lead__grid">' +
          '<label class="lead__f"><span>' + s('form.name') + '</span>' +
            '<input type="text" name="name" required autocomplete="name" placeholder="' + s('form.namePh') + '"></label>' +
          '<label class="lead__f"><span>' + s('form.type') + '</span>' +
            '<select name="type">' + opts(cats) + '</select></label>' +
          '<label class="lead__f"><span>' + s('form.budget') + '</span>' +
            '<select name="budget">' + opts(f.budgets || []) + '</select></label>' +
          '<label class="lead__f"><span>' + s('form.when') + '</span>' +
            '<select name="when">' + opts(f.timelines || []) + '</select></label>' +
          '<label class="lead__f lead__f--wide"><span>' + s('form.details') + '</span>' +
            '<textarea name="details" rows="3" placeholder="' + s('form.detailsPh') + '"></textarea></label>' +
        '</div>' +
        '<button type="submit" class="btn btn--wa btn--lg lead__send">' +
          icon('whatsapp') + '<span>' + s('form.send') + '</span></button>' +
        '<p class="lead__note">' + s('form.note') + '</p>' +
      '</form>';

    $('#leadForm', el).addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var name = String(fd.get('name') || '').trim();
      var nameField = e.target.querySelector('[name=name]');
      if (!name) { nameField.focus(); nameField.classList.add('is-bad'); return; }
      nameField.classList.remove('is-bad');

      var lines = [
        s('form.msgHi') + ' ' + name + '.',
        '',
        s('form.type') + ': ' + fd.get('type'),
        s('form.budget') + ': ' + fd.get('budget'),
        s('form.when') + ': ' + fd.get('when')
      ];
      var d = String(fd.get('details') || '').trim();
      if (d) { lines.push('', s('form.details') + ': ' + d); }

      var num = String((DATA.contact || {}).whatsapp || '').replace(/\D/g, '');
      window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(lines.join('\n')),
                  '_blank', 'noopener');
    });
  };

  R.services = function (el) {
    var list = DATA.services || [];
    if (!list.length) { hideSection(el); return; }
    el.innerHTML = list.map(function (x, i) {
      return '<article class="svc" data-reveal style="--d:' + (i * 90) + 'ms">' +
               '<span class="svc__icon">' + icon(x.icon || 'spark') + '</span>' +
               '<h3 class="svc__title">' + esc(t(x.title)) + '</h3>' +
               '<p class="svc__desc">' + esc(t(x.desc)) + '</p>' +
               '<ul class="svc__points">' +
                 (x.points || []).map(function (p) {
                   return '<li>' + icon('check') + '<span>' + esc(t(p)) + '</span></li>';
                 }).join('') +
               '</ul>' +
             '</article>';
    }).join('');
  };

  R.process = function (el) {
    var list = DATA.process || [];
    if (!list.length) { hideSection(el); return; }
    el.innerHTML = list.map(function (x, i) {
      return '<div class="step" data-reveal style="--d:' + (i * 90) + 'ms">' +
               '<span class="step__n">0' + (i + 1) + '</span>' +
               '<h3 class="step__title">' + esc(t(x.title)) + '</h3>' +
               '<p class="step__desc">' + esc(t(x.desc)) + '</p>' +
             '</div>';
    }).join('');
  };

  /* WhatsApp link carrying a fill-in-the-blanks review template, so the client
     does not have to work out what to write. */
  function reviewLink() {
    var num = String((DATA.contact || {}).whatsapp || '').replace(/\D/g, '');
    if (!num) return '#contact';
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(s('rev.msg'));
  }

  function reviewCTA(compact) {
    var stars = '';
    for (var n = 0; n < 5; n++) stars += icon('star');
    return '<div class="rev-invite' + (compact ? ' rev-invite--compact' : '') + '" data-reveal>' +
             (compact ? '' :
               '<div class="rev-invite__stars">' + stars + '</div>' +
               '<p class="rev-invite__none">' + s('rev.none') + '</p>' +
               '<h3 class="rev-invite__title">' + s('rev.title') + '</h3>' +
               '<p class="rev-invite__body">' + s('rev.body') + '</p>') +
             (compact ? '<p class="rev-invite__body">' + s('rev.more') + '</p>' : '') +
             '<a class="btn btn--wa btn--lg" href="' + esc(reviewLink()) + '"' +
             ' target="_blank" rel="noopener noreferrer">' + s('rev.cta') + '</a>' +
           '</div>';
  }

  R.testimonials = function (el) {
    var list = DATA.testimonials || [];
    /* No reviews yet? Show the invitation rather than hiding the section -
       an empty slot that asks for a review is worth more than no slot. */
    if (!list.length) { el.classList.add('quotes--empty'); el.innerHTML = reviewCTA(false); return; }
    el.classList.remove('quotes--empty');
    el.innerHTML = list.map(function (x, i) {
      var stars = '';
      for (var n = 0; n < (x.rating || 5); n++) stars += icon('star');
      var initials = String(x.name || '?').trim().split(/\s+/).slice(0, 2)
        .map(function (w) { return w[0]; }).join('').toUpperCase();
      return '<article class="quote" data-reveal style="--d:' + (i % 3 * 90) + 'ms">' +
               '<div class="stars">' + stars + '</div>' +
               '<p class="quote__text">' + esc(t(x.text)) + '</p>' +
               '<div class="quote__who">' +
                 '<span class="avatar">' + esc(initials) + '</span>' +
                 '<span><span class="quote__name">' + esc(x.name) + '</span><br>' +
                 '<span class="quote__role">' + esc(t(x.role)) + '</span></span>' +
               '</div>' +
             '</article>';
    }).join('') + reviewCTA(true);
  };

  R.packages = function (el) {
    var list = DATA.packages || [];
    if (!list.length) { hideSection(el); return; }
    el.innerHTML = list.map(function (x, i) {
      return '<article class="pkg' + (x.popular ? ' pkg--popular' : '') +
             '" data-reveal style="--d:' + (i * 90) + 'ms">' +
               (x.popular ? '<span class="pkg__flag">' + s('pkg.popular') + '</span>' : '') +
               '<h3 class="pkg__name">' + esc(t(x.name)) + '</h3>' +
               '<div><div class="pkg__price">' + esc(t(x.price)) + '</div>' +
               '<div class="pkg__period">' + esc(t(x.period)) + '</div></div>' +
               '<ul class="pkg__feats">' +
                 (x.features || []).map(function (f) {
                   return '<li>' + icon('check') + '<span>' + esc(t(f)) + '</span></li>';
                 }).join('') +
               '</ul>' +
               '<a class="btn ' + (x.popular ? 'btn--primary' : '') + '" data-wa href="#">' +
                 s('pkg.cta') + '</a>' +
             '</article>';
    }).join('');
  };

  R.faq = function (el) {
    var list = DATA.faq || [];
    if (!list.length) { hideSection(el); return; }
    el.innerHTML = list.map(function (x, i) {
      return '<details class="faq__item" data-reveal style="--d:' + (i * 60) + 'ms">' +
               '<summary class="faq__q"><span>' + esc(t(x.q)) + '</span><i></i></summary>' +
               '<div class="faq__a">' + esc(t(x.a)) + '</div>' +
             '</details>';
    }).join('');
  };

  function hideSection(el) {
    /* an empty list hides its whole block in the tab, heading included */
    var sec = el.closest('.block') || el;
    sec.style.display = 'none';
  }

  /* ==========================================================================
     BINDINGS + LANGUAGE
     ========================================================================== */
  function applyBindings() {
    $$('[data-bind]').forEach(function (el) {
      el.textContent = t(get(el.dataset.bind));
    });
    $$('[data-i18n]').forEach(function (el) {
      el.innerHTML = s(el.dataset.i18n);
    });
    $$('[data-wa]').forEach(function (el) {
      el.setAttribute('href', waLink());
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    });

    $$('[data-icon]').forEach(function (el) { el.innerHTML = icon(el.dataset.icon); });

    applySEO();

    var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  }

  /* ==========================================================================
     SEO — meta tags + structured data, both driven by data.js
     ========================================================================== */
  function siteURL() {
    var u = (DATA.seo || {}).url;
    if (u) return String(u).replace(/\/+$/, '');
    /* no domain set yet — use wherever the page is actually served from */
    return location.origin + location.pathname.replace(/\/index\.html$/, '/');
  }

  function absURL(path) {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    return siteURL().replace(/\/$/, '') + '/' + String(path).replace(/^\//, '');
  }

  function meta(sel, val) {
    if (!val) return;
    var el = $(sel);
    if (el) el.setAttribute('content', val);
  }

  function applySEO() {
    var seo = DATA.seo || {};
    var ar = lang === 'ar';

    var title = (ar && seo.titleAr) ? seo.titleAr : seo.title;
    var desc  = (ar && seo.descriptionAr) ? seo.descriptionAr : seo.description;
    var img   = absURL(seo.ogImage || 'assets/img/og.png');
    var url   = siteURL();

    if (title) document.title = title;
    meta('meta[name="description"]', desc);
    meta('meta[name="keywords"]', seo.keywords);
    meta('meta[property="og:title"]', title);
    meta('meta[property="og:description"]', desc);
    meta('meta[property="og:image"]', img);
    meta('meta[property="og:url"]', url);
    meta('meta[property="og:locale"]', ar ? 'ar_EG' : 'en_US');
    meta('meta[property="og:locale:alternate"]', ar ? 'en_US' : 'ar_EG');
    meta('meta[name="twitter:title"]', title);
    meta('meta[name="twitter:description"]', desc);
    meta('meta[name="twitter:image"]', img);

    var can = $('#canonical');
    /* trailing slash: siteURL() strips it, but the sitemap lists the root WITH
       one. A canonical that disagrees with the sitemap (and redirects) is a
       needless SEO wobble, so put it back for the home page. */
    if (can) can.setAttribute('href', url + '/');

    injectSchema(url, img, desc);
  }

  /* Structured data. The FAQ block is the valuable one — Google can show
     your answers as an expandable list directly in the results page. */
  function injectSchema(url, img, desc) {
    var p = DATA.profile || {};
    var c = DATA.contact || {};
    var b = (DATA.seo || {}).business || {};

    var sameAs = (DATA.socials || [])
      .map(function (x) { return x.url; })
      .filter(function (u) { return u && /^https?:\/\//i.test(u) && !/\/$/.test(new URL(u).pathname); });

    var person = {
      '@type': 'Person',
      '@id': url + '#person',
      name: t(p.name),
      jobTitle: t(p.role),
      description: t(p.bio),
      image: absURL(p.photo || p.avatar),
      url: url,
      telephone: '+' + String(c.whatsapp || '').replace(/\D/g, ''),
      address: { '@type': 'PostalAddress', addressLocality: b.city, addressRegion: b.region, addressCountry: b.country },
      knowsLanguage: ['en', 'ar']
    };
    if (sameAs.length) person.sameAs = sameAs;

    var offers = (DATA.packages || []).map(function (pk) {
      return {
        '@type': 'Offer',
        name: t(pk.name),
        price: String(t(pk.price)).replace(/[^0-9.]/g, '') || undefined,
        priceCurrency: 'USD',
        description: (pk.features || []).map(function (f) { return t(f); }).join(', ')
      };
    });

    var business = {
      '@type': 'ProfessionalService',
      '@id': url + '#business',
      name: t(p.name) + ' — ' + t(p.role),
      description: desc,
      image: img,
      url: url,
      telephone: person.telephone,
      priceRange: b.priceRange || '$$',
      foundingDate: b.founded,
      address: person.address,
      areaServed: (b.areaServed || []).map(function (a) { return { '@type': 'Country', name: a }; }),
      founder: { '@id': url + '#person' },
      makesOffer: offers,
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Video editing services',
        itemListElement: (DATA.services || []).map(function (s2) {
          return { '@type': 'Offer', itemOffered: { '@type': 'Service', name: t(s2.title), description: t(s2.desc) } };
        })
      }
    };

    var graph = [
      { '@type': 'WebSite', '@id': url + '#site', url: url, name: t(p.name),
        inLanguage: lang === 'ar' ? 'ar-EG' : 'en', publisher: { '@id': url + '#person' } },
      person,
      business
    ];

    var faq = (DATA.faq || []);
    if (faq.length) {
      graph.push({
        '@type': 'FAQPage',
        '@id': url + '#faq',
        mainEntity: faq.map(function (q) {
          return {
            '@type': 'Question',
            name: t(q.q),
            acceptedAnswer: { '@type': 'Answer', text: t(q.a) }
          };
        })
      });
    }

    var node = $('#schema');
    if (!node) {
      node = document.createElement('script');
      node.type = 'application/ld+json';
      node.id = 'schema';
      document.head.appendChild(node);
    }
    node.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  }

  function renderAll() {
    $$('[data-render]').forEach(function (el) {
      var fn = R[el.dataset.render];
      if (fn) fn(el);
    });
    Feed.render();
    applyBindings();
    observeReveals();
  }

  function setLang(next) {
    lang = next;
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
    document.body.dir = next === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('mm_lang', next); } catch (e) {}
    $$('.lang-toggle button').forEach(function (b) {
      b.classList.toggle('is-on', b.dataset.lang === next);
      b.setAttribute('aria-pressed', String(b.dataset.lang === next));
    });
    if (compareObserver) { compareObserver.disconnect(); compareObserver = null; }
    renderAll();
  }

  /* ==========================================================================
     TABS — five full-screen panels, like the tab bar of a video app
     ========================================================================== */
  var TAB_ORDER = ['home', 'work', 'hire', 'services', 'me'];
  var currentTab = null;

  function writeHash(h) {
    try { history.replaceState(null, '', h || (location.pathname + location.search)); } catch (e) {}
  }

  function showTab(name, opts) {
    opts = opts || {};
    if (TAB_ORDER.indexOf(name) < 0) name = 'home';
    var prev = currentTab;
    /* slide in from the side you are moving towards; mirrored in Arabic */
    var dir = prev ? (TAB_ORDER.indexOf(name) >= TAB_ORDER.indexOf(prev) ? 1 : -1) : 0;
    if (document.documentElement.dir === 'rtl') dir = -dir;

    $$('.panel').forEach(function (p) {
      var on = p.dataset.panel === name;
      if (on && prev !== name) {
        p.style.setProperty('--dir', dir);
        p.classList.remove('is-active');
        void p.offsetWidth;                 /* restart the entrance animation */
      }
      p.classList.toggle('is-active', on);
    });
    $$('.tab').forEach(function (b) {
      var on = b.dataset.tab === name;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    currentTab = name;
    syncFeedVisibility();
    if (prev !== name && name !== 'home') {
      var panel = $('#panel-' + name);
      if (panel) { panel.scrollTop = 0; replayReveals(panel); }
    }
    if (!opts.keepHash) writeHash(name === 'home' ? Feed.hashForCurrent() : '#' + name);
  }

  function syncFeedVisibility() {
    var player = $('#screening');
    var rect = player.getBoundingClientRect();
    Feed.setVisible(currentTab === 'home' && !document.hidden && !$('#brand-intro').open && rect.top < innerHeight * .8 && rect.bottom > 100);
  }

  function applyHash(hash) {
    var r = FC.parseHash(hash);
    if (r.videoId) {
      showTab('home', { keepHash: true });
      Feed.goTo(r.videoId, { instant: true });
      revealScreening();
      return;
    }
    showTab(r.tab || 'home');
  }

  function revealScreening() {
    var screening = $('#screening');
    if (screening && matchMedia('(max-width:767px)').matches) {
      $('#panel-home').scrollTop = screening.offsetTop;
    }
  }

  /* ==========================================================================
     THE FEED — full-screen vertical videos, one at a time
     ========================================================================== */
  var Feed = (function () {
    var feedEl, chipsEl, upEl;
    var all = [], items = [], slides = [];
    var active = -1, cat = 'all';
    var soundOn = false, visible = false;   /* showTab('home') turns this on */
    var DOUBLE_TAP_MS = 280;
    var io = null, raf = 0;
    var tapTimer = 0, lastTap = { t: 0, x: 0, y: 0, slide: null };

    function app() { return $('#app'); }
    function vid(sl) { return sl ? $('video.slide__video', sl) : null; }

    function embedURL(src) {
      var yt = src.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([A-Za-z0-9_-]{6,})/);
      if (yt) return 'https://www.youtube-nocookie.com/embed/' + yt[1] + '?autoplay=1&rel=0&playsinline=1';
      var vm = src.match(/vimeo\.com\/(?:video\/)?(\d+)/);
      if (vm) return 'https://player.vimeo.com/video/' + vm[1] + '?autoplay=1';
      return null;
    }

    /* ---------- markup ---------- */
    function slideHTML(x, i) {
      var p = DATA.profile || {};
      var title = esc(t(x.title));
      var bg = x.poster ? '<div class="slide__bg" style="background-image:url(\'' + esc(x.poster) + '\')"></div>' : '';
      var media = x.kind === 'embed'
        ? '<button type="button" class="slide__embed" aria-label="' + title + '">' +
            coverTag(x, 'slide__cover') + '<b>' + icon('tri') + '</b></button>'
        : '<video class="slide__video" src="' + esc(x.src) + '"' + (x.poster ? ' poster="' + esc(x.poster) + '"' : '') +
          ' muted loop playsinline preload="' + (x.poster ? 'none' : 'metadata') + '" disablepictureinpicture></video>';
      var tags = (x.tags || []).filter(Boolean);
      var noteSVG = icon('note', 'note');

      return '<article class="slide' + (x.ratio === '16/9' ? ' is-wide' : '') + (x.specs ? ' is-reviewed' : '') + '" data-i="' + i +
             '" data-id="' + esc(x.id) + '" aria-label="' + title + '">' +
        '<div class="slide__frame">' +
          bg + media +
          '<div class="slide__shade"></div>' +
          '<span class="slide__state">' + icon('tri') + '</span>' +
          '<span class="slide__sound">' + icon('mute') + s('feed.tapSound') + '</span>' +
          '<div class="slide__caption">' +
            '<div class="slide__who">@' + esc(t(p.short) || t(p.name)) +
              '<span class="slide__cat">' + esc(catLabel(x.category)) + '</span></div>' +
            '<h2 class="slide__title">' + title + '</h2>' +
            (x.description || x.specs ? '<details class="slide__details"><summary>' + (lang === 'ar' ? 'تفاصيل الفيديو' : 'Video details') + '</summary>' +
              '<p>' + esc(t(x.description)) + '</p>' +
              (x.specs ? '<p dir="ltr">' + esc(x.specs.width + ' × ' + x.specs.height + ' / ' + x.specs.fps + ' fps / ' + x.specs.durationSeconds + ' s / ' + x.specs.codec + ' / ' + x.specs.sizeMB + ' MB') + '</p>' : '') + '</details>' : '') +
            (tags.length ? '<div class="slide__tags">' + tags.map(function (tg) {
              /* dir=auto: an English #Tag stays "#Tag" inside Arabic text, not "Tag#" */
              return '<span dir="auto">#' + esc(String(tg).replace(/\s+/g, '')) + '</span>';
            }).join('') + '</div>' : '') +
            '<div class="slide__music">' + icon('note') + '<span>' + esc(t(p.name)) + ' · ' + s('feed.original') +
              (x.duration ? ' · ' + esc(x.duration) : '') + '</span></div>' +
          '</div>' +
          (x.kind === 'video' ? '<div class="slide__progress" aria-hidden="true"><i><b></b></i></div>' : '') +
        '</div>' +
        '<div class="rail">' +
          '<a class="rail__me" href="' + esc(waLink()) + '" target="_blank" rel="noopener noreferrer" aria-label="' + s('feed.hire') + '">' +
            '<span class="rail__avatar"><img src="' + esc(p.photo || p.avatar || 'assets/img/avatar.svg') + '" alt=""></span>' +
            '<span class="rail__plus">' + icon('plus') + '</span></a>' +
          '<button type="button" class="rail__btn" data-act="like" aria-pressed="false"><i>' + icon('heartF') + '</i><span>' + s('feed.like') + '</span></button>' +
          '<button type="button" class="rail__btn" data-act="ask"><i>' + icon('chat') + '</i><span>' + s('feed.ask') + '</span></button>' +
          '<button type="button" class="rail__btn" data-act="share"><i>' + icon('share') + '</i><span>' + s('feed.share') + '</span></button>' +
          '<button type="button" class="rail__btn rail__sound" data-act="sound" aria-pressed="' + soundOn + '"><i>' +
            icon(soundOn ? 'vol' : 'mute') + '</i><span>' + s('feed.sound') + '</span>' + noteSVG + noteSVG + noteSVG + '</button>' +
        '</div>' +
      '</article>';
    }

    function renderChips() {
      var used = {};
      all.forEach(function (x) { used[x.category] = true; });
      var cats = (DATA.categories || []).filter(function (c) { return c.id === 'all' || used[c.id]; });
      if (!cats.some(function (c) { return c.id === 'all'; })) cats.unshift({ id: 'all' });
      chipsEl.innerHTML = cats.length < 2 ? '' : cats.map(function (c) {
        return '<button type="button" class="chip' + (c.id === cat ? ' is-on' : '') + '" data-cat="' + esc(c.id) +
               '" role="tab" aria-selected="' + (c.id === cat) + '">' +
               (c.id === 'all' ? s('feed.forYou') : esc(t(c.label))) + '</button>';
      }).join('');
    }

    function render() {
      if (!feedEl) return;
      var keepId = items[active] ? items[active].id : null;
      all = FC.buildFeed(DATA);
      renderChips();
      items = cat === 'all' ? all : all.filter(function (x) { return x.category === cat; });

      if (io) io.disconnect();
      cancelAnimationFrame(raf);
      active = -1;

      if (!items.length) {
        feedEl.innerHTML = '<div class="slide slide--empty">' + s('empty.filter') + '</div>';
        slides = []; upEl.innerHTML = '';
        return;
      }
      feedEl.innerHTML = items.map(slideHTML).join('');
      slides = $$('.slide', feedEl);
      slides.forEach(wireSlide);
      updateSoundUI();

      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && en.intersectionRatio >= 0.6) activate(Number(en.target.dataset.i));
        });
      }, { root: feedEl, threshold: [0.6] });
      slides.forEach(function (sl) { io.observe(sl); });

      var start = keepId ? FC.indexOfId(items, keepId) : 0;
      scrollToIndex(start < 0 ? 0 : start, true);
    }

    function wireSlide(sl) {
      var v = vid(sl);
      if (!v) return;
      v.addEventListener('playing', function () { sl.classList.add('is-playing'); sl.classList.remove('is-paused'); });
      v.addEventListener('pause', function () { sl.classList.remove('is-playing'); });

      /* drag the bar to scrub */
      var bar = $('.slide__progress', sl);
      if (!bar) return;
      function seek(e) {
        var r = bar.getBoundingClientRect();
        if (!r.width || !v.duration) return;
        var ratio = document.documentElement.dir === 'rtl' ? (r.right - e.clientX) / r.width : (e.clientX - r.left) / r.width;
        v.currentTime = Math.max(0, Math.min(1, ratio)) * v.duration;
        paint(sl);
      }
      bar.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        bar.classList.add('is-seeking');
        try { bar.setPointerCapture(e.pointerId); } catch (_) {}
        seek(e);
      });
      bar.addEventListener('pointermove', function (e) { if (bar.classList.contains('is-seeking')) seek(e); });
      ['pointerup', 'pointercancel'].forEach(function (ev) {
        bar.addEventListener(ev, function () { bar.classList.remove('is-seeking'); });
      });
    }

    /* ---------- playback ---------- */
    function paint(sl) {
      var v = vid(sl), b = sl && $('.slide__progress b', sl);
      if (v && b && v.duration) b.style.width = (v.currentTime / v.duration * 100) + '%';
    }
    function tick() {
      paint(slides[active]);
      raf = requestAnimationFrame(tick);
    }

    function play(sl, byUser) {
      var v = vid(sl);
      if (!v) return;
      /* reduced motion: nothing moves until the visitor asks for it */
      if (reduced && !byUser && !sl.dataset.started) { sl.classList.add('is-paused'); return; }
      sl.dataset.started = '1';
      v.muted = !soundOn;
      var p = v.play();
      if (p) p.catch(function (err) {
        /* AbortError = we paused it ourselves (swiped on, changed tab) before
           it started. That is not the browser refusing sound — ignore it, or
           one quick jump would mute every video after it. */
        if ((err && err.name === 'AbortError') || !sl.classList.contains('is-active')) return;
        /* the browser refused sound — keep the picture moving, ask for a tap */
        if (!v.muted) {
          soundOn = false; v.muted = true; updateSoundUI();
          v.play().catch(function () { sl.classList.add('is-paused'); });
        } else {
          sl.classList.add('is-paused');
        }
      });
    }

    function stop(sl) {
      if (!sl) return;
      sl.classList.remove('is-active', 'is-playing', 'is-paused');
      var v = vid(sl);
      if (v) { v.pause(); try { v.currentTime = 0; } catch (e) {} }
      /* an embed keeps playing in the background unless it is removed */
      var fr = $('iframe', sl);
      if (fr) fr.remove();
      var em = $('.slide__embed', sl);
      if (em) em.style.display = '';
    }

    /* data diet: only this video and the next one may download — and only
       while the feed is actually on screen */
    function preloadAround(i) {
      [i, i + 1].forEach(function (j) {
        var v = vid(slides[j]);
        if (v) v.preload = 'auto';
      });
    }

    function activate(i) {
      if (i === active || !slides[i]) return;
      stop(slides[active]);
      active = i;
      var position = $('#player-position');
      if (position) position.textContent = (i + 1) + ' / ' + items.length;
      $$('[data-feed-step]').forEach(function (button) { button.disabled = Number(button.dataset.feedStep) < 0 ? i === 0 : i === items.length - 1; });
      var sl = slides[i];
      sl.classList.add('is-active');
      if (visible) { preloadAround(i); play(sl); }
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
      renderUpNext();
      if (currentTab === 'home') writeHash('#v=' + items[i].id);
    }

    function scrollToIndex(i, instant) {
      var sl = slides[i];
      if (!sl) return;
      feedEl.scrollTo({ top: sl.offsetTop, behavior: (instant || reduced) ? 'auto' : 'smooth' });
      if (instant) activate(i);
    }

    function step(d) {
      if (!slides.length) return;
      scrollToIndex(Math.max(0, Math.min(slides.length - 1, active + d)), false);
    }

    function togglePlay() {
      var sl = slides[active], v = vid(sl);
      if (!v) return;
      if (v.paused) { play(sl, true); }
      else { v.pause(); sl.classList.add('is-paused'); }
    }

    function updateSoundUI() {
      var a = app();
      a.classList.toggle('sound-on', soundOn);
      a.classList.toggle('needs-sound', !soundOn);
      $$('.rail__sound', feedEl).forEach(function (b) {
        b.setAttribute('aria-pressed', String(soundOn));
        $('i', b).innerHTML = icon(soundOn ? 'vol' : 'mute');
      });
    }

    function setSound(on) {
      soundOn = on;
      var sl = slides[active], v = vid(sl);
      if (v) { v.muted = !on; if (on && v.paused) play(sl, true); }
      updateSoundUI();
    }

    /* ---------- the little things ---------- */
    function burst(frame, x, y) {
      if (reduced) return;
      var r = frame.getBoundingClientRect();
      var b = document.createElement('div');
      b.className = 'burst';
      b.style.left = (x - r.left) + 'px';
      b.style.top = (y - r.top) + 'px';
      var colors = ['#FF3B5C', '#14E0C8', '#FFB020', '#FF6A2B', '#FF3B5C', '#F2F3F7'];
      var html = icon('heartF');
      for (var k = 0; k < 6; k++) {
        var ang = (Math.PI * 2 / 6) * k + Math.random() * 0.5;
        var dist = 60 + Math.random() * 30;
        html += '<i style="--x:' + Math.round(Math.cos(ang) * dist) + 'px;--y:' + Math.round(Math.sin(ang) * dist) +
                'px;--c:' + colors[k] + '"></i>';
      }
      b.innerHTML = html;
      b.style.setProperty('--r', (Math.random() * 30 - 15).toFixed(1) + 'deg');
      frame.appendChild(b);
      setTimeout(function () { b.remove(); }, 1000);
    }

    function like(sl, on) {
      var btn = $('[data-act="like"]', sl);
      if (!btn) return;
      var next = on === undefined ? !btn.classList.contains('is-liked') : on;
      btn.classList.remove('is-liked');
      void btn.offsetWidth;
      btn.classList.toggle('is-liked', next);
      btn.setAttribute('aria-pressed', String(next));
    }

    function toast(msg) {
      var el = $('#toast');
      el.textContent = msg;
      el.classList.add('is-on');
      clearTimeout(toast._t);
      toast._t = setTimeout(function () { el.classList.remove('is-on'); }, 1800);
    }

    function ask(item) {
      var num = String((DATA.contact || {}).whatsapp || '').replace(/\D/g, '');
      if (!num) { showTab('hire'); return; }
      var msg = s('feed.askMsg').replace('{title}', t(item.title));
      window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    }

    function share(item) {
      var url = location.origin + location.pathname + '#v=' + encodeURIComponent(item.id);
      var title = t(item.title) + ' — ' + t((DATA.profile || {}).name);
      if (navigator.share) {
        navigator.share({ title: title, url: url }).catch(function () {});
        return;
      }
      var done = function () { toast(s('feed.copied')); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { prompt('', url); });
      } else { prompt('', url); }
    }

    function renderUpNext() {
      if (!upEl) return;
      var n = Math.min(4, items.length - 1);
      if (n < 1) { upEl.innerHTML = ''; return; }
      var html = '<div class="upnext__h">' + s('feed.upNext') + '</div>';
      for (var k = 1; k <= n; k++) {
        var x = items[(active + k) % items.length];
        html += '<button type="button" class="upnext__item" data-goto="' + esc(x.id) + '">' +
                  coverTag(x, 'upnext__img') +
                  '<span><span class="upnext__t">' + esc(t(x.title)) + '</span>' +
                  '<span class="upnext__d">' + esc(x.duration || '') + '</span></span></button>';
      }
      upEl.innerHTML = html;
    }

    /* ---------- input ---------- */
    function onFrameClick(e) {
      var frame = e.target.closest('.slide__frame');
      if (!frame || e.target.closest('.slide__progress, .slide__embed, .slide__details, iframe')) return;
      var sl = frame.parentNode;
      var now = Date.now();
      var dbl = lastTap.slide === sl && now - lastTap.t < DOUBLE_TAP_MS &&
                Math.abs(e.clientX - lastTap.x) < 40 && Math.abs(e.clientY - lastTap.y) < 40;
      lastTap = { t: now, x: e.clientX, y: e.clientY, slide: sl };
      clearTimeout(tapTimer);

      if (dbl) {                                  /* double-tap: heart */
        burst(frame, e.clientX, e.clientY);
        like(sl, true);
        lastTap.t = 0;
        return;
      }
      tapTimer = setTimeout(function () {         /* single tap */
        if (!soundOn && !reduced) setSound(true);
        else togglePlay();
      }, DOUBLE_TAP_MS);
    }

    function onRailClick(e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var sl = btn.closest('.slide');
      var item = items[Number(sl.dataset.i)];
      var act = btn.dataset.act;
      if (act === 'like') like(sl);
      else if (act === 'ask') ask(item);
      else if (act === 'share') share(item);
      else if (act === 'sound') setSound(!soundOn);
    }

    function onEmbedClick(e) {
      var btn = e.target.closest('.slide__embed');
      if (!btn) return;
      var sl = btn.closest('.slide');
      var url = embedURL(items[Number(sl.dataset.i)].src);
      if (!url) return;
      var fr = document.createElement('iframe');
      fr.src = url;
      fr.allow = 'autoplay; fullscreen; picture-in-picture';
      fr.setAttribute('allowfullscreen', '');
      $('.slide__frame', sl).appendChild(fr);
      btn.style.display = 'none';
    }

    /* one wheel flick = one video, however long the trackpad keeps coasting */
    function wheelStepper() {
      var locked = false, lockedAt = 0, lastWheel = 0;
      feedEl.addEventListener('wheel', function (e) {
        if (Math.abs(e.deltaY) < 4 || e.ctrlKey || e.target.closest('.slide__details')) return;
        e.preventDefault();
        lastWheel = Date.now();
        if (locked) return;
        locked = true; lockedAt = lastWheel;
        step(e.deltaY > 0 ? 1 : -1);
        (function release() {
          var now = Date.now();
          if (now - lastWheel > 180 && now - lockedAt > 450) { locked = false; return; }
          setTimeout(release, 60);
        })();
      }, { passive: false });
    }

    function init() {
      feedEl = $('#feed'); chipsEl = $('#chips'); upEl = $('#upnext');
      feedEl.addEventListener('click', function (e) {
        if (e.target.closest('.rail')) { onRailClick(e); return; }
        if (e.target.closest('.slide__embed')) { onEmbedClick(e); return; }
        onFrameClick(e);
      });
      chipsEl.addEventListener('click', function (e) {
        var c = e.target.closest('.chip');
        if (!c || c.dataset.cat === cat) return;
        cat = c.dataset.cat;
        items = []; active = -1;        /* start the new list from its top */
        render();
        feedEl.focus({ preventScroll: true });
      });
      if (matchMedia('(pointer:fine)').matches) wheelStepper();
    }

    return {
      init: init,
      render: render,
      step: step,
      togglePlay: togglePlay,
      toggleSound: function () { setSound(!soundOn); },
      goTo: function (id, opts) {
        var i = FC.indexOfId(items, id);
        if (i < 0 && cat !== 'all') { cat = 'all'; items = []; active = -1; render(); i = FC.indexOfId(items, id); }
        scrollToIndex(i < 0 ? 0 : i, opts && opts.instant);
      },
      setVisible: function (on) {
        if (visible === on) return;
        visible = on;
        var sl = slides[active];
        if (!sl) return;
        if (on) { preloadAround(active); play(sl); } else { var v = vid(sl); if (v) v.pause(); }
      },
      hashForCurrent: function () { return items[active] ? '#v=' + items[active].id : ''; }
    };
  })();

  /* ==========================================================================
     REVEALS + NUMBERS
     ========================================================================== */
  var revealObserver;
  function observeReveals() {
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add('is-in');
          revealObserver.unobserve(en.target);
          var num = en.target.matches('[data-count]') ? en.target : $('[data-count]', en.target);
          if (num) countUp(num);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    }
    $$('[data-reveal]:not(.is-in)').forEach(function (el) { revealObserver.observe(el); });
  }

  /* every time a tab opens, its cards rise in again */
  function replayReveals(panel) {
    if (reduced || !revealObserver) return;
    $$('[data-reveal]', panel).forEach(function (el) {
      el.classList.remove('is-in');
      revealObserver.observe(el);
    });
  }

  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    var target = Number(el.dataset.count) || 0;
    var suffix = el.dataset.suffix || '';
    if (reduced) { el.textContent = target + suffix; return; }
    var start = performance.now(), dur = 1500;
    (function tick(now) {
      var p = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  }

  /* ==========================================================================
     CHROME — tabs, language, keyboard, magnetic buttons
     ========================================================================== */
  function chrome() {
    $$('[data-logo-intro]').forEach(function (logo) {
      logo.addEventListener('click', function () { playBrandIntro(true); });
    });
    $$('[data-feed-step]').forEach(function (button) { button.addEventListener('click', function () { Feed.step(Number(button.dataset.feedStep)); }); });
    $('#player-toggle').addEventListener('click', function () { Feed.togglePlay(); });
    new IntersectionObserver(syncFeedVisibility, { threshold: [0, .2, .5, 1] }).observe($('#screening'));
    document.addEventListener('visibilitychange', syncFeedVisibility);
    $$('.tab').forEach(function (b) {
      b.addEventListener('click', function () { showTab(b.dataset.tab); if (b.dataset.tab === 'home') $('#panel-home').scrollTop = 0; });
    });

    $$('.lang-toggle button').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.dataset.lang); });
    });

    document.addEventListener('click', function (e) {
      var link = e.target.closest('[data-tab-link]');
      if (link) { e.preventDefault(); showTab(link.dataset.tabLink); return; }
      var go = e.target.closest('[data-goto]');
      if (go) {
        showTab('home', { keepHash: true });
        Feed.goTo(go.dataset.goto, { instant: true });
        revealScreening();
      }
    });

    addEventListener('hashchange', function () { applyHash(location.hash); });

    addEventListener('keydown', function (e) {
      if ($('#brand-intro').open || currentTab !== 'home' || e.altKey || e.ctrlKey || e.metaKey) return;
      var player = $('#screening');
      if (player && player.getBoundingClientRect().top > innerHeight * .75) return;
      if (/^(INPUT|TEXTAREA|SELECT|BUTTON|A|SUMMARY)$/.test(document.activeElement.tagName)) return;
      var k = e.key.toLowerCase();
      if (k === 'arrowdown' || k === 'j' || k === 'pagedown') { Feed.step(1); e.preventDefault(); }
      else if (k === 'arrowup' || k === 'k' || k === 'pageup') { Feed.step(-1); e.preventDefault(); }
      else if (k === ' ') { Feed.togglePlay(); e.preventDefault(); }
      else if (k === 'm') { Feed.toggleSound(); }
    });

  }

  /* A brief brand moment, never a simulated loading screen. */
  var introTimer;
  function playBrandIntro(replay) {
    var dialog = $('#brand-intro');
    var prefersStill = matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (!replay) {
      if (prefersStill || location.hash) return;
      try { if (sessionStorage.getItem('mm_intro_seen')) return; } catch (e) {}
    }
    if (dialog.open || !dialog.showModal) return;
    var portrait = $('.brand-intro__portrait', dialog);
    if (!portrait.complete || !portrait.naturalWidth) {
      if (replay) portrait.addEventListener('load', function () { playBrandIntro(true); }, { once:true });
      return;
    }
    try { sessionStorage.setItem('mm_intro_seen', '1'); } catch (e) {}
    dialog.showModal();
    syncFeedVisibility();
    clearTimeout(introTimer);
    dialog.onclose = function () { clearTimeout(introTimer); syncFeedVisibility(); };
    if (!prefersStill) introTimer = setTimeout(function () { if (dialog.open) dialog.close(); }, 2800);
  }

  /* ==========================================================================
     BOOT
     ========================================================================== */
  function init() {
    DATA = loadData();
    var saved;
    try { saved = localStorage.getItem('mm_lang'); } catch (e) {}
    lang = saved || (DATA.meta && DATA.meta.defaultLang) || 'en';

    Feed.init();
    setLang(lang);
    chrome();
    var incomingHash = location.hash;
    applyHash(incomingHash);
    if (!incomingHash) {
      var portrait = $('.brand-intro__portrait');
      var showIntro = function () {
        /* Feed activation writes a video hash, so use the original route. */
        if (currentTab !== 'home') return;
        var seen = false;
        try { seen = !!sessionStorage.getItem('mm_intro_seen'); } catch (e) {}
        if (!seen && !matchMedia('(prefers-reduced-motion:reduce)').matches) playBrandIntro(true);
      };
      if (portrait.complete) showIntro();
      else portrait.addEventListener('load', showIntro, { once:true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }

  /* Let admin.html push live updates into an open preview tab. */
  addEventListener('storage', function (e) {
    if (e.key === 'mm_portfolio_data') { DATA = loadData(); renderAll(); }
  });
})();
