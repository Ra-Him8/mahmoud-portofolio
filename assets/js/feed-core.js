/* ============================================================================
   feed-core.js — the pure logic behind the video feed.
   No DOM in here, so it can be tested with:  node --test tests/
   Browser: window.FeedCore     Node: require('./feed-core.js')
   ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FeedCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Real YouTube/Vimeo links only — a local file called youtube-longform.mp4
     must stay a normal video. */
  var EMBED_RE = /(?:youtube\.com|youtu\.be|vimeo\.com)\//i;
  function isEmbedURL(src) { return EMBED_RE.test(src || ''); }

  function toItem(x) {
    return {
      id:       String(x.id || ''),
      src:      x.src || '',
      poster:   x.poster || '',
      title:    x.title || '',
      category: x.category || 'all',
      ratio:    x.ratio || '9/16',
      duration: x.duration || '',
      description: x.description || '',
      specs: x.specs || null,
      tags:     (x.tags || []).slice(),
      kind:     isEmbedURL(x.src) ? 'embed' : 'video'
    };
  }

  /* The feed = the showreel pinned first, then every project in admin order.
     If the showreel is also a project it appears once, using the project's
     id, title and tags (those are the richer ones). */
  function buildFeed(data) {
    data = data || {};
    var work = (data.work || []).filter(function (w) { return w && w.src; });
    var reel = data.showreel || {};
    var items = work.map(toItem);
    if (!reel.src) return items;

    var dupe = -1;
    for (var i = 0; i < items.length; i++) {
      if (items[i].src === reel.src) { dupe = i; break; }
    }
    var pinned;
    if (dupe >= 0) {
      pinned = items.splice(dupe, 1)[0];
      if (!pinned.poster && reel.poster) pinned.poster = reel.poster;
    } else {
      pinned = toItem({
        id: 'showreel', src: reel.src, poster: reel.poster, title: reel.title,
        category: 'shortform', ratio: '9/16', duration: reel.duration, tags: []
      });
    }
    items.unshift(pinned);
    return items;
  }

  /* The control panel keeps its own saved copy in the browser. If that copy
     predates the cover images, borrow them from data.js by project id. */
  function mergePosters(saved, base) {
    var out = JSON.parse(JSON.stringify(saved || {}));
    base = base || {};
    var byId = {};
    (base.work || []).forEach(function (w) { if (w && w.id) byId[w.id] = w; });
    (out.work || []).forEach(function (w) {
      if (w && !w.poster && byId[w.id] && byId[w.id].poster) w.poster = byId[w.id].poster;
    });
    if (out.showreel && !out.showreel.poster && base.showreel && base.showreel.poster &&
        out.showreel.src === base.showreel.src) {
      out.showreel.poster = base.showreel.poster;
    }
    return out;
  }

  function mergePublishedAdditions(saved, base) {
    var out = JSON.parse(JSON.stringify(saved || {}));
    var applied = out.appliedImports || (out.imports || []).map(function (batch) { return batch.id; });
    (base.imports || []).forEach(function (batch) {
      if (applied.indexOf(batch.id) !== -1) return;
      [['work', 'projects'], ['categories', 'categories']].forEach(function (keys) {
        var list = out[keys[0]] || (out[keys[0]] = []);
        (base[keys[0]] || []).forEach(function (item) {
          if ((batch[keys[1]] || []).indexOf(item.id) !== -1 && !list.some(function (x) { return x.id === item.id; })) list.push(JSON.parse(JSON.stringify(item)));
        });
      });
      applied.push(batch.id);
    });
    out.appliedImports = applied;
    return out;
  }

  /* Old section anchors from the previous site still land in the right tab. */
  var HASH_TAB = {
    '': 'home', top: 'home', showreel: 'home', home: 'home',
    work: 'work', showcase: 'work',
    services: 'services', process: 'services', faq: 'services', pricing: 'services',
    contact: 'hire', hire: 'hire',
    about: 'me', testimonials: 'me', me: 'me'
  };

  function parseHash(hash) {
    var h = String(hash || '').replace(/^#/, '');
    var m = h.match(/^v=([\w-]+)$/);
    if (m) return { tab: 'home', videoId: m[1] };
    return { tab: HASH_TAB.hasOwnProperty(h) ? HASH_TAB[h] : null, videoId: null };
  }

  function indexOfId(items, id) {
    for (var i = 0; i < (items || []).length; i++) if (items[i].id === id) return i;
    return -1;
  }

  return {
    buildFeed: buildFeed,
    mergePosters: mergePosters,
    mergePublishedAdditions: mergePublishedAdditions,
    parseHash: parseHash,
    indexOfId: indexOfId,
    isEmbedURL: isEmbedURL
  };
});
