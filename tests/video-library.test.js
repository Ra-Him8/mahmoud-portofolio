const test = require('node:test');
const assert = require('node:assert/strict');
const library = require('../assets/js/video-library.js');

test('deleting a pinned project removes it from both work and showreel; undo restores both', () => {
  const item = { id: 'a', src: 'videos/a.mp4' };
  const data = { work: [item, { id: 'b', src: 'videos/b.mp4' }], showreel: { src: item.src, title: 'Reel' } };
  const undo = library.remove(data, 'a');
  assert.equal(data.work.length, 1);
  assert.equal(data.showreel.src, '');
  library.restore(data, undo);
  assert.equal(data.work[0].id, 'a');
  assert.equal(data.showreel.title, 'Reel');
  assert.equal(data.showreel.src, item.src);
});

test('deleting an unrelated video keeps showreel and unknown ids do nothing', () => {
  const data = { work: [{ id: 'a', src: 'videos/a.mp4' }], showreel: { src: 'videos/reel.mp4' } };
  assert.equal(library.remove(data, 'missing'), null);
  library.remove(data, 'a');
  assert.equal(data.showreel.src, 'videos/reel.mp4');
});

test('video sources accept hosted media and relative paths, rejecting temporary or executable URLs', () => {
  for (const src of ['videos/web/clip.mp4', 'https://youtu.be/abc', 'https://cdn.example.com/a.mp4']) assert.equal(library.validSource(src), true);
  for (const src of ['', 'javascript:alert(1)', 'data:video/mp4,x', 'blob:temp', 'file:///C:/video.mp4', '//example.com/a.mp4']) assert.equal(library.validSource(src), false);
});
