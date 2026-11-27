const test = require('node:test');
const assert = require('node:assert/strict');
const FC = require('../assets/js/feed-core');
test('new published videos reach saved dashboards once without resurrecting deleted videos', () => {
  const base = {work:[{id:'old'},{id:'new',description:{en:'Reviewed'},specs:{width:768}}],categories:[{id:'breakdowns'}],imports:[{id:'batch1',projects:['new'],categories:['breakdowns']}]};
  const saved = {work:[{id:'custom'}],categories:[]};
  const merged = FC.mergePublishedAdditions(saved, base);
  assert.deepEqual(merged.work.map(x=>x.id), ['custom','new']);
  assert.equal(merged.categories[0].id, 'breakdowns');
  merged.work.pop();
  assert.deepEqual(FC.mergePublishedAdditions(merged, base).work.map(x=>x.id), ['custom']);
  assert.equal(saved.work.length,1);
});
test('feed retains factual project descriptions and media specifications', () => {
  const item = FC.buildFeed({work:[{id:'new',src:'a.mp4',description:{en:'Reviewed'},specs:{width:768,fps:29.97}}]})[0];
  assert.equal(item.description.en,'Reviewed');
  assert.equal(item.specs.width,768);
});
