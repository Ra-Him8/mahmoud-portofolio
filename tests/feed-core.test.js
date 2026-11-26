/* Run with:  node --test tests/
   Covers the pure logic behind the video feed (assets/js/feed-core.js). */
const test = require('node:test');
const assert = require('node:assert');
const FC = require('../assets/js/feed-core.js');

function sample() {
  return {
    showreel: { src: 'videos/web/top_real.mp4', poster: '', title: { en: 'Start here' }, duration: '0:31' },
    work: [
      { id: 'r1', src: 'videos/web/top_real.mp4', poster: '', title: { en: 'Reel 1' },
        category: 'shortform', ratio: '9/16', duration: '0:31', tags: ['Reel'] },
      { id: 'w2', src: 'videos/web/youtube-longform.mp4', poster: 'p.jpg', title: { en: 'YT' },
        category: 'youtube', ratio: '16/9', duration: '0:16', tags: [] },
      { id: 'x', src: 'https://youtu.be/abc123', poster: '', title: { en: 'Embed' },
        category: 'commercial', ratio: '16/9', tags: [] }
    ]
  };
}

test('showreel pinned first and deduped', () => {
  const feed = FC.buildFeed(sample());
  assert.strictEqual(feed.length, 3);
  assert.strictEqual(feed[0].src, 'videos/web/top_real.mp4');
  assert.strictEqual(feed[0].id, 'r1');                 /* work item's id wins */
  assert.deepStrictEqual(feed[0].tags, ['Reel']);
  assert.strictEqual(feed.filter(i => i.src === 'videos/web/top_real.mp4').length, 1);
});

test('showreel not in work is pinned with id "showreel"', () => {
  const d = sample();
  d.showreel.src = 'videos/web/other.mp4';
  const feed = FC.buildFeed(d);
  assert.strictEqual(feed.length, 4);
  assert.strictEqual(feed[0].id, 'showreel');
  assert.strictEqual(feed[0].category, 'shortform');
  assert.strictEqual(feed[0].ratio, '9/16');
  assert.deepStrictEqual(feed[0].title, { en: 'Start here' });
});

test('empty showreel not pinned', () => {
  const d = sample();
  d.showreel.src = '';
  const feed = FC.buildFeed(d);
  assert.strictEqual(feed.length, 3);
  assert.strictEqual(feed[0].id, 'r1');
});

test('missing showreel and work do not crash', () => {
  assert.deepStrictEqual(FC.buildFeed({}), []);
});

test('embed kind', () => {
  const feed = FC.buildFeed(sample());
  assert.strictEqual(feed.find(i => i.id === 'x').kind, 'embed');
  assert.strictEqual(feed.find(i => i.id === 'w2').kind, 'video');
});

test('mergePosters fills empty from base by id', () => {
  const saved = sample();
  const base = sample();
  base.work[0].poster = 'assets/img/poster-top-real.jpg';
  base.showreel.poster = 'assets/img/poster-top-real.jpg';
  const out = FC.mergePosters(saved, base);
  assert.strictEqual(out.work[0].poster, 'assets/img/poster-top-real.jpg');
  assert.strictEqual(out.showreel.poster, 'assets/img/poster-top-real.jpg');
});

test('mergePosters keeps saved non-empty poster', () => {
  const saved = sample();
  const base = sample();
  base.work[1].poster = 'other.jpg';
  assert.strictEqual(FC.mergePosters(saved, base).work[1].poster, 'p.jpg');
});

test('mergePosters does not mutate', () => {
  const saved = sample();
  const base = sample();
  base.work[0].poster = 'new.jpg';
  FC.mergePosters(saved, base);
  assert.strictEqual(saved.work[0].poster, '');
});

test('parseHash', () => {
  assert.deepStrictEqual(FC.parseHash('#v=r3'), { tab: 'home', videoId: 'r3' });
  assert.deepStrictEqual(FC.parseHash('#contact'), { tab: 'hire', videoId: null });
  assert.deepStrictEqual(FC.parseHash('#services'), { tab: 'services', videoId: null });
  assert.deepStrictEqual(FC.parseHash('#faq'), { tab: 'services', videoId: null });
  assert.deepStrictEqual(FC.parseHash('#about'), { tab: 'me', videoId: null });
  assert.deepStrictEqual(FC.parseHash('#showcase'), { tab: 'work', videoId: null });
  assert.deepStrictEqual(FC.parseHash('#top'), { tab: 'home', videoId: null });
  assert.deepStrictEqual(FC.parseHash(''), { tab: 'home', videoId: null });
  assert.deepStrictEqual(FC.parseHash('#nonsense'), { tab: null, videoId: null });
});

test('indexOfId unknown is -1', () => {
  const feed = FC.buildFeed(sample());
  assert.strictEqual(FC.indexOfId(feed, 'w2'), 1);
  assert.strictEqual(FC.indexOfId(feed, 'nope'), -1);
});
