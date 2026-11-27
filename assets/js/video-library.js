(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VideoLibrary = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function validSource(value) {
    var src = String(value || '').trim();
    if (/^https?:\/\//i.test(src)) {
      try { var url = new URL(src); return !!url.hostname && !url.username && !url.password; } catch (e) { return false; }
    }
    return !!src && !/[:\\<>\u0000-\u001f]/.test(src) && !/^\/\//.test(src);
  }
  function remove(data, id) {
    var index = (data.work || []).findIndex(function (item) { return item.id === id; });
    if (index < 0) return null;
    var item = data.work.splice(index, 1)[0];
    var reel = data.showreel && data.showreel.src === item.src ? Object.assign({}, data.showreel) : null;
    if (reel) data.showreel.src = '';
    return { item: item, index: index, reel: reel };
  }
  function restore(data, entry) {
    if (!entry || data.work.some(function (item) { return item.id === entry.item.id; })) return;
    data.work.splice(entry.index, 0, entry.item);
    if (entry.reel) data.showreel = entry.reel;
  }
  return { validSource: validSource, remove: remove, restore: restore };
});
