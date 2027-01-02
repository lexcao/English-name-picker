import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assessPronunciation, filterEasyToSay, pronunciationLine } from '../src/pronunciation.ts';

test('familiar names and silent th exceptions are easy', () => {
  for (const name of ['Emma','Mia','Leo','Kevin','Olivia','Thomas','Esther','Theresa','Oliver','Clara','Riley','Claire','Sophia','Emily','Benjamin']) assert.equal(assessPronunciation(name).level, 'easy', name);
});
test('th, r/l and clusters are identified', () => {
  for (const name of ['Ethan','Nathan','Faith','Anthony']) assert.ok(assessPronunciation(name).reasons.some(r => r.code === 'th'), name);
  for (const name of ['Aurora','Rory','Carl','Laurel']) { const r = assessPronunciation(name); assert.notEqual(r.level, 'easy'); assert.ok(r.reasons.some(x => x.code === 'rl' || x.code === 'rhotic')); }
  for (const name of ['Christopher','Astrid','Ralph']) { const r = assessPronunciation(name); assert.notEqual(r.level, 'easy'); assert.ok(r.reasons.some(x => ['cluster','final-cluster','rhotic'].includes(x.code))); }
  for (const name of ['Aurora','Rory','Laurel']) assert.equal(assessPronunciation(name).level, 'hard');
  assert.ok(assessPronunciation('Astrid').reasons.some(r => r.code === 'cluster'));
  assert.ok(assessPronunciation('Ralph').reasons.some(r => r.code === 'final-cluster'));
  assert.ok(assessPronunciation('Christopher').reasons.some(r => r.code === 'rhotic' || r.code === 'cluster'));
});
test('does not flag easy names with several l letters or distant r letters', () => {
  for (const name of ['Lillian','Lilly','Carter','Parker','Robert','Margaret','Harry','Raymond','Oliver','Lucy','Liam']) assert.equal(assessPronunciation(name).level, 'easy', name);
  for (const name of ['Theresa','Therese','Esther','Matilda','Mathilda','Chatham']) assert.ok(!assessPronunciation(name).reasons.some(r => r.code === 'th'), name);
});
test('normalization, empty input and filtering', () => {
  assert.deepEqual(assessPronunciation('  eTHAN '), assessPronunciation('Ethan'));
  assert.deepEqual(assessPronunciation('Mary-Jane'), assessPronunciation('MaryJane'));
  assert.deepEqual(assessPronunciation("O'Neil"), assessPronunciation('ONeil'));
  for (const name of ['', '123', 'Zwyx']) assert.doesNotThrow(() => assessPronunciation(name));
  assert.equal(assessPronunciation('').level, 'easy');
  const rows = [{ name: 'Emma' }, { name: 'Ethan' }, { name: 'Leo' }];
  const filtered = filterEasyToSay(rows);
  assert.ok(filtered.every(row => rows.includes(row) && assessPronunciation(row.name).isEasy));
  assert.deepEqual(filtered, [rows[0], rows[2]]);
  assert.equal(pronunciationLine('Emma', 'zh'), '中文发音友好');
  assert.match(pronunciationLine('Ethan', 'en'), /Contains "th" sound/);
});
