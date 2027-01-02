import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { recommendSiblings, endingFamily, countSyllables, type SiblingPerson } from '../src/sibling.ts';
import { buildUnisexList } from '../src/unisex.ts';
import { assessPronunciation } from '../src/pronunciation.ts';
import { effectiveSsaRank, matchesPopularityTier } from '../src/popularity.ts';
import type { TrendDataset } from '../src/compare.ts';
const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const trends: TrendDataset = json('public/data/trends.json');
const male: SiblingPerson[] = json('public/data/2025-male.json');
const female: SiblingPerson[] = json('public/data/2025-female.json');
const entries = (names: string[]) => names.map((name, i) => ({ name, gender: 'male' as const, rank: i + 1, occurrences: 10 }));

test('normalization, spelling variants, invalid input and initials', () => {
  const names = entries(['Caitlyn', 'Kaitlyn', 'Caitlin', 'Clara', 'Emma', 'Sean', 'Shawn']);
  const match = recommendSiblings('  CAITLYN  ', names, trends, { avoidSameInitial: false });
  assert.ok(!match.results.some(x => ['Caitlyn', 'Kaitlyn', 'Caitlin'].includes(x.entry.name)));
  assert.ok(!recommendSiblings('Shawn', names, trends).results.some(x => x.entry.name === 'Sean'));
  assert.equal(recommendSiblings('Emma 2', names, trends).referenceValid, false);
  assert.equal(recommendSiblings('  ', names, trends).results.length, 0);
  assert.ok(!recommendSiblings('Caitlyn', names, trends).results.some(x => x.entry.name === 'Clara'));
  assert.ok(match.results.find(x => x.entry.name === 'Clara')?.reasons.includes('同首字母'));
});
test('ending families exclude matching endings', () => {
  for (const group of [['Aiden','Nathan','Mason','Ethan'], ['Emily','Riley','Hayley'], ['Sophia','Hannah','Mia'], ['Oliver','Conor','Omar'], ['Abel','Giselle','Jamal']]) {
    assert.equal(new Set(group.map(endingFamily)).size, 1, group.join(', '));
  }
  const result = recommendSiblings('Aiden', male, trends, { avoidSameInitial: false });
  assert.ok(!result.results.some(x => ['Nathan','Mason','Ethan','Aidan'].includes(x.entry.name)));
});
test('syllable estimates and ordering', () => {
  for (const [name, count] of Object.entries({ Liam: 2, Emma: 2, Olivia: 4, Leo: 2, Grace: 1, Noah: 2, Lucas: 2, Aiden: 2, Clara: 2, Charlotte: 2 })) assert.equal(countSyllables(name), count, name);
  const result = recommendSiblings('Grace', entries(['Olivia','Emma','Leo']), null);
  assert.deepEqual(result.results.map(x => x.entry.name), ['Emma','Leo','Olivia']);
  assert.equal(result.eraStatus, 'pending'); assert.equal(result.referenceInSsa, null);
});
test('era reasons use real trend center years and unrecorded names remain usable', () => {
  const result = recommendSiblings('Emma', [...male, ...female], trends, { avoidSameInitial: false });
  const near = result.results.find(x => x.eraDiff !== null && x.eraDiff <= 12);
  const far = result.results.find(x => x.eraDiff !== null && x.eraDiff > 12);
  assert.ok(near && far);
  assert.ok(near.reasons.some(x => x.startsWith('年代气质接近')));
  assert.ok(!far.reasons.some(x => x.startsWith('年代气质接近')));
  const unknown = recommendSiblings('Zephyria', male.slice(0, 30), trends);
  assert.equal(unknown.referenceInSsa, false); assert.equal(unknown.referenceCenterYear, null); assert.ok(unknown.results.length);
});
test('respects an already filtered unisex, easy and popularity candidate pool', () => {
  const pool = buildUnisexList(male, female).filter(p => assessPronunciation(p.name).isEasy && matchesPopularityTier(effectiveSsaRank(p, true), 'rare'));
  assert.ok(pool.length);
  const result = recommendSiblings('Olivia', pool, trends);
  assert.ok(result.results.length);
  assert.ok(result.results.every(x => pool.includes(x.entry) && x.entry.malePct !== undefined && assessPronunciation(x.entry.name).isEasy && matchesPopularityTier(effectiveSsaRank(x.entry, true), 'rare')));
});
